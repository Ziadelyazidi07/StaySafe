using Microsoft.EntityFrameworkCore;
using SubscriptionService.Data;
using SubscriptionService.Services;
using Stripe;

var builder = WebApplication.CreateBuilder(args);

// 1. Récupération de la chaîne de connexion PostgreSQL depuis appsettings.json
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// 2. Injection du DbContext avec le driver Npgsql (PostgreSQL)
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

// 3. CONFIGURATION DU CORS (À placer avant le Build !)
// Permet à ton futur projet Angular (localhost:4200) de communiquer avec l'API
builder.Services.AddCors(options =>
{
    options.AddPolicy("StaySafeCorsPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:4200") 
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // Crucial pour le fonctionnement des requêtes typées d'Angular
    });
});

// Ajouter les services pour les contrôleurs API et Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Injection du service RabbitMQ en Singleton
builder.Services.AddSingleton<RabbitMqService>();

// --- AJOUT DE LA CONFIGURATION STRIPE (Avant le Build !) ---
StripeConfiguration.ApiKey = builder.Configuration["Stripe:SecretKey"];

// --- LE BUILD QUI VERROUILLE LA CONFIGURATION ---
var app = builder.Build();

// Configuration du pipeline HTTP (Swagger actif en dev)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Subscription API v1");
        c.RoutePrefix = "swagger"; // Accès sur http://localhost:XXXX/swagger
    });
}

// 4. APPLICATION DE LA POLITIQUE CORS (Impérativement avant l'Authorization et les Maps !)
app.UseCors("StaySafeCorsPolicy");

app.UseAuthorization();

// Initialisation automatique des routes des contrôleurs (Abonnements et Paiements)
app.MapControllers();

// Initialisation automatique du catalogue d'abonnements au démarrage
SubscriptionService.Data.DbInitializer.SeedData(app);

app.Run();