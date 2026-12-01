using Surveillance_Platform.Models;

namespace Surveillance_Platform.Repositories.Interfaces;

public interface IPaymentRepository : IGenericRepository<Payment>
{
    Task<IEnumerable<Payment>> GetByAdminAsync(Guid adminId);
}
