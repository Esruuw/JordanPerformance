using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IDepartmentRepository : IGenericRepository<Department>
{
    Task<Department?> GetByCodeAsync(string code);
}
