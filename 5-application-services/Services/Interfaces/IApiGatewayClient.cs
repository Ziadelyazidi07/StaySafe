using EmployeeAuthService.DTOs;

namespace EmployeeAuthService.Services.Interfaces;

/// <summary>
/// Contrat du client HTTP vers l'API Gateway.
/// Principe SOLID : Single Responsibility — une seule responsabilité : appeler MS3 via l'API Gateway
/// </summary>
public interface IApiGatewayClient
{
    /// <summary>
    /// Envoie les credentials à MS3 via l'API Gateway (POST /api/auth/login)
    /// </summary>
    Task<LoginResponseDto> ForwardLoginAsync(LoginRequestDto request);
}
