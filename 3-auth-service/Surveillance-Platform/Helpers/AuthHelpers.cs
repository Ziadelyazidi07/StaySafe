using System.Security.Claims;

namespace Surveillance_Platform.Helpers;

public static class AuthHelpers
{
    public static Guid GetAdminId(ClaimsPrincipal user)
    {
        var value = user.FindFirst("adminId")?.Value;
        if (string.IsNullOrWhiteSpace(value))
            throw new UnauthorizedAccessException("adminId claim not found.");
        return Guid.Parse(value);
    }
}
