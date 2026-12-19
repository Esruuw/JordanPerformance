using Backend.DTOs.Calendar;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class WorkingCalendarService : IWorkingCalendarService
{
    private readonly IWorkingCalendarRepository _repository;

    public WorkingCalendarService(IWorkingCalendarRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<WorkingCalendarDto>> GetRangeAsync(DateOnly from, DateOnly to)
    {
        var list = await _repository.GetRangeAsync(from, to);
        return list.Select(w => new WorkingCalendarDto
        {
            Id = w.Id,
            CalendarDate = w.CalendarDate,
            DayType = w.DayType.ToString(),
            Description = w.Description
        }).ToList();
    }

    public async Task<WorkingCalendarDto> UpsertAsync(CreateWorkingCalendarDto dto)
    {
        var existing = await _repository.GetByDateAsync(dto.CalendarDate);
        if (existing == null)
        {
            existing = new WorkingCalendar
            {
                CalendarDate = dto.CalendarDate,
                DayType = dto.DayType,
                Description = dto.Description?.Trim()
            };
            await _repository.AddAsync(existing);
        }
        else
        {
            existing.DayType = dto.DayType;
            existing.Description = dto.Description?.Trim();
            _repository.Update(existing);
        }

        await _repository.SaveChangesAsync();

        return new WorkingCalendarDto
        {
            Id = existing.Id,
            CalendarDate = existing.CalendarDate,
            DayType = existing.DayType.ToString(),
            Description = existing.Description
        };
    }
}
