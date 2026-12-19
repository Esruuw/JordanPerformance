using Backend.DTOs.Organization;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _repository;

    public DepartmentService(IDepartmentRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<DepartmentDto>> GetAllAsync()
    {
        var list = await _repository.GetAllAsync();
        return list.OrderBy(d => d.Name).Select(MapToDto).ToList();
    }

    public async Task<DepartmentDto?> GetByIdAsync(int id)
    {
        var dept = await _repository.GetByIdAsync(id);
        return dept == null ? null : MapToDto(dept);
    }

    public async Task<DepartmentDto> CreateAsync(CreateDepartmentDto dto)
    {
        if (!string.IsNullOrWhiteSpace(dto.Code) &&
            await _repository.ExistsAsync(d => d.Code == dto.Code))
        {
            throw new InvalidOperationException($"Department code '{dto.Code}' already exists.");
        }

        var entity = new Department
        {
            Name = dto.Name.Trim(),
            Code = dto.Code?.Trim(),
            Description = dto.Description?.Trim(),
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _repository.AddAsync(entity);
        await _repository.SaveChangesAsync();
        return MapToDto(entity);
    }

    public async Task<DepartmentDto> UpdateAsync(int id, UpdateDepartmentDto dto)
    {
        var entity = await _repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Department {id} not found.");

        if (!string.IsNullOrWhiteSpace(dto.Code) &&
            await _repository.ExistsAsync(d => d.Code == dto.Code && d.Id != id))
        {
            throw new InvalidOperationException($"Department code '{dto.Code}' already exists.");
        }

        entity.Name = dto.Name.Trim();
        entity.Code = dto.Code?.Trim();
        entity.Description = dto.Description?.Trim();
        entity.IsActive = dto.IsActive;
        entity.UpdatedAt = DateTime.UtcNow;

        _repository.Update(entity);
        await _repository.SaveChangesAsync();
        return MapToDto(entity);
    }

    public async Task DeleteAsync(int id)
    {
        var entity = await _repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Department {id} not found.");
        _repository.Remove(entity);
        await _repository.SaveChangesAsync();
    }

    private static DepartmentDto MapToDto(Department d) => new()
    {
        Id = d.Id,
        Name = d.Name,
        Code = d.Code,
        Description = d.Description,
        IsActive = d.IsActive,
        CreatedAt = d.CreatedAt,
        UpdatedAt = d.UpdatedAt
    };
}
