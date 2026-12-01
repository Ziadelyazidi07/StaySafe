package com.securevision.admin.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE       = "securevision";
    public static final String QUEUE_USER     = "admin.user.events";
    public static final String QUEUE_PAYMENT  = "admin.payment.events";
    public static final String QUEUE_SUB      = "admin.subscription.events";

    @Bean
    public TopicExchange exchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    // ── User queue ─────────────────────────────────────────────
    @Bean
    public Queue userQueue() {
        return QueueBuilder.durable(QUEUE_USER).build();
    }

    @Bean
    public Binding userBinding() {
        return BindingBuilder.bind(userQueue())
                .to(exchange())
                .with("user.#");
    }

    // ── Payment queue ───────────────────────────────────────────
    @Bean
    public Queue paymentQueue() {
        return QueueBuilder.durable(QUEUE_PAYMENT).build();
    }

    @Bean
    public Binding paymentBinding() {
        return BindingBuilder.bind(paymentQueue())
                .to(exchange())
                .with("payment.#");
    }

    // ── Subscription queue ──────────────────────────────────────
    @Bean
    public Queue subscriptionQueue() {
        return QueueBuilder.durable(QUEUE_SUB).build();
    }

    @Bean
    public Binding subscriptionBinding() {
        return BindingBuilder.bind(subscriptionQueue())
                .to(exchange())
                .with("subscription.#");
    }

    // ── JSON converter ──────────────────────────────────────────
    @Bean
    public Jackson2JsonMessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory factory) {
        RabbitTemplate template = new RabbitTemplate(factory);
        template.setMessageConverter(messageConverter());
        return template;
    }
}
