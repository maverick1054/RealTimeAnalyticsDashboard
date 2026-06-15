package com.analytics.backend.service;

import com.analytics.backend.entity.MetricsSummary;
import com.analytics.backend.repository.MetricsSummaryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MetricsService {

    @Autowired
    private MetricsSummaryRepository metricsRepository;

    public List<MetricsSummary> getAllMetrics() {
        return metricsRepository.findAll();
    }

    public List<MetricsSummary> getMetricsByName(String metricName) {
        return metricsRepository.findByMetricName(metricName);
    }

    public List<MetricsSummary> getMetricsByHost(String host) {
        return metricsRepository.findBySourceHost(host);
    }

    public List<MetricsSummary> getMetricsByDateRange(
            LocalDateTime start, LocalDateTime end) {
        return metricsRepository.findByRecordedAtBetween(start, end);
    }

    public MetricsSummary addMetric(MetricsSummary metric) {
        return metricsRepository.save(metric);
    }

    public void deleteMetric(Integer id) {
        metricsRepository.deleteById(id);
    }
}