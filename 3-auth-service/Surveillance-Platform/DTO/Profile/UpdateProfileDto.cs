using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Profile;

public record UpdateProfileDto(
    [Required, MaxLength(150)] string FullName,
    [MaxLength(20)] string? Phone,
    [MinLength(6), MaxLength(100)] string? NewPassword
);