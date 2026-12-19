using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IPositionRepository : IGenericRepository<Position>
{
    Task<IReadOnlyList<Position>> GetAllWithDepartmentAsync(int? departmentId = null);
    Task<Position?> GetByIdWithDepartmentAsync(int id);
}
