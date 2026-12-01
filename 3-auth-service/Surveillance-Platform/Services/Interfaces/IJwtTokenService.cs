using Surveillance_Platform.Models;

namespace Surveillance_Platform.Services.Interfaces;

public interface IJwtTokenService
{
    // Génère le JWT
    (string token, DateTime expiresAtUtc) CreateToken(Admin admin);

    // Génère le Refresh Token
    RefreshToken CreateRefreshToken(Guid adminId);
}