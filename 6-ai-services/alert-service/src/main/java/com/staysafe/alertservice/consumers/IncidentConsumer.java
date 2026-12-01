package com.staysafe.alertservice.consumers;

import com.staysafe.alertservice.models.Alert;
import com.staysafe.alertservice.repositories.AlertRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import com.staysafe.alertservice.controller.AlertSseController;

import java.util.Map;

@Component
public class IncidentConsumer {

    @Autowired
    private AlertRepository alertRepository;

    // Injection du contrôleur pour le temps réel
    @Autowired
    private AlertSseController sseController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // On écoute la file configurée dans ton architecture StaySafe
    @RabbitListener(queues = "incident_events")
    public void consumeIncidentMessage(String messageJson) {
        try {
            System.out.println("📩 [RABBITMQ] Nouveau message brut reçu de l'IA Python : " + messageJson);

            // 1. Désérialisation du JSON reçu en Map de données
            @SuppressWarnings("unchecked")
            Map<String, Object> data = objectMapper.readValue(messageJson, Map.class);

            // 2. Extraction des valeurs envoyées par le script Python
            String cameraName = (String) data.getOrDefault("camera_id", "Caméra Inconnue");
            String anomalyType = (String) data.getOrDefault("type", "Indéterminé");
            double confidence = (double) data.getOrDefault("confidence", 0.0);
            String snapshot = (String) data.getOrDefault("snapshot", ""); // Image en base64 ou URL

            // 3. Création et hydratation de l'entité Alert
            Alert alert = new Alert();
            alert.setCameraName(cameraName);
            alert.setAnomalyType(anomalyType);
            alert.setConfidenceScore(confidence);
            alert.setSnapshotUrl(snapshot);
            alert.setStatus("PENDING"); // Statut initial de l'alerte

            // 4. Persistance dans PostgreSQL (alerts_db)
            Alert savedAlert = alertRepository.save(alert);
            System.out.println("💾 [DATABASE] Alerte enregistrée avec succès sous l'ID : " + savedAlert.getId());

            // 5. ENVOI EN TEMPS RÉEL VERS ANGULAR 🚀
            sseController.broadcastAlert(savedAlert);

        } catch (Exception e) {
            System.err.println("❌ [ERROR] Échec du traitement du message d'incident : " + e.getLocalizedMessage());
        }
    }
}