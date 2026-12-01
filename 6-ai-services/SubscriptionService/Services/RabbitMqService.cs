using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using RabbitMQ.Client;
using System.Threading.Tasks;

namespace SubscriptionService.Services
{
    public class RabbitMqService
    {
        private readonly IConfiguration _configuration;
        private readonly string _hostname;
        private readonly int _port;

        public RabbitMqService(IConfiguration configuration)
        {
            _configuration = configuration;
            // Récupération des configurations ou valeurs par défaut
            _hostname = _configuration["RabbitMQ:Host"] ?? "localhost";
            _port = int.Parse(_configuration["RabbitMQ:Port"] ?? "5673");
        }

        public async Task PublishSubscriptionUpdatedAsync(object message)
        {
            // 1. Créer la factory
            var factory = new ConnectionFactory() 
            { 
                HostName = "localhost",
                Port = 5673, 
                UserName = "guest",
                Password = "guest"
            };

            // 2. Ouvrir la connexion et le canal de manière asynchrone (API v7+)
            using var connection = await factory.CreateConnectionAsync();
            using var channel = await connection.CreateChannelAsync();

            // 3. Déclarer la queue où envoyer le message
            string queueName = "subscription_events";
            await channel.QueueDeclareAsync(
                queue: queueName,
                durable: true,
                exclusive: false,
                autoDelete: false,
                arguments: null
            );

            // 4. Sérialiser l'objet en JSON
            var json = JsonSerializer.Serialize(message);
            var body = Encoding.UTF8.GetBytes(json);

            // 5. Publier le message de manière asynchrone
            await channel.BasicPublishAsync(
                exchange: string.Empty,
                routingKey: queueName,
                mandatory: false,
                basicProperties: new BasicProperties(),
                body: body
            );
        }
    }
}