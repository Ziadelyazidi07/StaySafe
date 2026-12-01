namespace Surveillance_Platform.Services.Interfaces;

public interface IEventPublisher
{
    void Publish(string routingKey, object message);
    Task PublishAsync(string routingKey, object message);
}