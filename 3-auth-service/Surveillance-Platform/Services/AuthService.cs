using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Surveillance_Platform.DTO.Auth;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _uow;
    private readonly IJwtTokenService _jwt;
    private readonly PasswordHasher<Admin> _hasher;
    private readonly IEmailService _email;
    private readonly IConfiguration _config;
    private readonly IEventPublisher _events;

    public AuthService(
        IUnitOfWork uow,
        IJwtTokenService jwt,
        PasswordHasher<Admin> hasher,
        IEmailService email,
        IConfiguration config,
        IEventPublisher events)
    {
        _uow    = uow;
        _jwt    = jwt;
        _hasher = hasher;
        _email  = email;
        _config = config;
        _events = events;
    }

    // ─── Register ────────────────────────────────────────────────
    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        if (await _uow.Admins.EmailExistsAsync(email))
            throw new InvalidOperationException("Email already exists.");

        var confirmationToken = Guid.NewGuid().ToString("N");

        var admin = new Admin
        {
            FullName               = dto.FullName.Trim(),
            Email                  = email,
            Phone                  = dto.Phone?.Trim(),
            IsActive               = false,   // inactif jusqu'à confirmation email
            CreatedAt              = DateTime.UtcNow,
            EmailConfirmationToken = confirmationToken
        };

        admin.PasswordHash = _hasher.HashPassword(admin, dto.Password);

        await _uow.Admins.AddAsync(admin);
        await _uow.SaveChangesAsync();

        // Publier l'événement vers admin-service (SQL Server)
        _events.Publish("user.registered", new
        {
            UserId    = admin.Id.ToString(),
            Email     = admin.Email,
            FullName  = admin.FullName,
            Phone     = admin.Phone,
            CreatedAt = admin.CreatedAt
        });

        var baseUrl = _config["AppSettings:BaseUrl"]!;
        var confirmationLink =
            $"{baseUrl}/api/auth/confirm-email" +
            $"?token={Uri.EscapeDataString(confirmationToken)}" +
            $"&email={Uri.EscapeDataString(email)}";

        await _email.SendConfirmationEmailAsync(email, admin.FullName, confirmationLink);

        return new AuthResponseDto(
            string.Empty,
            DateTime.UtcNow,
            string.Empty,
            DateTime.UtcNow,
            "Registration successful. Please check your email to confirm your account."
        );
    }

    public async Task<bool> EmailExistsAsync(string email)
        => await _uow.Admins.EmailExistsAsync(email.Trim().ToLower());

    // ─── Login ───────────────────────────────────────────────────
    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        // Toujours recharger depuis la DB pour avoir IsActive à jour
        // (évite le cache EF Core après un block/unblock par l'admin)
        var admin = await _uow.Admins.GetByEmailAsync(email)
            ?? throw new UnauthorizedAccessException("Invalid credentials.");


        // Email pas encore confirmé
        if (admin.EmailConfirmationToken != null)
            throw new UnauthorizedAccessException(
                "Email not confirmed. Please check your inbox.");

        // Compte bloqué par un admin
        if (!admin.IsActive)
            throw new UnauthorizedAccessException(
                "Your account has been blocked. Please contact support.");

        // Mauvais mot de passe
        var result = _hasher.VerifyHashedPassword(admin, admin.PasswordHash, dto.Password);
        if (result == PasswordVerificationResult.Failed)
            throw new UnauthorizedAccessException("Invalid credentials.");

        return await GenerateTokensAsync(admin);
    }

    // ─── Google Login ────────────────────────────────────────────
    public async Task<AuthResponseDto> GoogleLoginAsync(string idToken)
    {
        var settings = new GoogleJsonWebSignature.ValidationSettings
        {
            Audience = new[] { _config["GoogleAuth:ClientId"] }
        };

        GoogleJsonWebSignature.Payload payload;
        try
        {
            payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);
        }
        catch
        {
            throw new UnauthorizedAccessException("Invalid Google token.");
        }

        var admin = await _uow.Admins.GetByEmailAsync(payload.Email.ToLower());
        if (admin == null)
            throw new KeyNotFoundException(payload.Email);


        if (admin.EmailConfirmationToken != null)
            throw new UnauthorizedAccessException(
                "Email not confirmed. Please check your inbox.");

        if (!admin.IsActive)
            throw new UnauthorizedAccessException(
                "Your account has been blocked. Please contact support.");

        var refreshToken = _jwt.CreateRefreshToken(admin.Id);
        await _uow.RefreshTokens.AddAsync(refreshToken);
        await _uow.SaveChangesAsync();

        var (token, expiresAtUtc) = _jwt.CreateToken(admin);

        return new AuthResponseDto(
            token,
            expiresAtUtc,
            refreshToken.Token,
            refreshToken.ExpiresAt
        );
    }

    // ─── Confirm Email ───────────────────────────────────────────
    public async Task ConfirmEmailAsync(string email, string token)
    {
        var admin = await _uow.Admins.GetByEmailAsync(email.Trim().ToLower())
            ?? throw new KeyNotFoundException("Account not found.");

        if (!string.Equals(admin.EmailConfirmationToken, token,
                StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid confirmation token.");

        admin.IsActive               = true;
        admin.EmailConfirmationToken = null;
        _uow.Admins.Update(admin);
        await _uow.SaveChangesAsync();
    }

    // ─── Refresh Token ───────────────────────────────────────────
    public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
    {
        var token = await _uow.RefreshTokens.GetValidTokenAsync(refreshToken)
            ?? throw new UnauthorizedAccessException("Invalid or expired refresh token.");

        token.IsRevoked = true;
        token.RevokedAt = DateTime.UtcNow;

        return await GenerateTokensAsync(token.Admin);
    }

    // ─── Revoke Token ────────────────────────────────────────────
    public async Task RevokeTokenAsync(string refreshToken)
    {
        var token = await _uow.RefreshTokens.GetValidTokenAsync(refreshToken)
            ?? throw new UnauthorizedAccessException("Invalid refresh token.");

        await _uow.RefreshTokens.RevokeAllByAdminAsync(token.AdminId);
        await _uow.SaveChangesAsync();
    }

    // ─── Forgot Password ─────────────────────────────────────────
    public async Task ForgotPasswordAsync(string email)
    {
        var admin = await _uow.Admins.GetByEmailAsync(email.Trim().ToLower());
        if (admin == null) return;  // silencieux pour ne pas révéler l'existence du compte

        admin.PasswordResetToken       = Guid.NewGuid().ToString("N");
        admin.PasswordResetTokenExpiry = DateTime.UtcNow.AddHours(1);
        _uow.Admins.Update(admin);
        await _uow.SaveChangesAsync();

        var resetLink =
            $"{_config["AppSettings:FrontendUrl"]}/reset-password" +
            $"?token={admin.PasswordResetToken}" +
            $"&email={Uri.EscapeDataString(email)}";

        await _email.SendResetPasswordEmailAsync(email, admin.FullName, resetLink);
    }

    // ─── Reset Password ──────────────────────────────────────────
    public async Task ResetPasswordAsync(ResetPasswordDto dto)
    {
        var admin = await _uow.Admins.GetByEmailAsync(dto.Email.Trim().ToLower())
            ?? throw new KeyNotFoundException("Account not found.");

        if (!string.Equals(admin.PasswordResetToken, dto.Token, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid reset token.");

        if (admin.PasswordResetTokenExpiry < DateTime.UtcNow)
            throw new InvalidOperationException("Reset token has expired.");

        admin.PasswordHash             = _hasher.HashPassword(admin, dto.NewPassword);
        admin.PasswordResetToken       = null;
        admin.PasswordResetTokenExpiry = null;
        _uow.Admins.Update(admin);
        await _uow.RefreshTokens.RevokeAllByAdminAsync(admin.Id);
        await _uow.SaveChangesAsync();
    }

    // ─── Helpers ─────────────────────────────────────────────────
    private async Task<AuthResponseDto> GenerateTokensAsync(Admin admin)
    {
        var (token, expiresAtUtc) = _jwt.CreateToken(admin);

        var refreshToken = _jwt.CreateRefreshToken(admin.Id);
        await _uow.RefreshTokens.AddAsync(refreshToken);
        await _uow.SaveChangesAsync();

        return new AuthResponseDto(
            token,
            expiresAtUtc,
            refreshToken.Token,
            refreshToken.ExpiresAt
        );
    }
}