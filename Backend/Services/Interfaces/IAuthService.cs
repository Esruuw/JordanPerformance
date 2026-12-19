using Backend.DTOs.Auth;

namespace Backend.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginAsync(LoginRequestDto dto);
    Task<UserSummaryDto> RegisterAsync(RegisterUserDto dto, bool isAdmin);
    Task<IReadOnlyList<UserSummaryDto>> GetAllUsersAsync();
    Task ResetPinAsync(Guid userId, string pin, bool isAdmin);
}
