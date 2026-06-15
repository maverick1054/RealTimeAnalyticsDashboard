package com.analytics.backend.controller;

import com.analytics.backend.entity.MetricsSummary;
import com.analytics.backend.service.MetricsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/metrics")
@CrossOrigin(origins = "*")
public class MetricsController {

    @Autowired
    private MetricsService metricsService;

    // GET all metrics
    @GetMapping
    public List<MetricsSummary> getAllMetrics() {
        return metricsService.getAllMetrics();
    }

    // GET by metric name
    @GetMapping("/name/{metricName}")
    public List<MetricsSummary> getByName(@PathVariable String metricName) {
        return metricsService.getMetricsByName(metricName);
    }

    // GET by host
    @GetMapping("/host/{host}")
    public List<MetricsSummary> getByHost(@PathVariable String host) {
        return metricsService.getMetricsByHost(host);
    }

    // GET by date range
    @GetMapping("/range")
    public List<MetricsSummary> getByDateRange(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return metricsService.getMetricsByDateRange(start, end);
    }

    // POST add metric
    @PostMapping
    public ResponseEntity<MetricsSummary> addMetric(
            @RequestBody MetricsSummary metric) {
        return ResponseEntity.ok(metricsService.addMetric(metric));
    }

    // DELETE metric
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMetric(@PathVariable Integer id) {
        metricsService.deleteMetric(id);
        return ResponseEntity.noContent().build();
    }
}