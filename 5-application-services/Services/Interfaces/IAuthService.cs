using EmployeeAuthService.DTOs;

namespace EmployeeAuthService.Services.Interfaces;

/// <summary>
/// Contrat du service d'authentification.
/// Principe SOLID : Interface Segregation + Dependency Inversion
/// </summary>
public interface IAuthService
{
    /// <summary>
    /// Authentifie un employé en déléguant la vérification à MS3 (auth-service).
    /// Retourne un JWT token si les credentials sont valides.
    /// </summary>
    Task<LoginResponseDto> LoginAsync(LoginRequestDto request);
}
