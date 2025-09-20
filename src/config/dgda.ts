export const DGDA_CONFIG = {
  // API Configuration
  api: {
    baseUrl: process.env.DGDA_API_URL || 'https://api.dgda.gov.bd',
    apiKey: process.env.DGDA_API_KEY || '',
    timeout: 30000,
    retries: 3
  },

  // Compliance Requirements
  compliance: {
    auditTrailRetention: 7 * 365, // 7 years in days
    encryptionStandard: 'AES-256-CBC',
    dataRetentionPeriod: 10 * 365, // 10 years for pharmaceutical data
    backupFrequency: 'daily',
    securityAuditFrequency: 'monthly',
    minimumScore: 85 // Minimum compliance score required (0-100)
  },

  // Regulatory Standards
  standards: {
    drugRegistrationFormat: /^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/,
    manufacturerLicenseFormat: /^M\d{6}[A-Z]{2}$/,
    batchNumberFormat: /^[A-Z]{2}\d{6}[A-Z0-9]{0,4}$/,
    expiryDateFormat: 'YYYY-MM-DD'
  },

  // Validation Rules
  validation: {
    requiredFields: [
      'drugCode',
      'manufacturer',
      'batchNumber',
      'expiryDate',
      'registrationNumber'
    ],
    sensitiveFields: [
      'patientData',
      'prescriptionData',
      'medicalRecords',
      'personalInformation'
    ],
    auditFields: [
      'userId',
      'action',
      'resource',
      'timestamp',
      'ipAddress'
    ]
  },

  // Bangladesh Market Configuration
  bangladesh: {
    timezone: 'Asia/Dhaka',
    currency: 'BDT',
    language: 'bn',
    dateFormat: 'DD/MM/YYYY',
    pharmaceuticalCompanies: 928,
    regulatoryBody: 'Directorate General of Drug Administration'
  },

  // Security Policies
  security: {
    passwordPolicy: {
      minLength: 12,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true
    },
    sessionTimeout: 30, // minutes
    maxLoginAttempts: 5,
    lockoutDuration: 15 // minutes
  },

  // Integration Endpoints
  integrations: {
    payment: {
      sslcommerz: {
        apiUrl: 'https://securepay.sslcommerz.com',
        successUrl: '/payment/success',
        failUrl: '/payment/fail',
        cancelUrl: '/payment/cancel'
      },
      bKash: {
        apiUrl: 'https://checkout.pay.bka.sh',
        createPaymentUrl: '/v1.2.0-beta/checkout/payment/create',
        executePaymentUrl: '/v1.2.0-beta/checkout/payment/execute'
      },
      nagad: {
        apiUrl: 'https://api.nagad.com.bd',
        merchantId: process.env.NAGAD_MERCHANT_ID
      }
    },
    sms: {
      providers: ['sslwireless', 'teletalk', 'grameenphone', 'banglalink', 'airtel'],
      apiUrl: 'https://sms.dgda.gov.bd',
      senderId: 'PHARMAFLOW'
    },
    email: {
      smtp: {
        host: 'smtp.dgda.gov.bd',
        port: 587,
        secure: false
      },
      templates: {
        complianceAlert: 'compliance-alert.html',
        auditReport: 'audit-report.html',
        regulatoryUpdate: 'regulatory-update.html'
      }
    }
  },

  // Monitoring and Alerts
  monitoring: {
    alertThresholds: {
      failedValidations: 10,
      securityIncidents: 5,
      complianceViolations: 3
    },
    notificationChannels: ['email', 'sms', 'dashboard'],
    escalationLevels: {
      low: ['email'],
      medium: ['email', 'sms'],
      high: ['email', 'sms', 'dashboard']
    }
  }
};

export default DGDA_CONFIG;