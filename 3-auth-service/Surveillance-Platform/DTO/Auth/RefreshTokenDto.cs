using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;

public record RefreshTokenRequestDto(
    [Required] string RefreshToken
);