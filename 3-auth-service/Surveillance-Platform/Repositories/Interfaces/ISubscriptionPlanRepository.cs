using Surveillance_Platform.Models;

namespace Surveillance_Platform.Repositories.Interfaces;

public interface ISubscriptionPlanRepository : IGenericRepository<SubscriptionPlan>
{
    Task<IEnumerable<SubscriptionPlan>> GetAllActiveAsync();
}
