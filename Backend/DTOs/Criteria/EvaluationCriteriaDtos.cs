using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Criteria;

public class EvaluationCriteriaDto
{
    public int Id { get; set; }
    public int? DepartmentId { get; set; }
    public string? DepartmentName { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal DefaultMaximumWeight { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateEvaluationCriteriaDto
{
    public int? DepartmentId { get; set; }

    [Required, MaxLength(250)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Range(0.01, 5.0)]
    public decimal DefaultMaximumWeight { get; set; } = 5.00m;
}

public class UpdateEvaluationCriteriaDto
{
    public int? DepartmentId { get; set; }

    [Required, MaxLength(250)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Range(0.01, 5.0)]
    public decimal DefaultMaximumWeight { get; set; } = 5.00m;

    public bool IsActive { get; set; } = true;
}
