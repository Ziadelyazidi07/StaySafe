import pika
import sys
import os
import json
import cv2
import time      # Pour la gestion du cooldown temporel
from datetime import datetime
from ultralytics import YOLO

print("🐍 [IA ENGINE] Initialisation du système d'alertes StaySafe (Broker Pure Mode)...")

# --- CONFIGURATION DES QUEUES RABBITMQ ---
CONSUME_QUEUE = 'subscription_events'
PUBLISH_QUEUE = 'incident_events'

def publish_incident_event(user_email, incident_type, status):
    """
    Chemin Idéal : Publie l'anomalie détectée directement dans le Message Broker (RabbitMQ).
    Conforme au rôle d'AI Analyzer Service (Stateless & Event-Driven).
    """
    try:
        # Structure de l'événement propre et standardisée
        event_payload = {
            "userEmail": user_email,
            "type": incident_type,
            "status": status,
            "timestamp": datetime.now().isoformat()
        }
        
        # Déclaration de la file de sortie au cas où elle n'existe pas encore
        channel.queue_declare(queue=PUBLISH_QUEUE, durable=True)
        
        # Publication de l'incident
        channel.basic_publish(
            exchange='',
            routing_key=PUBLISH_QUEUE,
            body=json.dumps(event_payload),
            properties=pika.BasicProperties(
                delivery_mode=2,  # Rendre le message persistant face aux pannes du Broker
                content_type='application/json'
            )
        )
        print(f"📡 [RABBITMQ] Événement d'anomalie publié avec succès dans '{PUBLISH_QUEUE}' pour {user_email} !")

    except Exception as error:
        print(f"❌ [ERROR SYSTEM] Échec de la publication de l'incident dans RabbitMQ : {error}")


def start_video_surveillance(model_name, tier_name, user_email):
    """
    Démarre la capture vidéo et applique les règles de sécurité selon le Tier.
    """
    print(f"🎬 [CAMERA] Surveillance activée pour {user_email} ({tier_name})")
    
    model = YOLO(model_name)
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("❌ [CAMERA] Impossible d'ouvrir la webcam.")
        return

    print("🟢 [CAMERA] Flux actif ! Appuyez sur 'q' pour quitter.")
    class_names = model.names

    # --- CONFIGURATION DU COOLDOWN TEMPOREL ---
    last_alert_time = 0  # Timestamp de la dernière alerte envoyée
    ALERT_INTERVAL = 10  # Temps d'attente minimum en secondes avant de renvoyer un événement sur RabbitMQ

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Inférence YOLOv8
        results = model(frame, stream=True, verbose=False)
        
        detected_persons = 0
        suspicious_objects = []

        for r in results:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                class_name = class_names[cls_id]

                if conf > 0.5:
                    if class_name == "person":
                        detected_persons += 1
                    elif class_name in ["cell phone", "backpack", "suitcase", "knife"]:
                        suspicious_objects.append(class_name)

            annotated_frame = r.plot()

        # --- LOGIQUE TEMPORELLE DES ALERTES ---
        alert_status = "RAS"
        alert_color = (0, 255, 0)
        current_time = time.time()  # Récupère le timestamp actuel en secondes

        if tier_name == "Premium":
            if detected_persons > 0 and len(suspicious_objects) > 0:
                incident_label = f"Intrusion suspecte ({', '.join(suspicious_objects)})"
                alert_status = f"CRITICAL: {incident_label}"
                alert_color = (0, 0, 255) # Rouge
                
                # Validation du cooldown de 10 secondes
                if current_time - last_alert_time >= ALERT_INTERVAL:
                    print(f"🚨 [ALERT PREMIUM] {alert_status} chez {user_email} !")
                    # Remplacement de l'appel HTTP par la publication asynchrone AMQP
                    publish_incident_event(user_email, incident_label, "Critical")
                    last_alert_time = current_time  # Réinitialise le chronomètre
                else:
                    remaining = int(ALERT_INTERVAL - (current_time - last_alert_time))
                    alert_status += f" (Cooldown: {remaining}s)"
                    
            elif detected_persons > 0:
                alert_status = "WARNING: Presence humaine detectee"
                alert_color = (0, 165, 255) # Orange
        else:
            if detected_persons > 0:
                alert_status = "LOG: Mouvement detecte (Free)"
                alert_color = (255, 255, 255) # Blanc

        # --- AFFICHAGE INTERFACE ---
        cv2.rectangle(annotated_frame, (0, 0), (700, 50), (0, 0, 0), -1)
        cv2.putText(annotated_frame, f"User: {user_email} | Plan: {tier_name}", (10, 20), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        cv2.putText(annotated_frame, f"STATUS: {alert_status}", (10, 42), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, alert_color, 2)

        cv2.imshow("StaySafe Live AI Surveillance", annotated_frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            print("🛑 [CAMERA] Fermeture du flux.")
            break

    cap.release()
    cv2.destroyAllWindows()

# --- BLOC DE CONNEXION ET ÉCOUTE RABBITMQ ---
try:
    credentials = pika.PlainCredentials('guest', 'guest')
    parameters = pika.ConnectionParameters(host='localhost', port=5673, credentials=credentials)
    connection = pika.BlockingConnection(parameters)
    channel = connection.channel()

    # Déclaration de la file d'entrée pour recevoir les updates de souscription
    channel.queue_declare(queue=CONSUME_QUEUE, durable=True)

    print('🚀 [IA ENGINE] Prêt à analyser. En attente d\'événements de souscription...')

    def callback(ch, method, properties, body):
        try:
            payload = json.loads(body.decode('utf-8'))
            
            user_email = payload.get('userEmail') or payload.get('UserEmail')
            new_tier = payload.get('newTier') or payload.get('NewTier') or payload.get('tier') or payload.get('Tier')
            
            print(f"📩 [EVENT] Message de souscription reçu : Email={user_email}, Tier={new_tier}")
            
            if not user_email or not new_tier:
                print("⚠️ [WARN] Données incomplètes reçues, caméra non démarrée.")
                return

            model_file = "yolov8s.pt" if new_tier == "Premium" else "yolov8n.pt"

            cv2.destroyAllWindows()
            start_video_surveillance(model_file, new_tier, user_email)

        except Exception as ex:
            print(f"❌ Erreur lors du traitement du message RabbitMQ : {ex}")

    channel.basic_consume(queue=CONSUME_QUEUE, on_message_callback=callback, auto_ack=True)
    channel.start_consuming()

except Exception as e:
    print(f"❌ Erreur RabbitMQ : {e}")