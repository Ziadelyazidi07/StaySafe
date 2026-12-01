using AspNetCoreRateLimit;
using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using Surveillance_Platform.Data;
using Surveillance_Platform.Middlewares;
using Surveillance_Platform.Models;
using Surveillance_Platform.Repositories;
using Surveillance_Platform.Repositories.Interfaces;
using Surveillance_Platform.Services;
using Surveillance_Platform.Services.Interfaces;
using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// ======================
// DbContext
// ======================
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// ======================
// Repositories
// ======================
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
builder.Services.AddScoped<IPaymentRepository, PaymentRepository>();
builder.Services.AddScoped<ISubscriptionPlanRepository, SubscriptionPlanRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

// ======================
// Services
// ======================
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ISubscriptionService, SubscriptionService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();
builder.Services.AddScoped<PasswordHasher<Admin>>();
builder.Services.AddScoped<ISocialAuthService, SocialAuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddSingleton<IEventPublisher, EventPublisher>();


// ======================
// Hangfire
// ======================
builder.Services.AddHangfire(config =>
    config.UsePostgreSqlStorage(c =>
        c.UseNpgsqlConnection(
            builder.Configuration.GetConnectionString("DefaultConnection"))));
builder.Services.AddHangfireServer();
builder.Services.AddScoped<ISubscriptionNotificationService, SubscriptionNotificationService>();

// ======================
// Rate Limiting
// ======================
builder.Services.AddMemoryCache();
builder.Services.Configure<IpRateLimitOptions>(
    builder.Configuration.GetSection("IpRateLimiting"));
builder.Services.AddSingleton<IIpPolicyStore, MemoryCacheIpPolicyStore>();
builder.Services.AddSingleton<IRateLimitCounterStore, MemoryCacheRateLimitCounterStore>();
builder.Services.AddSingleton<IRateLimitConfiguration, RateLimitConfiguration>();
builder.Services.AddSingleton<IProcessingStrategy, AsyncKeyLockProcessingStrategy>();
builder.Services.AddInMemoryRateLimiting();

// ======================
// JWT Authentication
// ======================
var jwtSection = builder.Configuration.GetSection("Jwt");
var jwtKey = jwtSection["Key"]
    ?? throw new InvalidOperationException("Jwt:Key is required.");

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer           = true,
            ValidIssuer              = jwtSection["Issuer"],
            ValidateAudience         = true,
            ValidAudience            = jwtSection["Audience"],
            ValidateLifetime         = true,
            ClockSkew                = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ======================
// Controllers + JSON
// ======================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter());
        options.JsonSerializerOptions.PropertyNamingPolicy        = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });

// ======================
// Swagger
// ======================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Surveillance API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Paste ONLY the JWT token (without 'Bearer ')."
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id   = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddHostedService<SyncService>();
// ======================
// BUILD
// ======================
var app = builder.Build();

// ======================
// Auto-migration avec retry
// ======================
using (var scope = app.Services.CreateScope())
{
    var db      = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    var retries = 0;

    while (retries < 10)
    {
        try
        {
            db.Database.Migrate();
            Console.WriteLine("Database migration applied successfully.");
            break;
        }
        catch (Exception ex)
        {
            retries++;
            Console.WriteLine($"DB not ready, retrying {retries}/10... ({ex.Message})");
            Thread.Sleep(3000);
        }
    }

    if (retries == 10)
        Console.WriteLine("Could not connect to database after 10 retries.");
}

// ======================
// Middleware Pipeline
// ======================
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseIpRateLimiting();
app.UseMiddleware<ExceptionMiddleware>();
app.UseAuthentication();
app.UseMiddleware<ActiveUserMiddleware>();
app.UseAuthorization();

// ======================
// Health endpoint
// ======================
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

// ======================
// Admin Commands Consumer (RabbitMQ)
// ======================
_ = Task.Run(async () =>
{
    try
    {
        var config  = app.Services.GetRequiredService<IConfiguration>();
        var factory = new ConnectionFactory
        {
            HostName = config["RabbitMQ:Host"]     ?? "localhost",
            Port     = int.Parse(config["RabbitMQ:Port"] ?? "5672"),
            UserName = config["RabbitMQ:Username"] ?? "guest",
            Password = config["RabbitMQ:Password"] ?? "guest",
        };

        IConnection? conn = null;
        for (int i = 0; i < 30; i++)
        {
            try
            {
                conn = await factory.CreateConnectionAsync();
                Console.WriteLine("Admin consumer: RabbitMQ connected.");
                break;
            }
            catch
            {
                Console.WriteLine($"Admin consumer: RabbitMQ not ready, retry {i + 1}/30...");
                await Task.Delay(3000);
            }
        }

        if (conn == null)
        {
            Console.WriteLine("Admin consumer: could not connect after 30 retries.");
            return;
        }

        var ch = await conn.CreateChannelAsync();

        await ch.ExchangeDeclareAsync(
            exchange:   "securevision",
            type:       ExchangeType.Topic,
            durable:    true,
            autoDelete: false);

        await ch.QueueDeclareAsync("auth.user.status",
            durable: true, exclusive: false, autoDelete: false);
        await ch.QueueBindAsync("auth.user.status", "securevision", "admin.user.status");

        await ch.QueueDeclareAsync("auth.user.deleted",
            durable: true, exclusive: false, autoDelete: false);
        await ch.QueueBindAsync("auth.user.deleted", "securevision", "admin.user.deleted");

        await ch.QueueDeclareAsync("auth.subscription.cancel",
            durable: true, exclusive: false, autoDelete: false);
        await ch.QueueBindAsync("auth.subscription.cancel", "securevision", "admin.subscription.cancel");

        // ── Consumer : block / unblock ─────────────────────────────
        var statusConsumer = new AsyncEventingBasicConsumer(ch);
        statusConsumer.ReceivedAsync += async (_, ea) =>
        {
            try
            {
                var json   = Encoding.UTF8.GetString(ea.Body.ToArray());
                var doc    = JsonDocument.Parse(json).RootElement;
                var userId = doc.GetProperty("userId").GetString();
                var active = doc.GetProperty("active").GetBoolean();

                using var msgScope = app.Services.CreateScope();
                var db = msgScope.ServiceProvider
                                 .GetRequiredService<ApplicationDbContext>();

                var admin = await db.Admins
                                    .FirstOrDefaultAsync(a => a.Id == Guid.Parse(userId!));
                if (admin != null)
                {
                    admin.IsActive = active;
                    await db.SaveChangesAsync();
                    Console.WriteLine($"Admin consumer: user {userId} IsActive → {active}");
                }
                else
                {
                    Console.WriteLine($"Admin consumer: user {userId} NOT FOUND");
                }

                await ch.BasicAckAsync(ea.DeliveryTag, false);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Admin consumer [status] error: {ex.Message}");
                await ch.BasicNackAsync(ea.DeliveryTag, false, false);
            }
        };
        await ch.BasicConsumeAsync("auth.user.status", autoAck: false, statusConsumer);

        // ── Consumer : delete ──────────────────────────────────────
        var deleteConsumer = new AsyncEventingBasicConsumer(ch);
        deleteConsumer.ReceivedAsync += async (_, ea) =>
        {
            try
            {
                var json   = Encoding.UTF8.GetString(ea.Body.ToArray());
                var doc    = JsonDocument.Parse(json).RootElement;
                var userId = doc.GetProperty("userId").GetString();

                using var msgScope = app.Services.CreateScope();
                var db = msgScope.ServiceProvider
                                 .GetRequiredService<ApplicationDbContext>();

                var admin = await db.Admins
                                    .FirstOrDefaultAsync(a => a.Id == Guid.Parse(userId!));
                if (admin != null)
                {
                    db.Admins.Remove(admin);
                    await db.SaveChangesAsync();
                    Console.WriteLine($"Admin consumer: user {userId} deleted.");
                }
                else
                {
                    Console.WriteLine($"Admin consumer: user {userId} NOT FOUND");
                }

                await ch.BasicAckAsync(ea.DeliveryTag, false);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Admin consumer [delete] error: {ex.Message}");
                await ch.BasicNackAsync(ea.DeliveryTag, false, false);
            }
        };
        await ch.BasicConsumeAsync("auth.user.deleted", autoAck: false, deleteConsumer);

        // ── Consumer : subscription cancel ─────────────────────────
        var subCancelConsumer = new AsyncEventingBasicConsumer(ch);
        subCancelConsumer.ReceivedAsync += async (_, ea) =>
        {
            try
            {
                var json           = Encoding.UTF8.GetString(ea.Body.ToArray());
                var doc            = JsonDocument.Parse(json).RootElement;
                var subscriptionId = doc.GetProperty("subscriptionId").GetString();

                using var msgScope = app.Services.CreateScope();
                var db = msgScope.ServiceProvider
                                 .GetRequiredService<ApplicationDbContext>();

                var sub = await db.Subscriptions
                                  .FirstOrDefaultAsync(s => s.Id == Guid.Parse(subscriptionId!));
                if (sub != null)
                {
                    sub.Status  = Surveillance_Platform.Models.Enums.SubscriptionStatus.Cancelled;
                    sub.EndDate = DateTime.UtcNow;
                    await db.SaveChangesAsync();
                    Console.WriteLine($"Admin consumer: subscription {subscriptionId} cancelled.");
                }
                else
                {
                    Console.WriteLine($"Admin consumer: subscription {subscriptionId} NOT FOUND");
                }

                await ch.BasicAckAsync(ea.DeliveryTag, false);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Admin consumer [sub-cancel] error: {ex.Message}");
                await ch.BasicNackAsync(ea.DeliveryTag, false, false);
            }
        };
        await ch.BasicConsumeAsync("auth.subscription.cancel", autoAck: false, subCancelConsumer);

        Console.WriteLine("Admin consumer: listening on " +
            "auth.user.status + auth.user.deleted + auth.subscription.cancel");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Admin consumer fatal error: {ex.Message}");
    }
});

// ======================
// Controllers
// ======================
app.MapControllers();

app.Run();