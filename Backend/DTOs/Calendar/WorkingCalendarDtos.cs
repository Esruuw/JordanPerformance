using System.ComponentModel.DataAnnotations;
using Backend.Models.Enums;

namespace Backend.DTOs.Calendar;

public class WorkingCalendarDto
{
    public int Id { get; set; }
    public DateOnly CalendarDate { get; set; }
    public string DayType { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class CreateWorkingCalendarDto
{
    [Required]
    public DateOnly CalendarDate { get; set; }

    [Required]
    public DayType DayType { get; set; }

    [MaxLength(250)]
    public string? Description { get; set; }
}
