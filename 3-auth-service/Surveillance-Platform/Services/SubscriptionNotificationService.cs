using Surveillance_Platform.Models.Enums;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class SubscriptionNotificationService : ISubscriptionNotificationService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<SubscriptionNotificationService> _logger;

    public SubscriptionNotificationService(
        IServiceScopeFactory scopeFactory,
        ILogger<SubscriptionNotificationService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task CheckAndNotifyExpiringSubscriptionsAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var uow = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
        var email = scope.ServiceProvider.GetRequiredService<IEmailService>();

        // 1. Abonnements qui expirent dans 3 jours
        var expiring3Days = await uow.Subscriptions.GetExpiringSubscriptionsAsync(3);
        foreach (var sub in expiring3Days)
        {
            try
            {
                await email.SendSubscriptionExpiringEmailAsync(
                    sub.Admin.Email,
                    sub.Admin.FullName,
                    sub.Plan.Name,
                    sub.EndDate!.Value,
                    daysLeft: 3);

                _logger.LogInformation(
                    "Expiry notification (3 days) sent to {Email}", sub.Admin.Email);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Failed to send expiry notification to {Email}", sub.Admin.Email);
            }
        }

        // 2. Abonnements qui expirent demain
        var expiring1Day = await uow.Subscriptions.GetExpiringSubscriptionsAsync(1);
        foreach (var sub in expiring1Day)
        {
            try
            {
                await email.SendSubscriptionExpiringEmailAsync(
                    sub.Admin.Email,
                    sub.Admin.FullName,
                    sub.Plan.Name,
                    sub.EndDate!.Value,
                    daysLeft: 1);

                _logger.LogInformation(
                    "Expiry notification (1 day) sent to {Email}", sub.Admin.Email);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Failed to send expiry notification to {Email}", sub.Admin.Email);
            }
        }

        // 3. Abonnements expirés → changer status + notifier
        var expired = await uow.Subscriptions.GetExpiredSubscriptionsAsync();
        foreach (var sub in expired)
        {
            try
            {
                // Change le status
                sub.Status = SubscriptionStatus.Expired;

                await email.SendSubscriptionExpiredEmailAsync(
                    sub.Admin.Email,
                    sub.Admin.FullName,
                    sub.Plan.Name);

                _logger.LogInformation(
                    "Expired notification sent to {Email}", sub.Admin.Email);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Failed to send expired notification to {Email}", sub.Admin.Email);
            }
        }

        await uow.SaveChangesAsync();

        _logger.LogInformation(
            "Subscription check completed. Expiring3d: {A}, Expiring1d: {B}, Expired: {C}",
            expiring3Days.Count, expiring1Day.Count, expired.Count);
    }
}