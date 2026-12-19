using Backend.DTOs.Criteria;

namespace Backend.Services.Interfaces;

public interface IEvaluationCriteriaService
{
    Task<IReadOnlyList<EvaluationCriteriaDto>> GetAllAsync(int? departmentId = null);
    Task<EvaluationCriteriaDto> CreateAsync(CreateEvaluationCriteriaDto dto);
    Task<EvaluationCriteriaDto> UpdateAsync(int id, UpdateEvaluationCriteriaDto dto);
    Task<IReadOnlyList<PositionEvaluationCriteriaDto>> GetCriteriaForPositionAsync(int positionId, DateOnly? asOfDate = null);
    Task<PositionEvaluationCriteriaDto> AssignCriterionToPositionAsync(int positionId, AssignPositionCriterionDto dto);
}
