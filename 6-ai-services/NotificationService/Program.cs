using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

Console.WriteLine("=== [NOTIFICATION SERVICE] En attente de messages... ===");

// 1. Configuration de la factory avec le port externe de ton Docker
var factory = new ConnectionFactory { HostName = "localhost", Port = 5673 };

// 2. Ouverture asynchrone de la connexion et du canal
using var connection = await factory.CreateConnectionAsync();
using var channel = await connection.CreateChannelAsync();

string queueName = "subscription_events";

// 3. Déclaration de la même queue (au cas où elle n'existe pas)
await channel.QueueDeclareAsync(
    queue: queueName,
    durable: true,
    exclusive: false,
    autoDelete: false,
    arguments: null
);

// 4. Création du consommateur asynchrone
var consumer = new AsyncEventingBasicConsumer(channel);

consumer.ReceivedAsync += async (model, ea) =>
{
    var body = ea.Body.ToArray();
    var message = Encoding.UTF8.GetString(body);
    
    Console.ForegroundColor = ConsoleColor.Green;
    Console.WriteLine($"\n[Nouveau Message Reçu] : {message}");
    Console.ResetColor();

    await Task.CompletedTask;
};

// 5. Lancement de l'écoute sur la queue
await channel.BasicConsumeAsync(
    queue: queueName,
    autoAck: true,
    consumer: consumer
);

// Empêche l'application console de se fermer immédiatement
Console.WriteLine("Appuyez sur [Entrée] pour quitter.");
Console.ReadLine();