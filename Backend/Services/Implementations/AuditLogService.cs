using Backend.DTOs.Monitoring;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class AuditLogService : IAuditLogService
{
    private readonly IAuditLogRepository _repository;

    public AuditLogService(IAuditLogRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<AuditLogDto>> GetRecentAsync(int count = 100)
    {
        var list = await _repository.GetRecentAsync(count);
        return list.Select(a => new AuditLogDto
        {
            Id = a.Id,
            UserId = a.UserId,
            Username = a.User?.Username ?? string.Empty,
            Action = a.Action,
            EntityName = a.EntityName,
            EntityId = a.EntityId,
            OldValues = a.OldValues,
            NewValues = a.NewValues,
            IpAddress = a.IpAddress,
            CreatedAt = a.CreatedAt
        }).ToList();
    }

    public async Task LogAsync(Guid userId, string action, string entityName, string entityId, string? oldValues = null, string? newValues = null, string? ipAddress = null)
    {
        await _repository.AddAsync(new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            OldValues = oldValues,
            NewValues = newValues,
            IpAddress = ipAddress,
            CreatedAt = DateTime.UtcNow
        });
        await _repository.SaveChangesAsync();
    }
}
