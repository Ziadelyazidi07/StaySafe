using Microsoft.EntityFrameworkCore;
using Surveillance_Platform.Data;
using Surveillance_Platform.Helpers;

namespace Surveillance_Platform.Middlewares;

public class ActiveUserMiddleware
{
    private readonly RequestDelegate _next;

    public ActiveUserMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ApplicationDbContext db)
    {
        // Seulement pour les requêtes authentifiées
        if (context.User.Identity?.IsAuthenticated == true)
        {
            try
            {
                var adminId = AuthHelpers.GetAdminId(context.User);
                var admin = await db.Admins
                    .AsNoTracking()
                    .FirstOrDefaultAsync(a => a.Id == adminId);

                if (admin == null || !admin.IsActive)
                {
                    context.Response.StatusCode = 401;
                    context.Response.ContentType = "application/json";
                    await context.Response.WriteAsync(
                        "{\"message\":\"Your account has been blocked or deleted. Please contact support.\"}");
                    return;
                }
            }
            catch
            {
                // Si on ne peut pas extraire l'ID, on laisse passer
            }
        }

        await _next(context);
    }
}