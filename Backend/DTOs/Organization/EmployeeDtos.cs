using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Organization;

public class EmployeeDto
{
    public int Id { get; set; }
    public Guid? UserId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string LastName { get; set; } = string.Empty;
    public string FullName => string.Join(" ", new[] { FirstName, MiddleName, LastName }.Where(x => !string.IsNullOrWhiteSpace(x)));
    public string? Gender { get; set; }
    public string? EducationalQualification { get; set; }
    public string? ProfessionalSpecialty { get; set; }
    public DateOnly EmploymentDate { get; set; }
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public string EmploymentStatus { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateEmployeeDto
{
    public Guid? UserId { get; set; }

    [Required, MaxLength(50)]
    public string EmployeeCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? MiddleName { get; set; }

    [Required, MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? Gender { get; set; }

    [MaxLength(150)]
    public string? EducationalQualification { get; set; }

    [MaxLength(150)]
    public string? ProfessionalSpecialty { get; set; }

    [Required]
    public DateOnly EmploymentDate { get; set; }

    [Required]
    public int DepartmentId { get; set; }

    [Required, MaxLength(30)]
    public string EmploymentStatus { get; set; } = "Active";
}

public class UpdateEmployeeDto
{
    [Required, MaxLength(50)]
    public string EmployeeCode { get; set; } = string.Empty;
    public Guid? UserId { get; set; }

    [Required, MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? MiddleName { get; set; }

    [Required, MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? Gender { get; set; }

    [MaxLength(150)]
    public string? EducationalQualification { get; set; }

    [MaxLength(150)]
    public string? ProfessionalSpecialty { get; set; }

    [Required]
    public int DepartmentId { get; set; }

    [Required]
    public DateOnly EmploymentDate { get; set; }

    [Required, MaxLength(30)]
    public string EmploymentStatus { get; set; } = "Active";
}
