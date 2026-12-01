package alert_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import javax.sql.DataSource;
import java.util.Collections;

@SpringBootApplication
@ComponentScan(basePackages = {"alert_service", "com.staysafe.alertservice"})
@EnableJpaRepositories(basePackages = "com.staysafe.alertservice.repositories")
@EntityScan(basePackages = "com.staysafe.alertservice.models")
public class AlertServiceApplication {

	public static void main(String[] args) {
        SpringApplication app = new SpringApplication(AlertServiceApplication.class);
        
        java.util.Map<String, Object> props = new java.util.HashMap<>();
        props.put("server.port", "8082");
        props.put("spring.jpa.hibernate.ddl-auto", "update"); // <--- ICI : Demande à Hibernate de créer la table
        
        app.setDefaultProperties(props);
        app.run(args);
    }

    @Bean
    public DataSource dataSource() {
        // 1. Connexion flash à la base 'postgres' pour vérifier/créer 'alerts_db'
        String rootUrl = "jdbc:postgresql://localhost:5434/postgres";
        try (java.sql.Connection conn = java.sql.DriverManager.getConnection(rootUrl, "admin", System.getenv("ALERTS_DB_PASSWORD"));
             java.sql.Statement stmt = conn.createStatement()) {
            
            // Vérifie si la base existe déjà
            java.sql.ResultSet rs = stmt.executeQuery("SELECT 1 FROM pg_database WHERE datname = 'alerts_db'");
            if (!rs.next()) {
                stmt.executeUpdate("CREATE DATABASE alerts_db");
                System.out.println("🎉 [DATABASE] alerts_db créée avec succès !");
            }
        } catch (Exception e) {
            System.out.println("ℹ️ [DATABASE] Note : " + e.getMessage());
        }

        // 2. Initialisation de la DataSource officielle pour notre microservice
        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setDriverClassName("org.postgresql.Driver");
        dataSource.setUrl("jdbc:postgresql://localhost:5434/alerts_db");
        dataSource.setUsername("admin");
        dataSource.setPassword(System.getenv("ALERTS_DB_PASSWORD"));
        return dataSource;
    }
    @org.springframework.context.annotation.Bean
    public org.springframework.amqp.core.Queue incidentQueue() {
        // Crée une file durable nommée "incident_events" si elle n'existe pas
        return new org.springframework.amqp.core.Queue("incident_events", true);
    }
}