namespace Backend.Models;

public class Employee
{
    public int Id { get; set; }
    public Guid? UserId { get; set; }
    public User? User { get; set; }
    
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string LastName { get; set; } = string.Empty;
    public string? Gender { get; set; }
    public string? EducationalQualification { get; set; }
    public string? ProfessionalSpecialty { get; set; }
    public DateOnly EmploymentDate { get; set; }

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public string EmploymentStatus { get; set; } = "Active";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    
    public ICollection<EmployeeLeaveRecord> LeaveRecords { get; set; } = new List<EmployeeLeaveRecord>();
    public ICollection<DailyEvaluation> DailyEvaluations { get; set; } = new List<DailyEvaluation>();
}


