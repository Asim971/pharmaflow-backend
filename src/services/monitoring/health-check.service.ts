import { Pool } from 'pg';

// Simple Redis interface for health checks
interface RedisClient {
  ping(): Promise<string>;
  set(key: string, value: string, mode?: string, duration?: number): Promise<'OK'>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<number>;
}

export interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime: number;
  details?: any;
  timestamp: Date;
}

export interface SystemHealthStatus {
  overall: 'healthy' | 'unhealthy' | 'degraded';
  services: HealthCheckResult[];
  uptime: number;
  timestamp: Date;
}

export class HealthCheckService {
  private startTime: Date;

  constructor(
    private database: Pool,
    private redis?: RedisClient
  ) {
    this.startTime = new Date();
  }

  /**
   * Perform comprehensive system health check
   */
  async checkSystemHealth(): Promise<SystemHealthStatus> {
    const services: HealthCheckResult[] = [];

    // Check database health
    services.push(await this.checkDatabaseHealth());

    // Check Redis health (if configured)
    if (this.redis) {
      services.push(await this.checkRedisHealth());
    }

    // Check application services
    services.push(await this.checkApplicationHealth());
    services.push(await this.checkMemoryHealth());
    services.push(await this.checkDiskHealth());

    // Determine overall health status
    const overallStatus = this.determineOverallHealth(services);

    return {
      overall: overallStatus,
      services,
      uptime: Date.now() - this.startTime.getTime(),
      timestamp: new Date()
    };
  }

  /**
   * Check database connectivity and performance
   */
  private async checkDatabaseHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Simple connectivity test
      await this.database.query('SELECT 1 as health_check');
      
      // Performance test
      await this.database.query('SELECT COUNT(*) FROM information_schema.tables');
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'database',
        status: responseTime < 100 ? 'healthy' : 'degraded',
        responseTime,
        details: {
          connection: 'active',
          query_performance: `${responseTime}ms`
        },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        service: 'database',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          connection: 'failed'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Check Redis connectivity and performance
   */
  private async checkRedisHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      if (!this.redis) {
        throw new Error('Redis client not configured');
      }

      // Connectivity test
      const pingResult = await this.redis.ping();
      
      // Performance test
      const testKey = `health_check_${Date.now()}`;
      await this.redis.set(testKey, 'test', 'EX', 60);
      const value = await this.redis.get(testKey);
      await this.redis.del(testKey);
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'redis',
        status: pingResult === 'PONG' && value === 'test' ? 'healthy' : 'degraded',
        responseTime,
        details: {
          ping: pingResult,
          set_get_test: value === 'test' ? 'passed' : 'failed',
          performance: `${responseTime}ms`
        },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        service: 'redis',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          connection: 'failed'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Check application-level health metrics
   */
  private async checkApplicationHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Check critical application components
      const nodeVersion = process.version;
      const environment = process.env.NODE_ENV || 'development';
      const platform = process.platform;
      
      // Validate environment variables
      const requiredEnvVars = ['NODE_ENV', 'DATABASE_URL'];
      const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'application',
        status: missingEnvVars.length === 0 ? 'healthy' : 'degraded',
        responseTime,
        details: {
          node_version: nodeVersion,
          environment,
          platform,
          missing_env_vars: missingEnvVars,
          uptime_seconds: Math.floor(process.uptime())
        },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        service: 'application',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Check memory usage health
   */
  private async checkMemoryHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      const memoryUsage = process.memoryUsage();
      const totalMemoryMB = Math.round(memoryUsage.rss / 1024 / 1024);
      const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
      const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);
      
      // Memory thresholds (configurable)
      const memoryThresholds = {
        warning: 512, // MB
        critical: 1024 // MB
      };
      
      let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
      if (totalMemoryMB > memoryThresholds.critical) {
        status = 'unhealthy';
      } else if (totalMemoryMB > memoryThresholds.warning) {
        status = 'degraded';
      }
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'memory',
        status,
        responseTime,
        details: {
          total_memory_mb: totalMemoryMB,
          heap_used_mb: heapUsedMB,
          heap_total_mb: heapTotalMB,
          heap_usage_percent: Math.round((heapUsedMB / heapTotalMB) * 100),
          thresholds: memoryThresholds
        },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        service: 'memory',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Check disk usage health (basic implementation)
   */
  private async checkDiskHealth(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Basic disk health check using Node.js fs stats
      const fs = require('fs').promises;
      const stats = await fs.stat(process.cwd());
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: 'disk',
        status: 'healthy',
        responseTime,
        details: {
          working_directory: process.cwd(),
          accessible: true,
          last_modified: stats.mtime
        },
        timestamp: new Date()
      };
    } catch (error) {
      return {
        service: 'disk',
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          working_directory: process.cwd()
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Determine overall system health based on individual service health
   */
  private determineOverallHealth(services: HealthCheckResult[]): 'healthy' | 'unhealthy' | 'degraded' {
    const unhealthyServices = services.filter(s => s.status === 'unhealthy');
    const degradedServices = services.filter(s => s.status === 'degraded');
    
    if (unhealthyServices.length > 0) {
      return 'unhealthy';
    }
    
    if (degradedServices.length > 0) {
      return 'degraded';
    }
    
    return 'healthy';
  }

  /**
   * Get simplified health status for liveness probe
   */
  async isAlive(): Promise<boolean> {
    try {
      await this.database.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get detailed readiness status for readiness probe
   */
  async isReady(): Promise<{ ready: boolean; details: any }> {
    try {
      const healthStatus = await this.checkSystemHealth();
      
      return {
        ready: healthStatus.overall !== 'unhealthy',
        details: {
          overall_status: healthStatus.overall,
          critical_services: healthStatus.services
            .filter(s => ['database', 'application'].includes(s.service))
            .map(s => ({ service: s.service, status: s.status }))
        }
      };
    } catch (error) {
      return {
        ready: false,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  /**
   * Generate health check report for monitoring
   */
  async generateHealthReport(): Promise<string> {
    const healthStatus = await this.checkSystemHealth();
    
    const report = {
      timestamp: healthStatus.timestamp.toISOString(),
      overall_status: healthStatus.overall,
      uptime_hours: Math.round(healthStatus.uptime / (1000 * 60 * 60) * 100) / 100,
      services: healthStatus.services.map(service => ({
        name: service.service,
        status: service.status,
        response_time_ms: service.responseTime,
        details: service.details
      }))
    };
    
    return JSON.stringify(report, null, 2);
  }
}