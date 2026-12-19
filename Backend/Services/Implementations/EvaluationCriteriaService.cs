using Backend.DTOs.Criteria;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class EvaluationCriteriaService : IEvaluationCriteriaService
{
    private readonly IEvaluationCriteriaRepository _criteriaRepository;
    private readonly IPositionEvaluationCriteriaRepository _positionCriteriaRepository;
    private readonly IPositionRepository _positionRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public EvaluationCriteriaService(
        IEvaluationCriteriaRepository criteriaRepository,
        IPositionEvaluationCriteriaRepository positionCriteriaRepository,
        IPositionRepository positionRepository,
        IDepartmentRepository departmentRepository)
    {
        _criteriaRepository = criteriaRepository;
        _positionCriteriaRepository = positionCriteriaRepository;
        _positionRepository = positionRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<IReadOnlyList<EvaluationCriteriaDto>> GetAllAsync(int? departmentId = null)
    {
        var list = await _criteriaRepository.GetAllWithDepartmentAsync(departmentId);
        return list.Select(MapToDto).ToList();
    }

    public async Task<EvaluationCriteriaDto> CreateAsync(CreateEvaluationCriteriaDto dto)
    {
        if (dto.DefaultMaximumWeight <= 0 || dto.DefaultMaximumWeight > 5m)
            throw new InvalidOperationException("DefaultMaximumWeight must be between 0.01 and 5.");

        Department? dept = null;
        if (dto.DepartmentId.HasValue)
        {
            dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId.Value)
                ?? throw new KeyNotFoundException($"Department {dto.DepartmentId.Value} not found.");
        }

        var entity = new EvaluationCriteria
        {
            DepartmentId = dto.DepartmentId,
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            DefaultMaximumWeight = dto.DefaultMaximumWeight,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _criteriaRepository.AddAsync(entity);
        await _criteriaRepository.SaveChangesAsync();
        entity.Department = dept;
        return MapToDto(entity);
    }

    public async Task<EvaluationCriteriaDto> UpdateAsync(int id, UpdateEvaluationCriteriaDto dto)
    {
        if (dto.DefaultMaximumWeight <= 0 || dto.DefaultMaximumWeight > 5m)
            throw new InvalidOperationException("DefaultMaximumWeight must be between 0.01 and 5.");

        var entity = await _criteriaRepository.GetByIdWithDepartmentAsync(id)
            ?? throw new KeyNotFoundException($"EvaluationCriteria {id} not found.");

        Department? dept = null;
        if (dto.DepartmentId.HasValue)
        {
            dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId.Value)
                ?? throw new KeyNotFoundException($"Department {dto.DepartmentId.Value} not found.");
        }

        entity.DepartmentId = dto.DepartmentId;
        entity.Name = dto.Name.Trim();
        entity.Description = dto.Description?.Trim();
        entity.DefaultMaximumWeight = dto.DefaultMaximumWeight;
        entity.IsActive = dto.IsActive;
        entity.UpdatedAt = DateTime.UtcNow;

        _criteriaRepository.Update(entity);
        await _criteriaRepository.SaveChangesAsync();
        entity.Department = dept;
        return MapToDto(entity);
    }

    public async Task<IReadOnlyList<PositionEvaluationCriteriaDto>> GetCriteriaForPositionAsync(int positionId, DateOnly? asOfDate = null)
    {
        var date = asOfDate ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var list = await _positionCriteriaRepository.GetActiveCriteriaForPositionAsync(positionId, date);
        return list.Select(pc => new PositionEvaluationCriteriaDto
        {
            Id = pc.Id,
            PositionId = pc.PositionId,
            PositionName = pc.Position?.Name ?? string.Empty,
            EvaluationCriteriaId = pc.EvaluationCriteriaId,
            CriterionName = pc.EvaluationCriteria?.Name ?? string.Empty,
            MaximumWeight = pc.MaximumWeight,
            DisplayOrder = pc.DisplayOrder,
            EffectiveFrom = pc.EffectiveFrom,
            EffectiveTo = pc.EffectiveTo,
            IsActive = pc.IsActive
        }).ToList();
    }

    public async Task<PositionEvaluationCriteriaDto> AssignCriterionToPositionAsync(int positionId, AssignPositionCriterionDto dto)
    {
        if (dto.MaximumWeight <= 0 || dto.MaximumWeight > 5m)
            throw new InvalidOperationException("MaximumWeight must be between 0.01 and 5.");

        var position = await _positionRepository.GetByIdAsync(positionId)
            ?? throw new KeyNotFoundException($"Position {positionId} not found.");

        var criterion = await _criteriaRepository.GetByIdAsync(dto.EvaluationCriteriaId)
            ?? throw new KeyNotFoundException($"EvaluationCriteria {dto.EvaluationCriteriaId} not found.");

        var entity = new PositionEvaluationCriteria
        {
            PositionId = positionId,
            EvaluationCriteriaId = dto.EvaluationCriteriaId,
            MaximumWeight = dto.MaximumWeight,
            DisplayOrder = dto.DisplayOrder,
            EffectiveFrom = dto.EffectiveFrom,
            EffectiveTo = dto.EffectiveTo,
            IsActive = true
        };

        await _positionCriteriaRepository.AddAsync(entity);
        await _positionCriteriaRepository.SaveChangesAsync();

        return new PositionEvaluationCriteriaDto
        {
            Id = entity.Id,
            PositionId = position.Id,
            PositionName = position.Name,
            EvaluationCriteriaId = criterion.Id,
            CriterionName = criterion.Name,
            MaximumWeight = entity.MaximumWeight,
            DisplayOrder = entity.DisplayOrder,
            EffectiveFrom = entity.EffectiveFrom,
            EffectiveTo = entity.EffectiveTo,
            IsActive = entity.IsActive
        };
    }

    private static EvaluationCriteriaDto MapToDto(EvaluationCriteria c) => new()
    {
        Id = c.Id,
        DepartmentId = c.DepartmentId,
        DepartmentName = c.Department?.Name,
        Name = c.Name,
        Description = c.Description,
        DefaultMaximumWeight = c.DefaultMaximumWeight,
        IsActive = c.IsActive,
        CreatedAt = c.CreatedAt,
        UpdatedAt = c.UpdatedAt
    };
}
