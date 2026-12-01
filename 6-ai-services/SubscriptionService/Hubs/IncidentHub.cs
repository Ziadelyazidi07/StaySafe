using Microsoft.AspNetCore.SignalR;
using System;
using System.Threading.Tasks;

namespace SubscriptionService.Hubs
{
    public class IncidentHub : Hub
    {
        /// <summary>
        /// Gère la connexion d'un client au Hub.
        /// Idéalement, l'email proviendra des Claims JWT après authentification.
        /// Pour le moment, on permet au client de s'enregistrer dans son groupe via une méthode.
        /// </summary>
        public async Task JoinUserGroup(string userEmail)
        {
            if (string.IsNullOrWhiteSpace(userEmail))
            {
                throw new HubException("L'adresse email fournie est invalide.");
            }

            // Associe le ConnectionId unique du client au groupe basé sur son email
            await Groups.AddToGroupAsync(Context.ConnectionId, userEmail);
            
            Console.WriteLine($"⚡ [SIGNALR HUB] Le client {Context.ConnectionId} a rejoint le groupe : {userEmail}");
            
            // Notification de confirmation envoyée uniquement au client qui vient de se connecter
            await Clients.Caller.SendAsync("SubscriptionConfirmed", new { 
                message = $"Vous êtes maintenant connecté aux alertes en temps réel pour : {userEmail}" 
            });
        }

        /// <summary>
        /// Gère la déconnexion propre du client.
        /// SignalR retire automatiquement le ConnectionId des groupes, mais nous loggons l'événement.
        /// </summary>
        public override Task OnDisconnectedAsync(Exception? exception)
        {
            Console.WriteLine($"🔌 [SIGNALR HUB] Connexion fermée pour le client : {Context.ConnectionId}");
            return base.OnDisconnectedAsync(exception);
        }
    }
}