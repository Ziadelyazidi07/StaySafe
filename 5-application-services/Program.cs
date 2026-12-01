using System.Text;
using EmployeeAuthService.Middleware;
using EmployeeAuthService.Services;
using EmployeeAuthService.Services.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ── 1. CONTROLLERS ────────────────────────────────────────────────
builder.Services.AddControllers();

// ── 2. SWAGGER / OPENAPI ──────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title   = "Employee Auth Service (MS5)",
        Version = "v1",
        Description = "Microservice d'authentification des employés. " +
                      "Délègue la vérification des credentials à MS3 via l'API Gateway."
    });

    // Ajouter support JWT dans Swagger UI
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "Bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Entrer : Bearer {votre_token}"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// ── 3. JWT AUTHENTICATION ─────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key manquant dans appsettings.json");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer           = false,
            ValidateAudience         = false,
            ValidateLifetime         = true,
            ClockSkew                = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// ── 4. HTTP CLIENT → API GATEWAY ──────────────────────────────────
// Principe SOLID : Dependency Inversion — on injecte IApiGatewayClient, pas le concret
var gatewayBaseUrl = builder.Configuration["ApiGateway:BaseUrl"]
    ?? throw new InvalidOperationException("ApiGateway:BaseUrl manquant dans appsettings.json");

builder.Services.AddHttpClient<IApiGatewayClient, ApiGatewayClient>(client =>
{
    client.BaseAddress = new Uri(gatewayBaseUrl);
    client.Timeout     = TimeSpan.FromSeconds(30);
    client.DefaultRequestHeaders.Add("Accept", "application/json");
});

// ── 5. SERVICES (DI) ──────────────────────────────────────────────
// Principe SOLID : Dependency Inversion — interfaces enregistrées, pas les classes concrètes
builder.Services.AddScoped<IAuthService, AuthService>();

// ── 6. CORS ───────────────────────────────────────────────────────
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontends", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ── BUILD ──────────────────────────────────────────────────────────
var app = builder.Build();

// ── PIPELINE ──────────────────────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Employee Auth Service v1");
        c.RoutePrefix = string.Empty; // Swagger à la racine
    });
}

app.UseCors("AllowFrontends");



app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
