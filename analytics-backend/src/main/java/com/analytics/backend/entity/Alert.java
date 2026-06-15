package com.analytics.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "alert_id")
    private Integer alertId;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "metric_name", nullable = false, length = 100)
    private String metricName;

    @Column(name = "threshold_value", nullable = false)
    private BigDecimal thresholdValue;

    @Column(nullable = false, length = 10)
    private String condition;

    @Column(name = "alert_message")
    private String alertMessage;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    // Getters
    public Integer getAlertId() { return alertId; }
    public User getUser() { return user; }
    public String getMetricName() { return metricName; }
    public BigDecimal getThresholdValue() { return thresholdValue; }
    public String getCondition() { return condition; }
    public String getAlertMessage() { return alertMessage; }
    public Boolean getIsActive() { return isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setAlertId(Integer alertId) { this.alertId = alertId; }
    public void setUser(User user) { this.user = user; }
    public void setMetricName(String metricName) { this.metricName = metricName; }
    public void setThresholdValue(BigDecimal thresholdValue) { this.thresholdValue = thresholdValue; }
    public void setCondition(String condition) { this.condition = condition; }
    public void setAlertMessage(String alertMessage) { this.alertMessage = alertMessage; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}