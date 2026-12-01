using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;

namespace Surveillance_Platform.Repositories;

public class PaymentRepository : GenericRepository<Payment>, IPaymentRepository
{
    public PaymentRepository(ApplicationDbContext db) : base(db) { }

    public async Task<IEnumerable<Payment>> GetByAdminAsync(Guid adminId)
        => await _set
            .Where(p => p.AdminId == adminId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
}
