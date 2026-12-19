using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IAuditLogRepository : IGenericRepository<AuditLog>
{
    Task<IReadOnlyList<AuditLog>> GetRecentAsync(int count = 100);
}
