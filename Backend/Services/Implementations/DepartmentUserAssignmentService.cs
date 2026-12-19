using Backend.DTOs.Organization;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class DepartmentUserAssignmentService : IDepartmentUserAssignmentService
{
    private readonly IDepartmentUserAssignmentRepository _assignmentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IUserRepository _userRepository;

    public DepartmentUserAssignmentService(
        IDepartmentUserAssignmentRepository assignmentRepository,
        IDepartmentRepository departmentRepository,
        IUserRepository userRepository)
    {
        _assignmentRepository = assignmentRepository;
        _departmentRepository = departmentRepository;
        _userRepository = userRepository;
    }

    public async Task<IReadOnlyList<DepartmentUserAssignmentDto>> GetAllAsync(int? departmentId = null)
    {
        var list = await _assignmentRepository.GetByDepartmentAsync(departmentId);
        return list.Select(a => new DepartmentUserAssignmentDto
        {
            Id = a.Id,
            DepartmentId = a.DepartmentId,
            DepartmentName = a.Department?.Name ?? string.Empty,
            UserId = a.UserId,
            Username = a.User?.Username ?? string.Empty,
            AssignmentType = a.AssignmentType.ToString(),
            EffectiveFrom = a.EffectiveFrom,
            EffectiveTo = a.EffectiveTo,
            IsActive = a.IsActive,
            AssignedAt = a.AssignedAt
        }).ToList();
    }

    public async Task<DepartmentUserAssignmentDto> CreateAsync(CreateDepartmentUserAssignmentDto dto)
    {
        var dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId)
            ?? throw new KeyNotFoundException($"Department {dto.DepartmentId} not found.");

        var user = await _userRepository.GetByIdAsync(dto.UserId)
            ?? throw new KeyNotFoundException($"User {dto.UserId} not found.");

        if (dto.EffectiveTo.HasValue && dto.EffectiveTo.Value < dto.EffectiveFrom)
            throw new InvalidOperationException("EffectiveTo cannot be earlier than EffectiveFrom.");

        var entity = new DepartmentUserAssignment
        {
            DepartmentId = dto.DepartmentId,
            UserId = dto.UserId,
            AssignmentType = dto.AssignmentType,
            EffectiveFrom = dto.EffectiveFrom,
            EffectiveTo = dto.EffectiveTo,
            IsActive = true,
            AssignedAt = DateTime.UtcNow
        };

        await _assignmentRepository.AddAsync(entity);
        await _assignmentRepository.SaveChangesAsync();

        return new DepartmentUserAssignmentDto
        {
            Id = entity.Id,
            DepartmentId = entity.DepartmentId,
            DepartmentName = dept.Name,
            UserId = entity.UserId,
            Username = user.Username,
            AssignmentType = entity.AssignmentType.ToString(),
            EffectiveFrom = entity.EffectiveFrom,
            EffectiveTo = entity.EffectiveTo,
            IsActive = entity.IsActive,
            AssignedAt = entity.AssignedAt
        };
    }

    public async Task DeactivateAsync(int id)
    {
        var entity = await _assignmentRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Assignment {id} not found.");

        entity.IsActive = false;
        entity.EffectiveTo ??= DateOnly.FromDateTime(DateTime.UtcNow);
        _assignmentRepository.Update(entity);
        await _assignmentRepository.SaveChangesAsync();
    }
}
