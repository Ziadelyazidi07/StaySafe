package com.staysafe.alertservice.repositories;

import com.staysafe.alertservice.models.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    // JpaRepository nous fournit automatiquement toutes les méthodes CRUD (save, findById, etc.)
}