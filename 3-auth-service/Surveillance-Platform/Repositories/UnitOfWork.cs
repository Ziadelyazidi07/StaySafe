using Surveillance_Platform.Data;
using Surveillance_Platform.Repositories.Interfaces;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _db;

    public IAdminRepository Admins { get; }
    public ISubscriptionRepository Subscriptions { get; }
    public IPaymentRepository Payments { get; }
    public ISubscriptionPlanRepository Plans { get; }
    public IRefreshTokenRepository RefreshTokens { get; }

    public UnitOfWork(
        ApplicationDbContext db,
        IAdminRepository admins,
        ISubscriptionRepository subscriptions,
        IPaymentRepository payments,
        ISubscriptionPlanRepository plans,
        IRefreshTokenRepository refreshTokens)
    {
        _db           = db;
        Admins        = admins;
        Subscriptions = subscriptions;
        Payments      = payments;
        Plans         = plans;
        RefreshTokens = refreshTokens;
    }

    
    public async Task RefreshEntryAsync<T>(T entity) where T : class
    {
        await _db.Entry(entity).ReloadAsync();
    }

    public async Task<int> SaveChangesAsync() => await _db.SaveChangesAsync();

    public void Dispose() => _db.Dispose();
}