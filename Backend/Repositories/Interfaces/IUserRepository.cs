using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IUserRepository : IGenericRepository<User>
{
    Task<User?> GetByUsernameWithRolesAsync(string username);
    Task<User?> GetByIdWithRolesAsync(Guid id);
    Task<IReadOnlyList<User>> GetAllWithRolesAsync();
    Task<Role?> GetRoleByNameAsync(string roleName);
}
