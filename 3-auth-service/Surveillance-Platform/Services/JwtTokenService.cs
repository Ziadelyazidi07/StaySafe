using Microsoft.IdentityModel.Tokens;
using Surveillance_Platform.Models;
using Surveillance_Platform.Services.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Surveillance_Platform.Services;

public class JwtTokenService : IJwtTokenService
{
    private readonly IConfiguration _config;

    public JwtTokenService(IConfiguration config) => _config = config;

    public (string token, DateTime expiresAtUtc) CreateToken(Admin admin)
    {
        var jwt = _config.GetSection("Jwt");
        var keyString = jwt["Key"]
            ?? throw new InvalidOperationException("Jwt:Key is missing in configuration.");
        var issuer = jwt["Issuer"]
            ?? throw new InvalidOperationException("Jwt:Issuer is missing.");
        var audience = jwt["Audience"]
            ?? throw new InvalidOperationException("Jwt:Audience is missing.");

        if (keyString.Length < 32)
            throw new InvalidOperationException("Jwt:Key must be at least 32 characters.");

        var expiresMinutes = int.TryParse(jwt["ExpiresMinutes"], out var m) ? m : 120;
        var expiresAtUtc = DateTime.UtcNow.AddMinutes(expiresMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, admin.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, admin.Email),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new("adminId", admin.Id.ToString()),
            new("fullName", admin.FullName ?? string.Empty)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAtUtc,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        );

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAtUtc);
    }

    public RefreshToken CreateRefreshToken(Guid adminId)
    {
        // Durée du refresh token 7 jours par défaut
        var refreshDays = int.TryParse(
            _config["Jwt:RefreshTokenExpiryDays"], out var d) ? d : 7;

        return new RefreshToken
        {
      
            Token = Convert.ToBase64String(
                            System.Security.Cryptography.RandomNumberGenerator
                                .GetBytes(64)),
            AdminId = adminId,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(refreshDays),
            IsRevoked = false
        };
    }
}
