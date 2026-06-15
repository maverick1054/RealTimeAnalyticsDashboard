package com.analytics.backend.service;

import com.analytics.backend.entity.Alert;
import com.analytics.backend.repository.AlertRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AlertService {

    @Autowired
    private AlertRepository alertRepository;

    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }

    public List<Alert> getActiveAlerts() {
        return alertRepository.findByIsActive(true);
    }

    public List<Alert> getAlertsByMetric(String metricName) {
        return alertRepository.findByMetricName(metricName);
    }

    public Alert createAlert(Alert alert) {
        return alertRepository.save(alert);
    }

    public Alert toggleAlert(Integer id) {
        return alertRepository.findById(id).map(alert -> {
            alert.setIsActive(!alert.getIsActive());
            return alertRepository.save(alert);
        }).orElseThrow(() -> new RuntimeException("Alert not found!"));
    }

    public void deleteAlert(Integer id) {
        alertRepository.deleteById(id);
    }
}