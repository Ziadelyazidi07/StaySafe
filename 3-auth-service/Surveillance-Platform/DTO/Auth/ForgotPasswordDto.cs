using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;

public record ForgotPasswordDto(
    [Required, EmailAddress] string Email
);