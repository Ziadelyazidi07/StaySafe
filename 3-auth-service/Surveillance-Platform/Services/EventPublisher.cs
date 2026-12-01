using System.Text;
using System.Text.Json;
using RabbitMQ.Client;
using Surveillance_Platform.Services.Interfaces;

namespace Surveillance_Platform.Services;

public class EventPublisher : IEventPublisher, IDisposable
{
    private IConnection? _connection;
    private IChannel? _channel;
    private readonly string _exchange;
    private readonly ILogger<EventPublisher> _logger;
    private readonly IConfiguration _config;

    public EventPublisher(IConfiguration config, ILogger<EventPublisher> logger)
    {
        _logger   = logger;
        _config   = config;
        _exchange = config["RabbitMQ:Exchange"] ?? "securevision";

        // Initialize async in background — don't block constructor
        Task.Run(() => InitializeAsync());
    }

    private async Task InitializeAsync()
    {
        try
        {
            var factory = new ConnectionFactory
            {
                HostName = _config["RabbitMQ:Host"] ?? "localhost",
                Port     = int.Parse(_config["RabbitMQ:Port"] ?? "5672"),
                UserName = _config["RabbitMQ:Username"] ?? "guest",
                Password = _config["RabbitMQ:Password"] ?? "guest",
            };

            _connection = await factory.CreateConnectionAsync();
            _channel    = await _connection.CreateChannelAsync();

            await _channel.ExchangeDeclareAsync(
                exchange:    _exchange,
                type:        ExchangeType.Topic,
                durable:     true,
                autoDelete:  false);

            _logger.LogInformation("RabbitMQ connected successfully.");
        }
        catch (Exception ex)
        {
            _logger.LogWarning("RabbitMQ unavailable: {Message}. Events will be skipped.", ex.Message);
        }
    }

    public async Task PublishAsync(string routingKey, object message)
    {
        for (int i = 0; i < 10; i++)
        {
            if (_channel != null) break;
            await Task.Delay(1000);
        }
        Publish(routingKey, message);
    }

    public void Publish(string routingKey, object message)
    {
        if (_channel == null)
        {
            _logger.LogWarning("RabbitMQ not connected. Skipping event: {Key}", routingKey);
            return;
        }

        try
        {
            var json = JsonSerializer.Serialize(message, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            var body = Encoding.UTF8.GetBytes(json);

            var props = new BasicProperties
            {
                ContentType  = "application/json",
                DeliveryMode = DeliveryModes.Persistent
            };

            // Fire and forget
            _ = _channel.BasicPublishAsync(
                exchange:        _exchange,
                routingKey:      routingKey,
                mandatory:       false,
                basicProperties: props,
                body:            body
            ).AsTask();

            _logger.LogInformation("Event published: {Key}", routingKey);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to publish event: {Key}", routingKey);
        }
    }

    public void Dispose()
    {
        _channel?.CloseAsync().Wait();
        _connection?.CloseAsync().Wait();
    }
}