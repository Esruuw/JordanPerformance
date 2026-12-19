using Backend.DTOs.Organization;

namespace Backend.Services.Interfaces;

public interface IPositionService
{
    Task<IReadOnlyList<PositionDto>> GetAllAsync(int? departmentId = null);
    Task<PositionDto?> GetByIdAsync(int id);
    Task<PositionDto> CreateAsync(CreatePositionDto dto);
    Task<PositionDto> UpdateAsync(int id, UpdatePositionDto dto);
    Task DeleteAsync(int id);
}
