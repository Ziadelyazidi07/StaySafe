namespace Surveillance_Platform.Repositories.Interfaces;


// Unit of Work : garantit que toutes les opérations d'une transaction sont sauvegardées ensemble ou pas du tout.

public interface IUnitOfWork : IDisposable
{
    IAdminRepository Admins { get; }
    ISubscriptionRepository Subscriptions { get; }
    IPaymentRepository Payments { get; }
    ISubscriptionPlanRepository Plans { get; }
    IRefreshTokenRepository RefreshTokens { get; }
    
    Task RefreshEntryAsync<T>(T entity) where T : class;
    Task<int> SaveChangesAsync();
}
