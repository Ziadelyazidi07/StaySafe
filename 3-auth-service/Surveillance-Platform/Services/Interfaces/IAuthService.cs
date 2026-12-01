using Surveillance_Platform.DTO.Auth;

namespace Surveillance_Platform.Services.Interfaces;

public interface IAuthService
{
    // Inscription d'un nouvel administrateur
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);

    // Connexion classique (Email/Password)
    Task<AuthResponseDto> LoginAsync(LoginDto dto);

    // Génération d'un nouveau duo AccessToken/RefreshToken
    Task<AuthResponseDto> RefreshTokenAsync(string refreshToken);

    // Révocation du token (Logout)
    Task RevokeTokenAsync(string refreshToken);

    // Validation de l'adresse email via le token envoyé par mail
    Task ConfirmEmailAsync(string email, string token);

    // Initialisation du processus de récupération de mot de passe
    Task ForgotPasswordAsync(string email);

    // Finalisation du changement de mot de passe avec le token reçu
    Task ResetPasswordAsync(ResetPasswordDto dto);

    // OPTIONNEL : Vérifier si un email existe déjà (utile pour des validations rapides côté Front)
    Task<bool> EmailExistsAsync(string email);
}