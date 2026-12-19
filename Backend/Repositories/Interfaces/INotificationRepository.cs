using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface INotificationRepository : IGenericRepository<Notification>
{
    Task<IReadOnlyList<Notification>> GetByUserAsync(Guid userId, bool unreadOnly = false);
}
