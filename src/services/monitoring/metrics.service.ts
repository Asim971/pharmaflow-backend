// import { Pool } from 'pg';

export interface Metric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  tags?: Record<string, string>;
}

export interface PerformanceMetric extends Metric {
  operation: string;
  duration: number;
  success: boolean;
}

export interface BusinessMetric extends Metric {
  category: 'user' | 'transaction' | 'compliance' | 'system';
  event: string;
}

export class MetricsCollectionService {
  private metrics: Metric[] = [];
  private performanceMetrics: PerformanceMetric[] = [];
  private businessMetrics: BusinessMetric[] = [];

  // Database connection for future use
  constructor() {}

  /**
   * Record a performance metric
   */
  recordPerformance(
    operation: string,
    duration: number,
    success: boolean = true,
    tags?: Record<string, string>
  ): void {
    const metric: PerformanceMetric = {
      name: `performance.${operation}`,
      value: duration,
      unit: 'milliseconds',
      timestamp: new Date(),
      operation,
      duration,
      success,
      ...(tags && { tags })
    };

    this.performanceMetrics.push(metric);
    this.metrics.push(metric);

    // Keep only recent metrics in memory (last 1000)
    if (this.performanceMetrics.length > 1000) {
      this.performanceMetrics = this.performanceMetrics.slice(-1000);
    }

    // Log performance metrics
    console.log(`📊 Performance: ${operation} - ${duration}ms (${success ? 'success' : 'failure'})`);
  }

  /**
   * Record a business metric
   */
  recordBusiness(
    category: 'user' | 'transaction' | 'compliance' | 'system',
    event: string,
    value: number = 1,
    unit: string = 'count',
    tags?: Record<string, string>
  ): void {
    const metric: BusinessMetric = {
      name: `business.${category}.${event}`,
      value,
      unit,
      timestamp: new Date(),
      category,
      event,
      ...(tags && { tags })
    };

    this.businessMetrics.push(metric);
    this.metrics.push(metric);

    // Keep only recent metrics in memory (last 1000)
    if (this.businessMetrics.length > 1000) {
      this.businessMetrics = this.businessMetrics.slice(-1000);
    }

    // Log business metrics
    console.log(`📈 Business: ${category}.${event} - ${value} ${unit}`);
  }

  /**
   * Record a custom metric
   */
  recordCustom(
    name: string,
    value: number,
    unit: string,
    tags?: Record<string, string>
  ): void {
    const metric: Metric = {
      name,
      value,
      unit,
      timestamp: new Date(),
      ...(tags && { tags })
    };

    this.metrics.push(metric);

    // Keep only recent metrics in memory (last 1000)
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    console.log(`📋 Custom: ${name} - ${value} ${unit}`);
  }

  /**
   * Get performance statistics for a specific operation
   */
  getPerformanceStats(operation: string, timeWindow?: number): {
    operation: string;
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    successRate: number;
    averageResponseTime: number;
    minResponseTime: number;
    maxResponseTime: number;
    p95ResponseTime: number;
  } {
    const windowStart = timeWindow ? new Date(Date.now() - timeWindow) : new Date(0);
    
    const operationMetrics = this.performanceMetrics.filter(
      m => m.operation === operation && m.timestamp >= windowStart
    );

    if (operationMetrics.length === 0) {
      return {
        operation,
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        successRate: 0,
        averageResponseTime: 0,
        minResponseTime: 0,
        maxResponseTime: 0,
        p95ResponseTime: 0
      };
    }

    const successful = operationMetrics.filter(m => m.success);
    const failed = operationMetrics.filter(m => !m.success);
    const durations = operationMetrics.map(m => m.duration).sort((a, b) => a - b);

    const p95Index = Math.floor(durations.length * 0.95);

    return {
      operation,
      totalRequests: operationMetrics.length,
      successfulRequests: successful.length,
      failedRequests: failed.length,
      successRate: (successful.length / operationMetrics.length) * 100,
      averageResponseTime: durations.reduce((a, b) => a + b, 0) / durations.length,
      minResponseTime: Math.min(...durations),
      maxResponseTime: Math.max(...durations),
      p95ResponseTime: durations[p95Index] || 0
    };
  }

  /**
   * Get business metrics summary
   */
  getBusinessSummary(timeWindow?: number): Record<string, any> {
    const windowStart = timeWindow ? new Date(Date.now() - timeWindow) : new Date(0);
    
    const recentMetrics = this.businessMetrics.filter(
      m => m.timestamp >= windowStart
    );

    const summary: Record<string, any> = {};

    // Group by category and event
    recentMetrics.forEach(metric => {
      const key = `${metric.category}.${metric.event}`;
      if (!summary[key]) {
        summary[key] = {
          category: metric.category,
          event: metric.event,
          count: 0,
          totalValue: 0,
          unit: metric.unit
        };
      }
      summary[key].count += 1;
      summary[key].totalValue += metric.value;
    });

    return summary;
  }

  /**
   * Generate metrics report
   */
  generateMetricsReport(timeWindow: number = 3600000): string { // Default 1 hour
    const windowStart = new Date(Date.now() - timeWindow);
    
    const recentMetrics = this.metrics.filter(m => m.timestamp >= windowStart);
    const performanceStats = this.getUniqueOperations()
      .map(op => this.getPerformanceStats(op, timeWindow));
    const businessSummary = this.getBusinessSummary(timeWindow);

    const report = {
      timestamp: new Date().toISOString(),
      time_window_hours: timeWindow / (1000 * 60 * 60),
      total_metrics: recentMetrics.length,
      performance_stats: performanceStats,
      business_summary: businessSummary,
      system_health: {
        total_operations: performanceStats.reduce((sum, stat) => sum + stat.totalRequests, 0),
        overall_success_rate: this.calculateOverallSuccessRate(performanceStats),
        average_response_time: this.calculateAverageResponseTime(performanceStats)
      }
    };

    return JSON.stringify(report, null, 2);
  }

  /**
   * Get unique operations from performance metrics
   */
  private getUniqueOperations(): string[] {
    const operations = new Set(this.performanceMetrics.map(m => m.operation));
    return Array.from(operations);
  }

  /**
   * Calculate overall success rate across all operations
   */
  private calculateOverallSuccessRate(stats: any[]): number {
    const totalRequests = stats.reduce((sum, stat) => sum + stat.totalRequests, 0);
    const successfulRequests = stats.reduce((sum, stat) => sum + stat.successfulRequests, 0);
    
    return totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 100;
  }

  /**
   * Calculate average response time across all operations
   */
  private calculateAverageResponseTime(stats: any[]): number {
    const validStats = stats.filter(stat => stat.totalRequests > 0);
    
    if (validStats.length === 0) return 0;
    
    const totalTime = validStats.reduce((sum, stat) => sum + (stat.averageResponseTime * stat.totalRequests), 0);
    const totalRequests = validStats.reduce((sum, stat) => sum + stat.totalRequests, 0);
    
    return totalRequests > 0 ? totalTime / totalRequests : 0;
  }

  /**
   * Clear old metrics (for memory management)
   */
  clearOldMetrics(maxAge: number = 86400000): void { // Default 24 hours
    const cutoffTime = new Date(Date.now() - maxAge);
    
    this.metrics = this.metrics.filter(m => m.timestamp >= cutoffTime);
    this.performanceMetrics = this.performanceMetrics.filter(m => m.timestamp >= cutoffTime);
    this.businessMetrics = this.businessMetrics.filter(m => m.timestamp >= cutoffTime);
    
    console.log(`🧹 Cleared metrics older than ${maxAge / (1000 * 60 * 60)} hours`);
  }

  /**
   * Export metrics for external monitoring systems
   */
  exportMetrics(format: 'json' | 'prometheus' = 'json'): string {
    switch (format) {
      case 'prometheus':
        return this.exportPrometheusFormat();
      case 'json':
      default:
        return JSON.stringify({
          metrics: this.metrics,
          performance_metrics: this.performanceMetrics,
          business_metrics: this.businessMetrics,
          exported_at: new Date().toISOString()
        }, null, 2);
    }
  }

  /**
   * Export metrics in Prometheus format
   */
  private exportPrometheusFormat(): string {
    const lines: string[] = [];
    
    // Performance metrics
    const operations = this.getUniqueOperations();
    operations.forEach(operation => {
      const stats = this.getPerformanceStats(operation);
      
      lines.push(`# HELP pharmaflow_operation_duration_seconds Operation duration in seconds`);
      lines.push(`# TYPE pharmaflow_operation_duration_seconds histogram`);
      lines.push(`pharmaflow_operation_duration_seconds{operation="${operation}"} ${stats.averageResponseTime / 1000}`);
      
      lines.push(`# HELP pharmaflow_operation_total Total number of operations`);
      lines.push(`# TYPE pharmaflow_operation_total counter`);
      lines.push(`pharmaflow_operation_total{operation="${operation}"} ${stats.totalRequests}`);
      
      lines.push(`# HELP pharmaflow_operation_success_rate Success rate of operations`);
      lines.push(`# TYPE pharmaflow_operation_success_rate gauge`);
      lines.push(`pharmaflow_operation_success_rate{operation="${operation}"} ${stats.successRate / 100}`);
    });

    // Business metrics
    const businessSummary = this.getBusinessSummary();
    Object.entries(businessSummary).forEach(([key, data]: [string, any]) => {
      lines.push(`# HELP pharmaflow_business_${key.replace(/[^a-zA-Z0-9_]/g, '_')} Business metric`);
      lines.push(`# TYPE pharmaflow_business_${key.replace(/[^a-zA-Z0-9_]/g, '_')} counter`);
      lines.push(`pharmaflow_business_${key.replace(/[^a-zA-Z0-9_]/g, '_')}{category="${data.category}",event="${data.event}"} ${data.totalValue}`);
    });

    return lines.join('\n');
  }

  /**
   * Start automatic metrics cleanup
   */
  startMetricsCleanup(intervalMs: number = 3600000, maxAge: number = 86400000): NodeJS.Timeout {
    return setInterval(() => {
      this.clearOldMetrics(maxAge);
    }, intervalMs);
  }
}