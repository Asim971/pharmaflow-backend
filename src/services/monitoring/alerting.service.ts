import { SystemHealthStatus } from './health-check.service';
import { PerformanceMetric } from './metrics.service';

export interface AlertRule {
  id: string;
  name: string;
  type: 'performance' | 'health' | 'business' | 'custom';
  condition: AlertCondition;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  cooldownMinutes?: number;
}

export interface AlertCondition {
  metric: string;
  operator: '>' | '<' | '=' | '>=' | '<=' | '!=';
  threshold: number;
  timeWindow?: number; // in milliseconds
}

export interface Alert {
  id: string;
  ruleId: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  metadata?: Record<string, any>;
}

export interface NotificationChannel {
  type: 'console' | 'email' | 'slack' | 'webhook';
  config: Record<string, any>;
  enabled: boolean;
}

export class AlertingService {
  private alerts: Alert[] = [];
  private alertRules: AlertRule[] = [];
  private notificationChannels: NotificationChannel[] = [];
  private lastAlertTimes: Map<string, Date> = new Map();

  constructor() {
    this.initializeDefaultRules();
    this.initializeDefaultChannels();
  }

  /**
   * Initialize default alert rules
   */
  private initializeDefaultRules(): void {
    this.alertRules = [
      {
        id: 'high_response_time',
        name: 'High Response Time',
        type: 'performance',
        condition: {
          metric: 'response_time',
          operator: '>',
          threshold: 1000, // 1 second
          timeWindow: 300000 // 5 minutes
        },
        severity: 'medium',
        enabled: true,
        cooldownMinutes: 5
      },
      {
        id: 'critical_response_time',
        name: 'Critical Response Time',
        type: 'performance',
        condition: {
          metric: 'response_time',
          operator: '>',
          threshold: 5000, // 5 seconds
          timeWindow: 300000 // 5 minutes
        },
        severity: 'critical',
        enabled: true,
        cooldownMinutes: 2
      },
      {
        id: 'low_success_rate',
        name: 'Low Success Rate',
        type: 'performance',
        condition: {
          metric: 'success_rate',
          operator: '<',
          threshold: 95, // 95%
          timeWindow: 600000 // 10 minutes
        },
        severity: 'high',
        enabled: true,
        cooldownMinutes: 5
      },
      {
        id: 'database_unhealthy',
        name: 'Database Unhealthy',
        type: 'health',
        condition: {
          metric: 'database_status',
          operator: '=',
          threshold: 0 // 0 = unhealthy
        },
        severity: 'critical',
        enabled: true,
        cooldownMinutes: 1
      },
      {
        id: 'high_memory_usage',
        name: 'High Memory Usage',
        type: 'health',
        condition: {
          metric: 'memory_usage_mb',
          operator: '>',
          threshold: 512 // 512 MB
        },
        severity: 'medium',
        enabled: true,
        cooldownMinutes: 10
      },
      {
        id: 'application_down',
        name: 'Application Down',
        type: 'health',
        condition: {
          metric: 'overall_health',
          operator: '=',
          threshold: 0 // 0 = unhealthy
        },
        severity: 'critical',
        enabled: true,
        cooldownMinutes: 1
      }
    ];
  }

  /**
   * Initialize default notification channels
   */
  private initializeDefaultChannels(): void {
    this.notificationChannels = [
      {
        type: 'console',
        config: {},
        enabled: true
      }
    ];
  }

  /**
   * Add a new alert rule
   */
  addAlertRule(rule: AlertRule): void {
    this.alertRules.push(rule);
    console.log(`📋 Added alert rule: ${rule.name}`);
  }

  /**
   * Add a notification channel
   */
  addNotificationChannel(channel: NotificationChannel): void {
    this.notificationChannels.push(channel);
    console.log(`📢 Added notification channel: ${channel.type}`);
  }

  /**
   * Check performance metrics against alert rules
   */
  checkPerformanceAlerts(metrics: PerformanceMetric[]): void {
    const performanceRules = this.alertRules.filter(rule => 
      rule.type === 'performance' && rule.enabled
    );

    performanceRules.forEach(rule => {
      if (this.isInCooldown(rule.id, rule.cooldownMinutes)) {
        return;
      }

      const shouldAlert = this.evaluatePerformanceRule(rule, metrics);
      
      if (shouldAlert) {
        this.triggerAlert(rule, `Performance alert: ${rule.name}`, {
          metrics: metrics.length,
          rule: rule.condition
        });
      }
    });
  }

  /**
   * Check health status against alert rules
   */
  checkHealthAlerts(healthStatus: SystemHealthStatus): void {
    const healthRules = this.alertRules.filter(rule => 
      rule.type === 'health' && rule.enabled
    );

    healthRules.forEach(rule => {
      if (this.isInCooldown(rule.id, rule.cooldownMinutes)) {
        return;
      }

      const shouldAlert = this.evaluateHealthRule(rule, healthStatus);
      
      if (shouldAlert) {
        this.triggerAlert(rule, `Health alert: ${rule.name}`, {
          overall_status: healthStatus.overall,
          services: healthStatus.services.map(s => ({ service: s.service, status: s.status }))
        });
      }
    });
  }

  /**
   * Evaluate performance rule against metrics
   */
  private evaluatePerformanceRule(rule: AlertRule, metrics: PerformanceMetric[]): boolean {
    const timeWindow = rule.condition.timeWindow || 300000; // Default 5 minutes
    const windowStart = new Date(Date.now() - timeWindow);
    
    const recentMetrics = metrics.filter(m => m.timestamp >= windowStart);
    
    if (recentMetrics.length === 0) {
      return false;
    }

    switch (rule.condition.metric) {
      case 'response_time':
        const avgResponseTime = recentMetrics.reduce((sum, m) => sum + m.duration, 0) / recentMetrics.length;
        return this.evaluateCondition(avgResponseTime, rule.condition);
        
      case 'success_rate':
        const successfulMetrics = recentMetrics.filter(m => m.success);
        const successRate = (successfulMetrics.length / recentMetrics.length) * 100;
        return this.evaluateCondition(successRate, rule.condition);
        
      default:
        return false;
    }
  }

  /**
   * Evaluate health rule against health status
   */
  private evaluateHealthRule(rule: AlertRule, healthStatus: SystemHealthStatus): boolean {
    switch (rule.condition.metric) {
      case 'database_status':
        const dbHealth = healthStatus.services.find(s => s.service === 'database');
        const dbValue = dbHealth?.status === 'healthy' ? 1 : 0;
        return this.evaluateCondition(dbValue, rule.condition);
        
      case 'memory_usage_mb':
        const memoryHealth = healthStatus.services.find(s => s.service === 'memory');
        const memoryUsage = memoryHealth?.details?.total_memory_mb || 0;
        return this.evaluateCondition(memoryUsage, rule.condition);
        
      case 'overall_health':
        const overallValue = healthStatus.overall === 'healthy' ? 1 : 0;
        return this.evaluateCondition(overallValue, rule.condition);
        
      default:
        return false;
    }
  }

  /**
   * Evaluate condition against value
   */
  private evaluateCondition(value: number, condition: AlertCondition): boolean {
    switch (condition.operator) {
      case '>':
        return value > condition.threshold;
      case '<':
        return value < condition.threshold;
      case '>=':
        return value >= condition.threshold;
      case '<=':
        return value <= condition.threshold;
      case '=':
        return value === condition.threshold;
      case '!=':
        return value !== condition.threshold;
      default:
        return false;
    }
  }

  /**
   * Check if alert rule is in cooldown period
   */
  private isInCooldown(ruleId: string, cooldownMinutes: number = 5): boolean {
    const lastAlertTime = this.lastAlertTimes.get(ruleId);
    
    if (!lastAlertTime) {
      return false;
    }
    
    const cooldownMs = cooldownMinutes * 60 * 1000;
    return Date.now() - lastAlertTime.getTime() < cooldownMs;
  }

  /**
   * Trigger an alert
   */
  private triggerAlert(rule: AlertRule, message: string, metadata?: Record<string, any>): void {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: rule.id,
      message,
      severity: rule.severity,
      timestamp: new Date(),
      resolved: false,
      ...(metadata && { metadata })
    };

    this.alerts.push(alert);
    this.lastAlertTimes.set(rule.id, new Date());

    // Send notifications
    this.sendNotifications(alert);

    console.log(`🚨 ALERT [${alert.severity.toUpperCase()}]: ${message}`);
  }

  /**
   * Send notifications for alert
   */
  private sendNotifications(alert: Alert): void {
    const enabledChannels = this.notificationChannels.filter(ch => ch.enabled);

    enabledChannels.forEach(channel => {
      switch (channel.type) {
        case 'console':
          this.sendConsoleNotification(alert);
          break;
        case 'email':
          this.sendEmailNotification(alert, channel.config);
          break;
        case 'slack':
          this.sendSlackNotification(alert, channel.config);
          break;
        case 'webhook':
          this.sendWebhookNotification(alert, channel.config);
          break;
      }
    });
  }

  /**
   * Send console notification
   */
  private sendConsoleNotification(alert: Alert): void {
    const severityIcon = {
      low: '💙',
      medium: '💛',
      high: '🧡',
      critical: '❤️'
    }[alert.severity];

    console.log(`${severityIcon} [${alert.severity.toUpperCase()}] ${alert.message}`);
    console.log(`   Alert ID: ${alert.id}`);
    console.log(`   Timestamp: ${alert.timestamp.toISOString()}`);
    
    if (alert.metadata) {
      console.log(`   Metadata:`, alert.metadata);
    }
  }

  /**
   * Send email notification (placeholder)
   */
  private sendEmailNotification(alert: Alert, _config: Record<string, any>): void {
    console.log(`📧 Would send email notification for alert: ${alert.id}`);
    // Implementation would integrate with email service
  }

  /**
   * Send Slack notification (placeholder)
   */
  private sendSlackNotification(alert: Alert, _config: Record<string, any>): void {
    console.log(`💬 Would send Slack notification for alert: ${alert.id}`);
    // Implementation would integrate with Slack API
  }

  /**
   * Send webhook notification (placeholder)
   */
  private sendWebhookNotification(alert: Alert, _config: Record<string, any>): void {
    console.log(`🔗 Would send webhook notification for alert: ${alert.id}`);
    // Implementation would send HTTP POST to webhook URL
  }

  /**
   * Resolve an alert
   */
  resolveAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    
    if (alert && !alert.resolved) {
      alert.resolved = true;
      alert.resolvedAt = new Date();
      
      console.log(`✅ Resolved alert: ${alertId}`);
      return true;
    }
    
    return false;
  }

  /**
   * Get active alerts
   */
  getActiveAlerts(): Alert[] {
    return this.alerts.filter(a => !a.resolved);
  }

  /**
   * Get all alerts within time window
   */
  getAlerts(timeWindow?: number): Alert[] {
    if (!timeWindow) {
      return this.alerts;
    }
    
    const windowStart = new Date(Date.now() - timeWindow);
    return this.alerts.filter(a => a.timestamp >= windowStart);
  }

  /**
   * Generate alerting report
   */
  generateAlertReport(timeWindow: number = 86400000): string { // Default 24 hours
    const windowStart = new Date(Date.now() - timeWindow);
    const recentAlerts = this.alerts.filter(a => a.timestamp >= windowStart);
    
    const alertsBySeverity = recentAlerts.reduce((acc, alert) => {
      acc[alert.severity] = (acc[alert.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const activeAlerts = this.getActiveAlerts();
    
    const report = {
      timestamp: new Date().toISOString(),
      time_window_hours: timeWindow / (1000 * 60 * 60),
      total_alerts: recentAlerts.length,
      active_alerts: activeAlerts.length,
      alerts_by_severity: alertsBySeverity,
      alert_rules: {
        total: this.alertRules.length,
        enabled: this.alertRules.filter(r => r.enabled).length
      },
      notification_channels: {
        total: this.notificationChannels.length,
        enabled: this.notificationChannels.filter(ch => ch.enabled).length
      },
      recent_alerts: recentAlerts.slice(-10).map(alert => ({
        id: alert.id,
        message: alert.message,
        severity: alert.severity,
        timestamp: alert.timestamp,
        resolved: alert.resolved
      }))
    };

    return JSON.stringify(report, null, 2);
  }

  /**
   * Clear old alerts (for memory management)
   */
  clearOldAlerts(maxAge: number = 2592000000): void { // Default 30 days
    const cutoffTime = new Date(Date.now() - maxAge);
    
    const initialCount = this.alerts.length;
    this.alerts = this.alerts.filter(a => a.timestamp >= cutoffTime);
    
    const removedCount = initialCount - this.alerts.length;
    if (removedCount > 0) {
      console.log(`🧹 Cleared ${removedCount} old alerts`);
    }
  }
}