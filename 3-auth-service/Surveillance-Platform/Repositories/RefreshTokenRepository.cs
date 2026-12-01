using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Repositories;

public class RefreshTokenRepository : GenericRepository<RefreshToken>, IRefreshTokenRepository
{
    public RefreshTokenRepository(ApplicationDbContext db) : base(db) { }

    public async Task<RefreshToken?> GetValidTokenAsync(string token)
        => await _set
            .Include(r => r.Admin)
            .FirstOrDefaultAsync(r =>
                r.Token == token &&
                !r.IsRevoked &&
                r.ExpiresAt > DateTime.UtcNow);

    public async Task RevokeAllByAdminAsync(Guid adminId)
    {
        var tokens = await _set
            .Where(r => r.AdminId == adminId && !r.IsRevoked)
            .ToListAsync();

        foreach (var token in tokens)
        {
            token.IsRevoked = true;
            token.RevokedAt = DateTime.UtcNow;
        }
    }
}