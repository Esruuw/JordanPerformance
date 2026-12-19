using Backend.DTOs.Monitoring;

namespace Backend.Services.Interfaces;

public interface INotificationService
{
    Task<IReadOnlyList<NotificationDto>> GetForUserAsync(Guid userId, bool unreadOnly = false);
    Task MarkAsReadAsync(long notificationId, Guid userId);
    Task CreateAsync(Guid userId, string title, string message, string notificationType, long? referenceId = null);
}
