using System.ComponentModel.DataAnnotations;

namespace Surveillance_Platform.DTO.Auth;


public record SocialLoginDto(
    [Required]
    string IdToken   // token reçu de Google
);