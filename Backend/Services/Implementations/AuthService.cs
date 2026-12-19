using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Backend.Data;
using Backend.DTOs.Auth;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;
using Microsoft.IdentityModel.Tokens;

namespace Backend.Services.Implementations;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _configuration;
    private readonly IRolePermissionService _rolePermissionService;

    public AuthService(IUserRepository userRepository, IConfiguration configuration, IRolePermissionService rolePermissionService)
    {
        _userRepository = userRepository;
        _configuration = configuration;
        _rolePermissionService = rolePermissionService;
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto)
    {
        var user = await _userRepository.GetByUsernameWithRolesAsync(dto.Username);
        if (user == null || !user.IsActive || !DbInitializer.VerifyPassword(dto.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Invalid username or password.");
        }

        user.LastLoginAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();

        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var expiresMinutes = int.TryParse(_configuration["Jwt:ExpiresInMinutes"], out var mins) ? mins : 480;
        var expiresAt = DateTime.UtcNow.AddMinutes(expiresMinutes);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.Username),
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: expiresAt,
            signingCredentials: creds);

        return new AuthResponseDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            UserId = user.Id,
            Username = user.Username,
            Email = user.Email,
            Roles = roles,
            Permissions = await _rolePermissionService.GetForUserAsync(user.Id),
            ExpiresAt = expiresAt
        };
    }

    public async Task<UserSummaryDto> RegisterAsync(RegisterUserDto dto, bool isAdmin)
    {
        if (!isAdmin && dto.Roles.Any(role => role != "Employee"))
            throw new UnauthorizedAccessException("Only an Administrator can assign elevated system roles.");

        if (await _userRepository.ExistsAsync(u => u.Username == dto.Username))
        {
            throw new InvalidOperationException($"Username '{dto.Username}' is already taken.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = dto.Username.Trim(),
            FullName = dto.FullName.Trim(),
            Email = dto.Email?.Trim(),
            PasswordHash = DbInitializer.HashPassword(dto.Password),
            IsActive = dto.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        var roleNames = dto.Roles.Count > 0 ? dto.Roles.Distinct() : new[] { "Employee" };
        foreach (var roleName in roleNames)
        {
            var role = await _userRepository.GetRoleByNameAsync(roleName)
                ?? throw new InvalidOperationException($"Role '{roleName}' does not exist.");
            user.UserRoles.Add(new UserRole { User = user, Role = role });
        }

        await _userRepository.AddAsync(user);
        await _userRepository.SaveChangesAsync();

        return new UserSummaryDto
        {
            Id = user.Id,
            Username = user.Username,
            FullName = user.FullName,
            Email = user.Email,
            IsActive = user.IsActive,
            LastLoginAt = user.LastLoginAt,
            Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList()
        };
    }

    public async Task<IReadOnlyList<UserSummaryDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllWithRolesAsync();
        return users.Select(u => new UserSummaryDto
        {
            Id = u.Id,
            Username = u.Username,
            FullName = u.FullName,
            Email = u.Email,
            IsActive = u.IsActive,
            LastLoginAt = u.LastLoginAt,
            Roles = u.UserRoles.Select(ur => ur.Role.Name).ToList()
        }).ToList();
    }

    public async Task ResetPinAsync(Guid userId, string pin, bool isAdmin)
    {
        var user = await _userRepository.GetByIdWithRolesAsync(userId)
            ?? throw new KeyNotFoundException($"User '{userId}' was not found.");
        if (!isAdmin && (user.UserRoles.Count == 0 || user.UserRoles.Any(userRole => userRole.Role.Name != "Employee")))
            throw new UnauthorizedAccessException("Only an Administrator can reset PINs for non-Employee accounts.");

        user.PasswordHash = DbInitializer.HashPassword(pin);
        user.UpdatedAt = DateTime.UtcNow;
        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync();
    }
}
