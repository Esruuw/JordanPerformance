using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IWorkingCalendarRepository : IGenericRepository<WorkingCalendar>
{
    Task<IReadOnlyList<WorkingCalendar>> GetRangeAsync(DateOnly from, DateOnly to);
    Task<WorkingCalendar?> GetByDateAsync(DateOnly date);
}
