namespace Backend.Models;

public class DailyEvaluationDetail
{
    public long Id { get; set; }
    public long DailyEvaluationId { get; set; }
    public DailyEvaluation DailyEvaluation { get; set; } = null!;

    public int EvaluationCriteriaId { get; set; }
    public EvaluationCriteria EvaluationCriteria { get; set; } = null!;

    public string CriterionNameSnapshot { get; set; } = string.Empty;
    public decimal Weight { get; set; }
    public decimal MaximumWeight { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
