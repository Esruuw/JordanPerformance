using Backend.DTOs.Calendar;

namespace Backend.Services.Interfaces;

public interface IWorkingCalendarService
{
    Task<IReadOnlyList<WorkingCalendarDto>> GetRangeAsync(DateOnly from, DateOnly to);
    Task<WorkingCalendarDto> UpsertAsync(CreateWorkingCalendarDto dto);
}
