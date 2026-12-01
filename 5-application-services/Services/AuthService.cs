using EmployeeAuthService.DTOs;
using EmployeeAuthService.Services.Interfaces;

namespace EmployeeAuthService.Services;

/// <summary>
/// Service d'authentification.
/// Principe SOLID :
///   - Single Responsibility : orchestre uniquement la logique d'authentification
///   - Open/Closed           : extensible sans modifier (ex: ajouter 2FA plus tard)
///   - Dependency Inversion  : dépend de IApiGatewayClient, pas de l'implémentation concrète
/// </summary>
public class AuthService : IAuthService
{
    private readonly IApiGatewayClient _gatewayClient;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IApiGatewayClient gatewayClient, ILogger<AuthService> logger)
    {
        _gatewayClient = gatewayClient;
        _logger = logger;
    }

    /// <summary>
    /// Valide les credentials et retourne un JWT en passant par MS3 via l'API Gateway.
    /// Le login/password est stocké dans la base PostgreSQL de MS3.
    /// </summary>
    public async Task<LoginResponseDto> LoginAsync(LoginRequestDto request)
    {
        // Validation basique des entrées
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            throw new ArgumentException("Email et mot de passe sont obligatoires.");

        // Délégation à MS3 via l'API Gateway
        var response = await _gatewayClient.ForwardLoginAsync(request);

        _logger.LogInformation("Employee authenticated successfully via MS3: {Email}", request.Email);

        return response;
    }
}
