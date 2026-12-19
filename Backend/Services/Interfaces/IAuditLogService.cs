using Backend.DTOs.Monitoring;

namespace Backend.Services.Interfaces;

public interface IAuditLogService
{
    Task<IReadOnlyList<AuditLogDto>> GetRecentAsync(int count = 100);
    Task LogAsync(Guid userId, string action, string entityName, string entityId, string? oldValues = null, string? newValues = null, string? ipAddress = null);
}
