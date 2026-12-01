using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace EmployeeAuthService.Middleware;

/// <summary>
/// Middleware de validation JWT.
/// Principe SOLID : Single Responsibility — uniquement la validation du token JWT
/// Intercepte chaque requête et vérifie le Bearer token si présent.
/// </summary>
public class JwtValidationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _config;
    private readonly ILogger<JwtValidationMiddleware> _logger;

    public JwtValidationMiddleware(
        RequestDelegate next,
        IConfiguration config,
        ILogger<JwtValidationMiddleware> logger)
    {
        _next   = next;
        _config = config;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();

        if (authHeader != null && authHeader.StartsWith("Bearer "))
        {
            var token = authHeader.Substring(7);

            try
            {
                var principal = ValidateToken(token);
                context.User = principal;
                _logger.LogDebug("JWT valid for user: {User}", principal.Identity?.Name);
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Invalid JWT token: {Message}", ex.Message);
                // Ne bloque pas — le endpoint décidera si auth est requise
            }
        }

        await _next(context);
    }

    private ClaimsPrincipal ValidateToken(string token)
    {
        var jwtKey = _config["Jwt:Key"]
            ?? throw new InvalidOperationException("Jwt:Key manquant dans la configuration.");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));

        var validationParams = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey         = key,
            ValidateIssuer           = false,  // MS3 gère l'issuer
            ValidateAudience         = false,  // MS3 gère l'audience
            ValidateLifetime         = true,
            ClockSkew                = TimeSpan.Zero
        };

        var handler = new JwtSecurityTokenHandler();
        return handler.ValidateToken(token, validationParams, out _);
    }
}
