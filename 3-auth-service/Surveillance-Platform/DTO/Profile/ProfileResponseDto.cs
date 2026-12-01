namespace Surveillance_Platform.DTO.Profile;

public record ProfileResponseDto(
    Guid Id,
    string FullName,
    string Email,
    string? Phone,
    DateTime CreatedAt,
    bool IsActive
);