package com.analytics.backend.repository;

import com.analytics.backend.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Integer> {
    List<Alert> findByIsActive(Boolean isActive);
    List<Alert> findByMetricName(String metricName);
}