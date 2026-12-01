using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class SyncService : IHostedService
{
    private readonly IServiceProvider _services;
    private readonly ILogger<SyncService> _logger;

    public SyncService(IServiceProvider services, ILogger<SyncService> logger)
    {
        _services = services;
        _logger   = logger;
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        // Attendre 15 secondes pour que RabbitMQ soit prêt
        await Task.Delay(TimeSpan.FromSeconds(60), cancellationToken);

        try
        {
            using var scope = _services.CreateScope();
            var db        = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var publisher = scope.ServiceProvider.GetRequiredService<IEventPublisher>();

            // Sync tous les users
            var admins = await db.Admins
                .Include(a => a.Subscriptions)
                .ToListAsync(cancellationToken);

            foreach (var admin in admins)
            {
                publisher.Publish("user.registered", new
                {
                    userId    = admin.Id.ToString(),
                    email     = admin.Email,
                    fullName  = admin.FullName,
                    phone     = admin.Phone,
                    createdAt = admin.CreatedAt,
                    isActive  = admin.IsActive
                });

                // Sync souscriptions actives
                foreach (var sub in admin.Subscriptions)
                {
                    publisher.Publish("subscription.confirmed", new
                    {
                        subscriptionId = sub.Id.ToString(),
                        userId         = admin.Id.ToString(),
                        userEmail      = admin.Email,
                        userName       = admin.FullName,
                        planName       = sub.Plan?.Name ?? "Unknown",
                        planPrice      = sub.Plan?.Price ?? 0,
                        status         = sub.Status.ToString(),
                        startDate      = sub.StartDate,
                        endDate        = sub.EndDate,
                        createdAt      = sub.CreatedAt
                    });
                }
            }

            _logger.LogInformation("Sync completed: {Count} users published.", admins.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Sync failed: {Message}", ex.Message);
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}