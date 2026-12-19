using Backend.DTOs.Monitoring;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _repository;

    public NotificationService(INotificationRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<NotificationDto>> GetForUserAsync(Guid userId, bool unreadOnly = false)
    {
        var list = await _repository.GetByUserAsync(userId, unreadOnly);
        return list.Select(n => new NotificationDto
        {
            Id = n.Id,
            UserId = n.UserId,
            Title = n.Title,
            Message = n.Message,
            NotificationType = n.NotificationType,
            ReferenceId = n.ReferenceId,
            IsRead = n.IsRead,
            CreatedAt = n.CreatedAt
        }).ToList();
    }

    public async Task MarkAsReadAsync(long notificationId, Guid userId)
    {
        var entity = await _repository.GetByIdAsync(notificationId)
            ?? throw new KeyNotFoundException($"Notification {notificationId} not found.");

        if (entity.UserId != userId)
            throw new UnauthorizedAccessException("Cannot modify another user's notification.");

        entity.IsRead = true;
        _repository.Update(entity);
        await _repository.SaveChangesAsync();
    }

    public async Task CreateAsync(Guid userId, string title, string message, string notificationType, long? referenceId = null)
    {
        await _repository.AddAsync(new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            NotificationType = notificationType,
            ReferenceId = referenceId,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        });
        await _repository.SaveChangesAsync();
    }
}
