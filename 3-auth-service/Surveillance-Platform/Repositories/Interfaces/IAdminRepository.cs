using Surveillance_Platform.Models;

namespace Surveillance_Platform.Repositories.Interfaces;

public interface IAdminRepository : IGenericRepository<Admin>
{
    Task<Admin?> GetByEmailAsync(string email);
    Task<bool> EmailExistsAsync(string email);
    new Task<Admin?> GetByIdAsync(Guid id);
}
