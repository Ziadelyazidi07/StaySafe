using Surveillance_Platform.Models;

namespace Surveillance_Platform.Repositories.Interfaces;

public interface IRefreshTokenRepository : IGenericRepository<RefreshToken>
{
    
    Task<RefreshToken?> GetValidTokenAsync(string token);

    
    Task RevokeAllByAdminAsync(Guid adminId);
}