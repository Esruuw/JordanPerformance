using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Evaluations;

public class DailyEvaluationDetailDto
{
    public long Id { get; set; }
    public int EvaluationCriteriaId { get; set; }
    public string CriterionNameSnapshot { get; set; } = string.Empty;
    public decimal Weight { get; set; }
    public decimal MaximumWeight { get; set; }
}

public class DailyEvaluationDetailInputDto
{
    [Required]
    public int EvaluationCriteriaId { get; set; }

    [Range(0, 5.0)]
    public decimal Weight { get; set; }
}

public class DailyEvaluationDto
{
    public long Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public DateOnly EvaluationDate { get; set; }
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public Guid EvaluatedBy { get; set; }
    public string EvaluatedByUsername { get; set; } = string.Empty;
    public decimal TotalWeight { get; set; }
    public decimal MaximumTotalWeight { get; set; }
    public decimal Percentage => MaximumTotalWeight > 0 ? Math.Round((TotalWeight / MaximumTotalWeight) * 100, 2) : 0;
    public string Status { get; set; } = string.Empty;
    public DateTime? SubmittedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public List<DailyEvaluationDetailDto> Details { get; set; } = new();
    public List<WorkflowHistoryDto> WorkflowHistory { get; set; } = new();
}

public class CreateDailyEvaluationDto
{
    [Required]
    public int EmployeeId { get; set; }

    [Required]
    public DateOnly EvaluationDate { get; set; }

    [Required, MinLength(1)]
    public List<DailyEvaluationDetailInputDto> Details { get; set; } = new();
}

public class UpdateDailyEvaluationDto
{
    [Required, MinLength(1)]
    public List<DailyEvaluationDetailInputDto> Details { get; set; } = new();
}
