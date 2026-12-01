package com.staysafe.alertservice.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@CrossOrigin(origins = "*") 
public class AlertSseController {

    // Cette liste stocke les connexions des navigateurs web ouverts
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    // Angular va se connecter sur cette URL pour écouter les alertes en direct
    @GetMapping(value = "/api/alerts/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamAlerts() {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        this.emitters.add(emitter);

        emitter.onCompletion(() -> this.emitters.remove(emitter));
        emitter.onTimeout(() -> this.emitters.remove(emitter));
        emitter.onError((e) -> this.emitters.remove(emitter));

        return emitter;
    }

    // Cette méthode envoie l'alerte à tous les navigateurs connectés
    public void broadcastAlert(Object alert) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("new-alert").data(alert));
            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }
    }
}