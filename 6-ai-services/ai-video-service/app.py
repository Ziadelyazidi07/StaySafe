import cv2
import time
import os
import json
import pika
from collections import deque

# --- CONFIGURATION ---
FPS = 20                           
BUFFER_DURATION = 15               
POST_ALERT_DURATION = 15           
MAX_BUFFER_FRAMES = FPS * BUFFER_DURATION

# Configuration RabbitMQ (Port 5673 configuré sur ton Docker)
RABBITMQ_HOST = 'localhost'
RABBITMQ_PORT = 5673
QUEUE_NAME = 'incident_alerts'

OUTPUT_DIR = "./alerts_cache"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def send_to_rabbitmq(payload):
    """Envoie la notification d'incident dans la file RabbitMQ."""
    try:
        # Connexion au broker RabbitMQ avec le port personnalisé 5673
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(host=RABBITMQ_HOST, port=RABBITMQ_PORT)
        )
        channel = connection.channel()
        
        # Déclaration de la file d'attente (persistante)
        channel.queue_declare(queue=QUEUE_NAME, durable=True)
        
        # Publication du message au format JSON
        message = json.dumps(payload)
        channel.basic_publish(
            exchange='',
            routing_key=QUEUE_NAME,
            body=message,
            properties=pika.BasicProperties(
                delivery_mode=2,  # Rend le message persistant sur le disque du broker
            )
        )
        print(f"[RABBITMQ] 🚀 Message envoyé avec succès dans la file '{QUEUE_NAME}' !")
        connection.close()
    except Exception as e:
        print(f"[ERREUR RABBITMQ] Impossible d'envoyer le message : {e}")

def create_circular_buffer_video():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Erreur: Impossible d'accéder à la caméra.")
        return

    frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    frame_buffer = deque(maxlen=MAX_BUFFER_FRAMES)
    
    is_recording_incident = False
    post_alert_counter = 0
    incident_frames = []
    current_incident_id = None

    print("\n=== Analyse Vidéo avec Liaison RabbitMQ ===")
    print("-> Appuyez sur 'a' pour déclencher une ANOMALIE.")
    print("-> Appuyez sur 'q' pour quitter.")

    while True:
        ret, frame = cap.read()
        if not ret:
            print("Erreur de lecture du flux vidéo.")
            break

        cv2.imshow("Flux de Surveillance Interactif", frame)

        if not is_recording_incident:
            frame_buffer.append(frame)
        else:
            incident_frames.append(frame)
            post_alert_counter += 1
            
            if post_alert_counter >= (FPS * POST_ALERT_DURATION):
                print("[INFO] Fin des 15s post-alerte. Génération du clip...")
                
                final_frames = list(frame_buffer) + incident_frames
                timestamp = int(time.time())
                video_filename = os.path.join(OUTPUT_DIR, f"incident_{timestamp}.mp4")
                
                fourcc = cv2.VideoWriter_fourcc(*'mp4v')
                out = cv2.VideoWriter(video_filename, fourcc, FPS, (frame_width, frame_height))
                
                for f in final_frames:
                    out.write(f)
                out.release()
                
                print(f"[SUCCÈS] Clip enregistré : {video_filename}")
                
                # --- NOUVEAUTÉ : Envoi de l'événement à RabbitMQ ---
                payload = {
                    "incident_id": current_incident_id,
                    "timestamp": timestamp,
                    "video_path": os.path.abspath(video_filename),
                    "status": "detected"
                }
                send_to_rabbitmq(payload)
                # ---------------------------------------------------
                
                is_recording_incident = False
                incident_frames = []
                post_alert_counter = 0
                frame_buffer.clear()

        key = cv2.waitKey(1) & 0xFF
        if key == ord('a') and not is_recording_incident:
            current_incident_id = f"INC-{int(time.time())}"
            print(f"\n🚨 [ALERTE] Anomalie {current_incident_id} détectée ! Capture en cours...")
            is_recording_incident = True
            post_alert_counter = 0
            incident_frames = []

        elif key == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    create_circular_buffer_video()