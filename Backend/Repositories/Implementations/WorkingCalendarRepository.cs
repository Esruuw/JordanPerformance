using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class WorkingCalendarRepository : GenericRepository<WorkingCalendar>, IWorkingCalendarRepository
{
    public WorkingCalendarRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<WorkingCalendar>> GetRangeAsync(DateOnly from, DateOnly to)
    {
        return await Context.WorkingCalendar
            .AsNoTracking()
            .Where(w => w.CalendarDate >= from && w.CalendarDate <= to)
            .OrderBy(w => w.CalendarDate)
            .ToListAsync();
    }

    public async Task<WorkingCalendar?> GetByDateAsync(DateOnly date)
    {
        return await Context.WorkingCalendar.FirstOrDefaultAsync(w => w.CalendarDate == date);
    }
}
