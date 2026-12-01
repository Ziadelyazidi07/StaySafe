using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;

public record ResetPasswordDto(
    [Required] string Email,
    [Required] string Token,
    [Required, MinLength(6)] string NewPassword
);