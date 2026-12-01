namespace Surveillance_Platform.Repositories.Interfaces;
public interface IGenericRepository<T> where T : class
{
    Task<T?> GetByIdAsync(Guid id);
    Task<IEnumerable<T>> GetAllAsync();
    Task AddAsync(T entity);
    Task DeleteAsync(T entity);
    void Update(T entity);
    void Delete(T entity);
}
