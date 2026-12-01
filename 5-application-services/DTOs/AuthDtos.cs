namespace EmployeeAuthService.DTOs;

// ── Requête de login envoyée par le client ──────────────────────
public record LoginRequestDto(
    string Email,
    string Password
);

// ── Réponse retournée après login réussi ────────────────────────
public record LoginResponseDto(
    string Token,
    string RefreshToken,
    DateTime ExpiresAtUtc,
    DateTime RefreshTokenExpiresAt,
    string? Message = null
);

// ── Réponse d'erreur standardisée ───────────────────────────────
public record ErrorResponseDto(
    string Message,
    int StatusCode
);
