using Google.Apis.Auth;
using Surveillance_Platform.DTO.Auth;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class SocialAuthService : ISocialAuthService
{
    private readonly IUnitOfWork _uow;
    private readonly IJwtTokenService _jwt;
    private readonly IConfiguration _config;
    private readonly IEmailService _emailService;

    public SocialAuthService(
        IUnitOfWork uow,
        IJwtTokenService jwt,
        IConfiguration config,
        IEmailService emailService)
    {
        _uow = uow;
        _jwt = jwt;
        _config = config;
        _emailService = emailService;
    }

    public async Task<AuthResponseDto> GoogleLoginAsync(string idToken)
    {
        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = new[] { _config["GoogleAuth:ClientId"] }
        };

        var payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);
        var email = payload.Email.ToLower();
        var fullName = payload.Name ?? email.Split('@')[0];

        var admin = await _uow.Admins.GetByEmailAsync(email);

        if (admin == null)
        {
            // Créer le compte Google automatiquement
            var confirmToken = Convert.ToBase64String(Guid.NewGuid().ToByteArray())
                                      .Replace("+", "-")
                                      .Replace("/", "_")
                                      .Replace("=", "");

            admin = new Admin
            {
                FullName = fullName,
                Email = email,
                PasswordHash = Guid.NewGuid().ToString(),
                IsActive = false,
                CreatedAt = DateTime.UtcNow,
                EmailConfirmationToken = confirmToken
            };

            await _uow.Admins.AddAsync(admin);
            await _uow.SaveChangesAsync();

            // Envoyer l'email de confirmation
            var baseUrl = _config["AppSettings:BaseUrl"];
            var confirmationLink = $"{baseUrl}/api/auth/confirm-email?token={Uri.EscapeDataString(confirmToken)}&email={Uri.EscapeDataString(email)}";

            await _emailService.SendConfirmationEmailAsync(email, fullName, confirmationLink);

            // Signal spécial pour le contrôleur
            throw new InvalidOperationException($"CONFIRM_EMAIL_SENT:{email}");
        }

        if (!admin.IsActive)
            throw new UnauthorizedAccessException("Veuillez confirmer votre email avant de vous connecter.");

        var (token, expiresAtUtc) = _jwt.CreateToken(admin);
        var refreshToken = _jwt.CreateRefreshToken(admin.Id);

        await _uow.RefreshTokens.AddAsync(refreshToken);
        await _uow.SaveChangesAsync();

        return new AuthResponseDto(token, expiresAtUtc, refreshToken.Token, refreshToken.ExpiresAt);
    }
}