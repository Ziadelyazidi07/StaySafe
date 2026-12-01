using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;

public record LoginDto(
    [Required, EmailAddress, MaxLength(255)]
    string Email,

    [Required, MinLength(6), MaxLength(100)]
    string Password
);