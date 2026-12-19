using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Calendar;

public class EmployeeLeaveRecordDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string LeaveType { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public Guid? ApprovedBy { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateEmployeeLeaveRecordDto
{
    [Required]
    public int EmployeeId { get; set; }

    [Required, MaxLength(50)]
    public string LeaveType { get; set; } = string.Empty;

    [Required]
    public DateOnly StartDate { get; set; }

    [Required]
    public DateOnly EndDate { get; set; }

    [MaxLength(500)]
    public string? Reason { get; set; }
}

public class UpdateLeaveStatusDto
{
    [Required, MaxLength(30)]
    public string Status { get; set; } = string.Empty;
}
