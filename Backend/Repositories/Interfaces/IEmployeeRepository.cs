using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IEmployeeRepository : IGenericRepository<Employee>
{
    Task<IReadOnlyList<Employee>> GetAllWithDetailsAsync(int? departmentId = null, int? employeeId = null);
    Task<Employee?> GetByIdWithDetailsAsync(int id);
    Task<Employee?> GetByUserIdWithDetailsAsync(Guid userId);
}
