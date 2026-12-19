namespace Backend.Models;

public class PositionEvaluationCriteria
{
    public int Id { get; set; }
    public int PositionId { get; set; }
    public Position Position { get; set; } = null!;

    public int EvaluationCriteriaId { get; set; }
    public EvaluationCriteria EvaluationCriteria { get; set; } = null!;

    public decimal MaximumWeight { get; set; } = 5.00m;
    public int DisplayOrder { get; set; }
    public DateOnly EffectiveFrom { get; set; }
    public DateOnly? EffectiveTo { get; set; }
    public bool IsActive { get; set; } = true;
}
