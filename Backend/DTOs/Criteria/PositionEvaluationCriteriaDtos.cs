using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Criteria;

public class PositionEvaluationCriteriaDto
{
    public int Id { get; set; }
    public int PositionId { get; set; }
    public string PositionName { get; set; } = string.Empty;
    public int EvaluationCriteriaId { get; set; }
    public string CriterionName { get; set; } = string.Empty;
    public decimal MaximumWeight { get; set; }
    public int DisplayOrder { get; set; }
    public DateOnly EffectiveFrom { get; set; }
    public DateOnly? EffectiveTo { get; set; }
    public bool IsActive { get; set; }
}

public class AssignPositionCriterionDto
{
    [Required]
    public int EvaluationCriteriaId { get; set; }

    [Range(0.01, 5.0)]
    public decimal MaximumWeight { get; set; } = 5.00m;

    [Required]
    public int DisplayOrder { get; set; }

    [Required]
    public DateOnly EffectiveFrom { get; set; }

    public DateOnly? EffectiveTo { get; set; }
}
