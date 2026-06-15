package com.analytics.backend.controller;

import com.analytics.backend.entity.Alert;
import com.analytics.backend.service.AlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "*")
public class AlertController {

    @Autowired
    private AlertService alertService;

    // GET all alerts
    @GetMapping
    public List<Alert> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    // GET active alerts only
    @GetMapping("/active")
    public List<Alert> getActiveAlerts() {
        return alertService.getActiveAlerts();
    }

    // GET alerts by metric name
    @GetMapping("/metric/{metricName}")
    public List<Alert> getByMetric(@PathVariable String metricName) {
        return alertService.getAlertsByMetric(metricName);
    }

    // POST create alert
    @PostMapping
    public ResponseEntity<Alert> createAlert(@RequestBody Alert alert) {
        return ResponseEntity.ok(alertService.createAlert(alert));
    }

    // PATCH toggle alert active/inactive
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<?> toggleAlert(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(alertService.toggleAlert(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE alert
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable Integer id) {
        alertService.deleteAlert(id);
        return ResponseEntity.noContent().build();
    }
}