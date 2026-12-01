using EmployeeAuthService.DTOs;
using EmployeeAuthService.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeAuthService.Controllers;


[ApiController]
[Route("api/employee/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IAuthService authService, ILogger<AuthController> logger)
    {
        _authService = authService;
        _logger      = logger;
    }

    /// <summary>
    /// Authentifie un employé avec son email et mot de passe.
    /// Les credentials sont vérifiés dans la base de données de MS3 (PostgreSQL).
    /// Retourne un JWT token en cas de succès.
    /// </summary>
    /// <param name="request">Email + Password</param>
    /// <returns>JWT token + refresh token</returns>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponseDto("Données invalides.", 400));

        try
        {
            var result = await _authService.LoginAsync(request);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ErrorResponseDto(ex.Message, 400));
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning("Failed login attempt for email: {Email}", request.Email);
            return Unauthorized(new ErrorResponseDto(ex.Message, 401));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error during login for email: {Email}", request.Email);
            return StatusCode(500, new ErrorResponseDto("Erreur interne du serveur.", 500));
        }
    }

    /// <summary>
    /// Vérifie si le token JWT est valide (endpoint protégé).
    /// Utile pour valider une session active.
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Me()
    {
        var email = User.Identity?.Name ?? User.FindFirst("sub")?.Value;
        return Ok(new { message = "Token valide.", email });
    }

    /// <summary>
    /// Redirige vers le site client MS1 pour la réinitialisation du mot de passe.
    /// MS1 contient déjà la fonctionnalité forgot-password.
    /// </summary>
    [HttpGet("forgot-password")]
    [AllowAnonymous]
    public IActionResult ForgotPassword()
    {
        return Redirect("http://localhost:4200/forgot-password");
    }
}
