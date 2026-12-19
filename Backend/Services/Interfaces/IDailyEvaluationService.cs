using Backend.DTOs.Evaluations;
using Backend.Models.Enums;

namespace Backend.Services.Interfaces;

public interface IDailyEvaluationService
{
    Task<IReadOnlyList<DailyEvaluationDto>> GetAllAsync(int? departmentId, int? employeeId, DateOnly? from, DateOnly? to, EvaluationStatus? status);
    Task<DailyEvaluationDto?> GetByIdAsync(long id);
    Task<DailyEvaluationDto> CreateAsync(CreateDailyEvaluationDto dto, Guid currentUserId, bool isAdmin);
    Task<DailyEvaluationDto> UpdateAsync(long id, UpdateDailyEvaluationDto dto, Guid currentUserId, bool isAdmin);
}
