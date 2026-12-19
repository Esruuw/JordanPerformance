using Backend.Models.Enums;

namespace Backend.Models;

public class WorkingCalendar
{
    public int Id { get; set; }
    public DateOnly CalendarDate { get; set; }
    public DayType DayType { get; set; }
    public string? Description { get; set; }
}
