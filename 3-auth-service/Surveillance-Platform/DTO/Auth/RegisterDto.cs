using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;

public record RegisterDto(
    [Required, MaxLength(150)]
    string FullName,

    [Required, EmailAddress, MaxLength(255)]
    string Email,

    [Required, MinLength(6), MaxLength(100)]
    string Password,

    [MaxLength(20)]
    string? Phone
);