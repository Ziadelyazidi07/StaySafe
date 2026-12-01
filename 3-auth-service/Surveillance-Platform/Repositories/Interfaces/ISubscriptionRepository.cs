using Surveillance_Platform.Models;
using Surveillance_Platform.Models.Enums;

namespace Surveillance_Platform.Repositories.Interfaces;

public interface ISubscriptionRepository : IGenericRepository<Subscription>
{
    Task<Subscription?> GetLatestByAdminAsync(Guid adminId);
    Task<Subscription?> GetPendingByAdminAsync(Guid adminId);
    Task<Subscription?> GetByIdWithPlanAsync(Guid subscriptionId, Guid adminId);
    Task<IEnumerable<Subscription>> GetActivesByAdminAsync(Guid adminId, Guid excludeId);
    Task<List<Subscription>> GetExpiringSubscriptionsAsync(int daysBeforeExpiry);
    Task<List<Subscription>> GetExpiredSubscriptionsAsync();
}
