using Backend.DTOs.Organization;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class PositionService : IPositionService
{
    private readonly IPositionRepository _positionRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public PositionService(IPositionRepository positionRepository, IDepartmentRepository departmentRepository)
    {
        _positionRepository = positionRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<IReadOnlyList<PositionDto>> GetAllAsync(int? departmentId = null)
    {
        var positions = await _positionRepository.GetAllWithDepartmentAsync(departmentId);
        return positions.Select(MapToDto).ToList();
    }

    public async Task<PositionDto?> GetByIdAsync(int id)
    {
        var position = await _positionRepository.GetByIdWithDepartmentAsync(id);
        return position == null ? null : MapToDto(position);
    }

    public async Task<PositionDto> CreateAsync(CreatePositionDto dto)
    {
        var dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId)
            ?? throw new KeyNotFoundException($"Department {dto.DepartmentId} not found.");

        if (await _positionRepository.ExistsAsync(p => p.DepartmentId == dto.DepartmentId && p.Code == dto.Code))
        {
            throw new InvalidOperationException($"Position code '{dto.Code}' already exists in department '{dept.Name}'.");
        }

        var entity = new Position
        {
            DepartmentId = dto.DepartmentId,
            Name = dto.Name.Trim(),
            Code = dto.Code.Trim(),
            Description = dto.Description?.Trim(),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _positionRepository.AddAsync(entity);
        await _positionRepository.SaveChangesAsync();
        entity.Department = dept;
        return MapToDto(entity);
    }

    public async Task<PositionDto> UpdateAsync(int id, UpdatePositionDto dto)
    {
        var entity = await _positionRepository.GetByIdWithDepartmentAsync(id)
            ?? throw new KeyNotFoundException($"Position {id} not found.");

        if (await _positionRepository.ExistsAsync(p => p.DepartmentId == entity.DepartmentId && p.Code == dto.Code && p.Id != id))
        {
            throw new InvalidOperationException($"Position code '{dto.Code}' already exists in this department.");
        }

        entity.Name = dto.Name.Trim();
        entity.Code = dto.Code.Trim();
        entity.Description = dto.Description?.Trim();
        entity.IsActive = dto.IsActive;

        _positionRepository.Update(entity);
        await _positionRepository.SaveChangesAsync();
        return MapToDto(entity);
    }

    public async Task DeleteAsync(int id)
    {
        var entity = await _positionRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Position {id} not found.");
        _positionRepository.Remove(entity);
        await _positionRepository.SaveChangesAsync();
    }

    private static PositionDto MapToDto(Position p) => new()
    {
        Id = p.Id,
        DepartmentId = p.DepartmentId,
        DepartmentName = p.Department?.Name ?? string.Empty,
        Name = p.Name,
        Code = p.Code,
        Description = p.Description,
        IsActive = p.IsActive,
        CreatedAt = p.CreatedAt
    };
}
