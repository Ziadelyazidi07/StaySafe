using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Surveillance_Platform.DTO.Auth;
using Surveillance_Platform.Helpers;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ISocialAuthService _socialAuthService;
    private readonly IConfiguration _config;           // ← AJOUTÉ

    public AuthController(
        IAuthService authService,
        ISocialAuthService socialAuthService,
        IConfiguration config)                         // ← AJOUTÉ
    {
        _authService = authService;
        _socialAuthService = socialAuthService;
        _config = config;                              // ← AJOUTÉ
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        return Ok(result);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);
        return Ok(result);
    }

    [HttpPost("google")]
    public async Task<ActionResult<AuthResponseDto>> GoogleLogin(SocialLoginDto dto)
    {
        try
        {
            var result = await _socialAuthService.GoogleLoginAsync(dto.IdToken);
            return Ok(result);
        }
        catch (InvalidOperationException ex) when (ex.Message.StartsWith("CONFIRM_EMAIL_SENT:"))
        {
            var email = ex.Message.Replace("CONFIRM_EMAIL_SENT:", "");
            return Ok(new
            {
                requiresConfirmation = true,
                email = email,
                message = "Compte créé ! Vérifiez votre email pour confirmer votre compte."
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { email = ex.Message, isNewUser = true });
        }
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<AuthResponseDto>> Refresh(RefreshTokenRequestDto dto)
    {
        var result = await _authService.RefreshTokenAsync(dto.RefreshToken);
        return Ok(result);
    }

    // GET api/auth/confirm-email?token=xxx&email=xxx
    // Redirige vers Angular après confirmation (plus de JSON brut)
    [HttpGet("confirm-email")]
    public async Task<IActionResult> ConfirmEmail(
    [FromQuery] string token,
    [FromQuery] string email)
    {
        try
        {
            // ASP.NET décode automatiquement les query params,
            // mais on s'assure que le token est bien nettoyé
            var decodedToken = Uri.UnescapeDataString(token ?? "");
            var decodedEmail = Uri.UnescapeDataString(email ?? "").ToLower();

            await _authService.ConfirmEmailAsync(decodedEmail, decodedToken);
            var frontendUrl = _config["AppSettings:FrontendUrl"];
            return Redirect($"{frontendUrl}/email-confirmed?status=success");
        }
        catch
        {
            var frontendUrl = _config["AppSettings:FrontendUrl"];
            return Redirect($"{frontendUrl}/email-confirmed?status=error");
        }
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
    {
        await _authService.ForgotPasswordAsync(dto.Email);
        return Ok(new { message = "If this email exists, a reset link has been sent." });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
    {
        await _authService.ResetPasswordAsync(dto);
        return Ok(new { message = "Password reset successfully. You can now login." });
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        var adminId = AuthHelpers.GetAdminId(User);
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        return Ok(new { adminId, email });
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(RefreshTokenRequestDto dto)
    {
        await _authService.RevokeTokenAsync(dto.RefreshToken);
        return Ok(new { message = "Logged out successfully." });
    }
}