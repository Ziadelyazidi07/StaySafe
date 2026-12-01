namespace Surveillance_Platform.DTO.Auth;

public record AuthResponseDto(
    string Token,
    DateTime ExpiresAtUtc,
    string RefreshToken,        
    DateTime RefreshTokenExpiresAt,
    string? Message = null
);