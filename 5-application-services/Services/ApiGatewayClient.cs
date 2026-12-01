using System.Net.Http.Json;
using System.Text.Json;
using EmployeeAuthService.DTOs;
using EmployeeAuthService.Services.Interfaces;

namespace EmployeeAuthService.Services;

/// <summary>
/// Client HTTP qui communique avec MS3 (auth-service) via l'API Gateway.
/// Principe SOLID : Single Responsibility — uniquement la communication HTTP
/// </summary>
public class ApiGatewayClient : IApiGatewayClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<ApiGatewayClient> _logger;

    private static readonly JsonSerializerOptions _jsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public ApiGatewayClient(HttpClient httpClient, ILogger<ApiGatewayClient> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    /// <summary>
    /// Transfère la requête de login à MS3 via POST /api/auth/login
    /// MS3 vérifie l'email + password dans PostgreSQL et retourne un JWT
    /// </summary>
    public async Task<LoginResponseDto> ForwardLoginAsync(LoginRequestDto request)
    {
        _logger.LogInformation("Forwarding login request for email: {Email}", request.Email);

        var response = await _httpClient.PostAsJsonAsync("/api/auth/login", new
        {
            email    = request.Email,
            password = request.Password
        });

        if (!response.IsSuccessStatusCode)
        {
            var errorBody = await response.Content.ReadAsStringAsync();
            _logger.LogWarning("MS3 returned {StatusCode} for email {Email}: {Body}",
                response.StatusCode, request.Email, errorBody);

            throw new UnauthorizedAccessException("Email ou mot de passe incorrect.");
        }

        var result = await response.Content.ReadFromJsonAsync<LoginResponseDto>(_jsonOptions)
            ?? throw new InvalidOperationException("Réponse invalide de MS3.");

        _logger.LogInformation("Login successful for email: {Email}", request.Email);
        return result;
    }
}
