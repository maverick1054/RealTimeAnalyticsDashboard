package com.analytics.backend.repository;

import com.analytics.backend.entity.MetricsSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MetricsSummaryRepository extends JpaRepository<MetricsSummary, Integer> {
    List<MetricsSummary> findByMetricName(String metricName);
    List<MetricsSummary> findBySourceHost(String sourceHost);
    List<MetricsSummary> findByRecordedAtBetween(LocalDateTime start, LocalDateTime end);
}