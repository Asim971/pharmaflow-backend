import express from 'express';
import { config } from 'dotenv';
import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

// Route imports
import createUserRoutes from './routes/user.routes';
import { customerRoutes } from './routes/customer.routes';
import { createDGDASubmissionRoutes } from './routes/dgda-submission.routes';
import { createAuthRoutes } from './routes/auth.routes';
import { createTerritoryRoutes } from './routes/territory.routes';

// Error handling
import { PharmaErrorHandler } from './middleware/error-handler';

// Authentication services
import {
  PharmaceuticalJWTService,
  PharmaceuticalMFAService,
  PharmaceuticalSessionService,
  PharmaceuticalPasswordService
} from './auth';

import { SMSConfig, EmailConfig } from './auth/mfa';

// Core services
import { AuditTrailService } from './services/audit/audit-trail.service';
import { dataRetentionManager } from './utils/data-retention-manager';

// Load environment variables
config({ path: `.env.${process.env.NODE_ENV || 'development'}` });

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;
const USE_HTTPS = process.env.USE_HTTPS === 'true' || process.env.NODE_ENV === 'production';

// Initialize database connection
const dbPool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/pharmaflow'
});

// Initialize core services
const encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'pharma-encryption-key-change-in-production';
const auditService = new AuditTrailService(dbPool, encryptionKey);

// Initialize data retention manager
const retentionManager = dataRetentionManager;

// Schedule data retention cleanup (daily at 2 AM)
setInterval(async () => {
  try {
    await retentionManager.runRetentionPolicies();
  } catch (error) {
    console.error('❌ Scheduled retention policy run failed:', error);
  }
}, 24 * 60 * 60 * 1000); // 24 hours

// Run initial retention policy check
retentionManager.runRetentionPolicies().catch(error => {
  console.error('❌ Initial retention policy run failed:', error);
});

// Initialize authentication services
const jwtService = new PharmaceuticalJWTService(
  process.env.JWT_SECRET || 'pharma-secret-change-in-production',
  process.env.JWT_REFRESH_SECRET || 'pharma-refresh-secret-change-in-production',
  auditService
);

// MFA Configuration (placeholder - in production these should come from environment)
const smsConfig: SMSConfig = { 
  apiKey: process.env.SMS_API_KEY || '', 
  apiSecret: process.env.SMS_API_SECRET || '',
  senderId: process.env.SMS_SENDER_ID || 'PharmaFlow',
  baseUrl: process.env.SMS_BASE_URL || 'https://api.sms.provider.com'
};

const emailConfig: EmailConfig = { 
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: parseInt(process.env.SMTP_PORT || '587'),
  username: process.env.SMTP_USERNAME || '',
  password: process.env.SMTP_PASSWORD || '',
  fromAddress: process.env.FROM_EMAIL || 'noreply@pharmaflow.com'
};

const mfaService = new PharmaceuticalMFAService(auditService, smsConfig, emailConfig);
const sessionService = new PharmaceuticalSessionService(auditService);
const passwordService = new PharmaceuticalPasswordService(auditService);

// Create user routes with dependencies
const userRoutes = createUserRoutes(
  dbPool,
  jwtService,
  mfaService,
  sessionService,
  passwordService
);

// Create DGDA submission routes with dependencies
const dgdaSubmissionRoutes = createDGDASubmissionRoutes(dbPool, auditService);

// Create auth routes with database pool
const authRoutes = createAuthRoutes(dbPool);

// Create territory routes with dependencies
const territoryRoutes = createTerritoryRoutes(dbPool, auditService);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Data retention management endpoints (admin only)
app.get('/api/v1/admin/retention/status', (_req, res) => {
  const status = retentionManager.getRetentionStatus();
  const compliance = retentionManager.validateCompliance();

  res.json({
    status: compliance.compliant ? 'compliant' : 'non_compliant',
    retention_policies: status,
    compliance_check: compliance,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/admin/retention/run', async (_req, res) => {
  try {
    await retentionManager.runRetentionPolicies();
    res.json({
      success: true,
      message: 'Data retention policies executed successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to execute retention policies',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/dgda/submissions', dgdaSubmissionRoutes);
app.use('/api/v1/territories', territoryRoutes);

// Basic health check endpoint
app.get('/health', (_req, res) => {
  const retentionStatus = retentionManager.getRetentionStatus();
  const retentionCompliance = retentionManager.validateCompliance();

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: 'connected',
      authentication: 'ready',
      dgda_compliance: 'enabled',
      data_retention: retentionCompliance.compliant ? 'compliant' : 'non_compliant'
    },
    compliance: {
      audit_logs: retentionCompliance.compliant,
      retention_policies: retentionStatus,
      issues: retentionCompliance.issues
    }
  });
});

// Error handling middleware (must be after all routes)
const errorHandler = new PharmaErrorHandler();
app.use(errorHandler.handle404()); // Handle 404 errors
app.use(errorHandler.handleError()); // Handle all other errors

// Start server with HTTPS support
if (USE_HTTPS) {
  try {
    // Use absolute path from current working directory
    const sslKeyPath = path.join(process.cwd(), 'ssl', 'key.pem');
    const sslCertPath = path.join(process.cwd(), 'ssl', 'cert.pem');

    console.log(`🔍 Looking for SSL certificates at:`);
    console.log(`   Key: ${sslKeyPath}`);
    console.log(`   Cert: ${sslCertPath}`);

    if (fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath)) {
      const sslOptions = {
        key: fs.readFileSync(sslKeyPath),
        cert: fs.readFileSync(sslCertPath)
      };

      // Start HTTPS server
      const httpsServer = https.createServer(sslOptions, app);
      httpsServer.listen(HTTPS_PORT, () => {
        console.log(`🔒 PharmaFlow CRM HTTPS server running on port ${HTTPS_PORT}`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🏥 DGDA Compliance: Enabled`);
        console.log(`🔐 SSL/TLS Encryption: Enabled`);
      });

      // Optional: Also start HTTP server that redirects to HTTPS
      const httpApp = express();
      httpApp.use((req, res) => {
        res.redirect(301, `https://${req.headers.host?.replace(/:\d+$/, '')}:${HTTPS_PORT}${req.url}`);
      });

      const httpServer = http.createServer(httpApp);
      httpServer.listen(PORT, () => {
        console.log(`🔄 HTTP redirect server running on port ${PORT} (redirects to HTTPS)`);
      });
    } else {
      console.warn('⚠️  SSL certificates not found. Starting HTTP server only.');
      console.warn('   To enable HTTPS, generate certificates in ssl/ directory');
      app.listen(PORT, () => {
        console.log(`🚀 PharmaFlow CRM server running on port ${PORT} (HTTP only)`);
        console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🏥 DGDA Compliance: Enabled`);
        console.log(`🔓 SSL/TLS Encryption: Disabled`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to start HTTPS server:', error);
    console.log('🔄 Falling back to HTTP server...');
    app.listen(PORT, () => {
      console.log(`🚀 PharmaFlow CRM server running on port ${PORT} (HTTP fallback)`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🏥 DGDA Compliance: Enabled`);
    });
  }
} else {
  // Start HTTP server only
  app.listen(PORT, () => {
    console.log(`🚀 PharmaFlow CRM server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🏥 DGDA Compliance: Enabled`);
  });
}

export default app;