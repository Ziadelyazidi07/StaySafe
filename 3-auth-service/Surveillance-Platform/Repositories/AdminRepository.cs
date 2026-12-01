using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Repositories;

public class AdminRepository : GenericRepository<Admin>, IAdminRepository
{
    public AdminRepository(ApplicationDbContext db) : base(db) { }

    // AsNoTracking + rechargement frais depuis la DB à chaque appel
    public async Task<Admin?> GetByEmailAsync(string email)
        => await _db.Admins
                    .AsNoTracking()
                    .FirstOrDefaultAsync(a => a.Email.ToLower() == email.ToLower());

    public async Task<bool> EmailExistsAsync(string email)
        => await _set.AnyAsync(a => a.Email.ToLower() == email.ToLower());

    public new async Task<Admin?> GetByIdAsync(Guid id)
        => await _set.FirstOrDefaultAsync(a => a.Id == id);
}