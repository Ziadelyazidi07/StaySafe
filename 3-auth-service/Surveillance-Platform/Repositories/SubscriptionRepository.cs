using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Models;
using Surveillance_Platform.Models.Enums;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Repositories;

public class SubscriptionRepository : GenericRepository<Subscription>, ISubscriptionRepository
{
    public SubscriptionRepository(ApplicationDbContext db) : base(db) { }

    public async Task<Subscription?> GetLatestByAdminAsync(Guid adminId)
        => await _set
            .Include(s => s.Plan)
            .Where(s => s.AdminId == adminId)
            .OrderByDescending(s => s.CreatedAt)
            .FirstOrDefaultAsync();

    public async Task<Subscription?> GetPendingByAdminAsync(Guid adminId)
        => await _set
            .Include(s => s.Plan)
            .Where(s => s.AdminId == adminId && s.Status == SubscriptionStatus.Pending)
            .OrderByDescending(s => s.CreatedAt)
            .FirstOrDefaultAsync();

    public async Task<Subscription?> GetByIdWithPlanAsync(Guid subscriptionId, Guid adminId)
        => await _set
            .Include(s => s.Plan)
            .FirstOrDefaultAsync(s => s.Id == subscriptionId && s.AdminId == adminId);

    public async Task<IEnumerable<Subscription>> GetActivesByAdminAsync(Guid adminId, Guid excludeId)
        => await _set
            .Where(s => s.AdminId == adminId
                     && s.Id != excludeId
                     && s.Status == SubscriptionStatus.Active)
            .ToListAsync();

    public async Task<List<Subscription>> GetExpiringSubscriptionsAsync(int daysBeforeExpiry)
    {
        var targetDate = DateTime.UtcNow.AddDays(daysBeforeExpiry).Date;
        return await _set
            .Include(s => s.Admin)
            .Include(s => s.Plan)
            .Where(s => s.Status == SubscriptionStatus.Active
                     && s.EndDate.HasValue
                     && s.EndDate.Value.Date == targetDate)
            .ToListAsync();
    }

    public async Task<List<Subscription>> GetExpiredSubscriptionsAsync()
    {
        return await _set
            .Include(s => s.Admin)
            .Include(s => s.Plan)
            .Where(s => s.Status == SubscriptionStatus.Active
                     && s.EndDate.HasValue
                     && s.EndDate.Value < DateTime.UtcNow)
            .ToListAsync();
    }
}
