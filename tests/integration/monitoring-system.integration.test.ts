import { describe, beforeAll, afterAll, it, expect, jest } from '@jest/globals';
import { Pool } from 'pg';
import { HealthCheckService } from '../../src/services/monitoring/health-check.service';
import { MetricsCollectionService } from '../../src/services/monitoring/metrics.service';
import { AlertingService } from '../../src/services/monitoring/alerting.service';

describe('Monitoring System Integration Tests', () => {
  let mockDatabase: any;
  let healthCheckService: HealthCheckService;
  let metricsService: MetricsCollectionService;
  let alertingService: AlertingService;

  beforeAll(async () => {
    // Setup mock database
    mockDatabase = {
      query: jest.fn(),
      connect: jest.fn(),
      end: jest.fn()
    };

    // Mock Pool constructor
    (Pool as jest.MockedClass<typeof Pool>).mockImplementation(() => mockDatabase);

    // Initialize services
    healthCheckService = new HealthCheckService(mockDatabase);
    metricsService = new MetricsCollectionService();
    alertingService = new AlertingService();

    console.log('🚀 Monitoring system test environment initialized');
  });

  afterAll(async () => {
    console.log('🏁 Monitoring system tests completed');
  });

  describe('Health Check Service', () => {
    it('should perform complete system health check', async () => {
      // Mock successful database response
      mockDatabase.query.mockResolvedValue({
        rows: [{ health_check: 1 }],
        rowCount: 1
      });

      const healthStatus = await healthCheckService.checkSystemHealth();

      expect(healthStatus).toBeDefined();
      expect(healthStatus.overall).toBeDefined();
      expect(healthStatus.services).toBeInstanceOf(Array);
      expect(healthStatus.services.length).toBeGreaterThan(0);
      expect(healthStatus.uptime).toBeGreaterThan(0);

      // Check that all required services are monitored
      const serviceNames = healthStatus.services.map(s => s.service);
      expect(serviceNames).toContain('database');
      expect(serviceNames).toContain('application');
      expect(serviceNames).toContain('memory');
      expect(serviceNames).toContain('disk');

      console.log('✅ Health check completed:', {
        overall: healthStatus.overall,
        services: healthStatus.services.length,
        uptime: `${Math.round(healthStatus.uptime / 1000)}s`
      });
    });

    it('should handle database connection failures', async () => {
      // Mock database failure
      mockDatabase.query.mockRejectedValue(new Error('Connection failed'));

      const healthStatus = await healthCheckService.checkSystemHealth();

      expect(healthStatus.overall).toBe('unhealthy');
      
      const dbService = healthStatus.services.find(s => s.service === 'database');
      expect(dbService?.status).toBe('unhealthy');
      expect(dbService?.details.error).toContain('Connection failed');

      console.log('✅ Database failure handling verified');
    });

    it('should check liveness probe', async () => {
      // Mock successful database response
      mockDatabase.query.mockResolvedValue({ rows: [{ 1: 1 }] });

      const isAlive = await healthCheckService.isAlive();
      expect(isAlive).toBe(true);

      console.log('✅ Liveness probe verified');
    });

    it('should check readiness probe', async () => {
      // Mock successful database response
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [{ health_check: 1 }] })
        .mockResolvedValueOnce({ rows: [], rowCount: 0 });

      const readinessResult = await healthCheckService.isReady();
      
      expect(readinessResult).toBeDefined();
      expect(readinessResult.ready).toBeDefined();
      expect(readinessResult.details).toBeDefined();

      console.log('✅ Readiness probe verified:', {
        ready: readinessResult.ready,
        services: readinessResult.details.critical_services?.length || 0
      });
    });

    it('should generate comprehensive health report', async () => {
      // Mock successful database responses
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [{ health_check: 1 }] })
        .mockResolvedValueOnce({ rows: [], rowCount: 0 });

      const report = await healthCheckService.generateHealthReport();
      
      expect(report).toBeDefined();
      expect(typeof report).toBe('string');
      
      const parsedReport = JSON.parse(report);
      expect(parsedReport.timestamp).toBeDefined();
      expect(parsedReport.overall_status).toBeDefined();
      expect(parsedReport.uptime_hours).toBeGreaterThanOrEqual(0);
      expect(parsedReport.services).toBeInstanceOf(Array);

      console.log('✅ Health report generated successfully');
    });
  });

  describe('Metrics Collection Service', () => {
    it('should record performance metrics', async () => {
      // Record some performance metrics
      metricsService.recordPerformance('user_registration', 150, true);
      metricsService.recordPerformance('user_registration', 200, true);
      metricsService.recordPerformance('user_registration', 1200, false);

      const stats = metricsService.getPerformanceStats('user_registration');

      expect(stats.operation).toBe('user_registration');
      expect(stats.totalRequests).toBe(3);
      expect(stats.successfulRequests).toBe(2);
      expect(stats.failedRequests).toBe(1);
      expect(stats.successRate).toBeCloseTo(66.67, 1);
      expect(stats.averageResponseTime).toBeCloseTo(516.67, 1);

      console.log('✅ Performance metrics recorded and analyzed:', {
        operation: stats.operation,
        requests: stats.totalRequests,
        successRate: `${stats.successRate.toFixed(1)}%`,
        avgTime: `${stats.averageResponseTime.toFixed(1)}ms`
      });
    });

    it('should record business metrics', async () => {
      // Record business metrics
      metricsService.recordBusiness('user', 'registration', 1);
      metricsService.recordBusiness('user', 'login', 1);
      metricsService.recordBusiness('transaction', 'payment', 150, 'usd');
      metricsService.recordBusiness('compliance', 'audit_check', 1);

      const summary = metricsService.getBusinessSummary();

      expect(Object.keys(summary).length).toBeGreaterThan(0);
      expect(summary['user.registration']).toBeDefined();
      expect(summary['user.registration'].totalValue).toBe(1);
      expect(summary['transaction.payment']).toBeDefined();
      expect(summary['transaction.payment'].totalValue).toBe(150);

      console.log('✅ Business metrics recorded:', {
        categories: Object.keys(summary).length,
        userEvents: Object.keys(summary).filter(k => k.startsWith('user')).length,
        transactionValue: summary['transaction.payment']?.totalValue || 0
      });
    });

    it('should generate comprehensive metrics report', async () => {
      // Record additional metrics for comprehensive report
      metricsService.recordPerformance('kyc_processing', 300, true);
      metricsService.recordPerformance('audit_logging', 50, true);
      metricsService.recordBusiness('compliance', 'document_verified', 1);

      const report = metricsService.generateMetricsReport(3600000); // 1 hour window
      
      expect(report).toBeDefined();
      expect(typeof report).toBe('string');
      
      const parsedReport = JSON.parse(report);
      expect(parsedReport.timestamp).toBeDefined();
      expect(parsedReport.total_metrics).toBeGreaterThan(0);
      expect(parsedReport.performance_stats).toBeInstanceOf(Array);
      expect(parsedReport.business_summary).toBeDefined();
      expect(parsedReport.system_health).toBeDefined();

      console.log('✅ Comprehensive metrics report generated:', {
        totalMetrics: parsedReport.total_metrics,
        performanceStats: parsedReport.performance_stats.length,
        overallSuccessRate: `${parsedReport.system_health.overall_success_rate.toFixed(1)}%`
      });
    });

    it('should export metrics in different formats', async () => {
      // Test JSON export
      const jsonExport = metricsService.exportMetrics('json');
      expect(jsonExport).toBeDefined();
      expect(typeof jsonExport).toBe('string');
      
      const jsonData = JSON.parse(jsonExport);
      expect(jsonData.metrics).toBeInstanceOf(Array);
      expect(jsonData.exported_at).toBeDefined();

      // Test Prometheus export
      const prometheusExport = metricsService.exportMetrics('prometheus');
      expect(prometheusExport).toBeDefined();
      expect(typeof prometheusExport).toBe('string');
      expect(prometheusExport).toContain('# HELP');
      expect(prometheusExport).toContain('# TYPE');

      console.log('✅ Metrics export formats verified:', {
        jsonSize: jsonExport.length,
        prometheusLines: prometheusExport.split('\n').length
      });
    });
  });

  describe('Alerting Service', () => {
    it('should evaluate performance alerts', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      // Create performance metrics that should trigger alerts
      const slowMetrics = [
        { 
          name: 'test_operation', 
          value: 2000, 
          unit: 'ms', 
          timestamp: new Date(), 
          operation: 'test_operation', 
          duration: 2000, 
          success: true 
        },
        { 
          name: 'test_operation', 
          value: 3000, 
          unit: 'ms', 
          timestamp: new Date(), 
          operation: 'test_operation', 
          duration: 3000, 
          success: true 
        }
      ];

      alertingService.checkPerformanceAlerts(slowMetrics);

      const activeAlerts = alertingService.getActiveAlerts();
      expect(activeAlerts.length).toBeGreaterThan(0);

      const highResponseTimeAlert = activeAlerts.find(a => a.ruleId === 'high_response_time');
      expect(highResponseTimeAlert).toBeDefined();
      expect(highResponseTimeAlert?.severity).toBe('medium');

      console.log('✅ Performance alerts evaluated:', {
        activeAlerts: activeAlerts.length,
        severities: activeAlerts.map(a => a.severity)
      });

      consoleSpy.mockRestore();
    });

    it('should evaluate health alerts', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      // Create unhealthy system status
      const unhealthyStatus = {
        overall: 'unhealthy' as const,
        services: [
          {
            service: 'database',
            status: 'unhealthy' as const,
            responseTime: 5000,
            timestamp: new Date(),
            details: { error: 'Connection timeout' }
          },
          {
            service: 'memory',
            status: 'degraded' as const,
            responseTime: 10,
            timestamp: new Date(),
            details: { total_memory_mb: 600 }
          }
        ],
        uptime: 3600000,
        timestamp: new Date()
      };

      alertingService.checkHealthAlerts(unhealthyStatus);

      const activeAlerts = alertingService.getActiveAlerts();
      const dbAlert = activeAlerts.find(a => a.ruleId === 'database_unhealthy');
      const memoryAlert = activeAlerts.find(a => a.ruleId === 'high_memory_usage');
      const appAlert = activeAlerts.find(a => a.ruleId === 'application_down');

      expect(dbAlert).toBeDefined();
      expect(memoryAlert).toBeDefined();
      expect(appAlert).toBeDefined();

      console.log('✅ Health alerts evaluated:', {
        databaseAlert: dbAlert?.severity,
        memoryAlert: memoryAlert?.severity,
        applicationAlert: appAlert?.severity
      });

      consoleSpy.mockRestore();
    });

    it('should resolve alerts', async () => {
      const activeAlerts = alertingService.getActiveAlerts();
      expect(activeAlerts.length).toBeGreaterThan(0);

      const alertToResolve = activeAlerts[0];
      const resolved = alertToResolve ? alertingService.resolveAlert(alertToResolve.id) : false;

      expect(resolved).toBe(true);

      const updatedActiveAlerts = alertingService.getActiveAlerts();
      expect(updatedActiveAlerts.length).toBe(activeAlerts.length - 1);

      console.log('✅ Alert resolution verified:', {
        resolvedAlert: alertToResolve?.id,
        remainingAlerts: updatedActiveAlerts.length
      });
    });

    it('should generate comprehensive alert report', async () => {
      const report = alertingService.generateAlertReport(86400000); // 24 hours
      
      expect(report).toBeDefined();
      expect(typeof report).toBe('string');
      
      const parsedReport = JSON.parse(report);
      expect(parsedReport.timestamp).toBeDefined();
      expect(parsedReport.total_alerts).toBeGreaterThan(0);
      expect(parsedReport.alerts_by_severity).toBeDefined();
      expect(parsedReport.alert_rules).toBeDefined();
      expect(parsedReport.recent_alerts).toBeInstanceOf(Array);

      console.log('✅ Alert report generated:', {
        totalAlerts: parsedReport.total_alerts,
        activeAlerts: parsedReport.active_alerts,
        enabledRules: parsedReport.alert_rules.enabled
      });
    });
  });

  describe('Monitoring System Integration', () => {
    it('should integrate all monitoring components', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      // Mock healthy database for health check
      mockDatabase.query
        .mockResolvedValueOnce({ rows: [{ health_check: 1 }] })
        .mockResolvedValueOnce({ rows: [], rowCount: 0 });

      // 1. Check system health
      const healthStatus = await healthCheckService.checkSystemHealth();
      expect(healthStatus.overall).toBeDefined();

      // 2. Record performance metrics
      metricsService.recordPerformance('integrated_test', 100, true);
      metricsService.recordBusiness('system', 'integration_test', 1);

      // 3. Check alerts based on health and metrics
      alertingService.checkHealthAlerts(healthStatus);
      
      const performanceMetrics = [{
        name: 'integrated_test',
        value: 100,
        unit: 'ms',
        timestamp: new Date(),
        operation: 'integrated_test',
        duration: 100,
        success: true
      }];
      
      alertingService.checkPerformanceAlerts(performanceMetrics);

      // 4. Generate comprehensive monitoring report
      const healthReport = await healthCheckService.generateHealthReport();
      const metricsReport = metricsService.generateMetricsReport();
      const alertReport = alertingService.generateAlertReport();

      expect(healthReport).toBeDefined();
      expect(metricsReport).toBeDefined();
      expect(alertReport).toBeDefined();

      // Verify integration
      const parsedHealthReport = JSON.parse(healthReport);
      const parsedMetricsReport = JSON.parse(metricsReport);
      const parsedAlertReport = JSON.parse(alertReport);

      expect(parsedHealthReport.overall_status).toBeDefined();
      expect(parsedMetricsReport.total_metrics).toBeGreaterThan(0);
      expect(parsedAlertReport.alert_rules.enabled).toBeGreaterThan(0);

      console.log('✅ Monitoring system integration verified:', {
        healthServices: parsedHealthReport.services.length,
        totalMetrics: parsedMetricsReport.total_metrics,
        alertRules: parsedAlertReport.alert_rules.enabled,
        systemStatus: parsedHealthReport.overall_status
      });

      consoleSpy.mockRestore();
    });

    it('should handle monitoring system under load', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      // Mock database responses for load test
      mockDatabase.query
        .mockResolvedValue({ rows: [{ health_check: 1 }] })
        .mockResolvedValue({ rows: [], rowCount: 0 });

      // Simulate high load scenario
      const loadTestPromises = [];

      // Multiple concurrent health checks
      for (let i = 0; i < 5; i++) {
        loadTestPromises.push(healthCheckService.checkSystemHealth());
      }

      // Multiple concurrent metric recordings
      for (let i = 0; i < 10; i++) {
        metricsService.recordPerformance(`load_test_${i}`, Math.random() * 1000, true);
        metricsService.recordBusiness('system', 'load_test', 1);
      }

      // Wait for all operations to complete
      const healthResults = await Promise.all(loadTestPromises);

      // Verify all health checks completed successfully
      expect(healthResults.length).toBe(5);
      healthResults.forEach(result => {
        expect(result.overall).toBeDefined();
        expect(result.services.length).toBeGreaterThan(0);
      });

      // Verify metrics were recorded
      const metricsReport = metricsService.generateMetricsReport();
      const parsedReport = JSON.parse(metricsReport);
      expect(parsedReport.total_metrics).toBeGreaterThan(10);

      console.log('✅ Monitoring system load test completed:', {
        healthChecks: healthResults.length,
        totalMetrics: parsedReport.total_metrics,
        avgResponseTime: parsedReport.system_health.average_response_time.toFixed(2)
      });

      consoleSpy.mockRestore();
    });
  });
});