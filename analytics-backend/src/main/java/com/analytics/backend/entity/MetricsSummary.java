package com.analytics.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "metrics_summary")
public class MetricsSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "summary_id")
    private Integer summaryId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "metric_name", nullable = false, length = 100)
    private String metricName;

    @Column(name = "metric_value", nullable = false)
    private BigDecimal metricValue;

    @Column(length = 30)
    private String unit;

    @Column(name = "source_host", length = 150)
    private String sourceHost;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt = LocalDateTime.now();

    // Getters
    public Integer getSummaryId() { return summaryId; }
    public User getUser() { return user; }
    public String getMetricName() { return metricName; }
    public BigDecimal getMetricValue() { return metricValue; }
    public String getUnit() { return unit; }
    public String getSourceHost() { return sourceHost; }
    public LocalDateTime getRecordedAt() { return recordedAt; }

    // Setters
    public void setSummaryId(Integer summaryId) { this.summaryId = summaryId; }
    public void setUser(User user) { this.user = user; }
    public void setMetricName(String metricName) { this.metricName = metricName; }
    public void setMetricValue(BigDecimal metricValue) { this.metricValue = metricValue; }
    public void setUnit(String unit) { this.unit = unit; }
    public void setSourceHost(String sourceHost) { this.sourceHost = sourceHost; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }
}