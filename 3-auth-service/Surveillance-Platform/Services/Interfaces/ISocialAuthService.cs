using Surveillance_Platform.DTO.Auth;

namespace Surveillance_Platform.Services.Interfaces;

public interface ISocialAuthService
{
    Task<AuthResponseDto> GoogleLoginAsync(string idToken);
}