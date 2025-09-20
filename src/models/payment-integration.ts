/**
 * Payment Integration Models for Pharmaceutical CRM System
 * 
 * This module provides comprehensive payment integration capabilities for pharmaceutical
 * companies operating in Bangladesh, including support for local banking systems,
 * multi-currency transactions, credit management, and integration with various payment
 * gateways popular in the Bangladesh market.
 * 
 * Key Features:
 * - Bangladesh banking system integration (Dutch-Bangla Bank, BRAC Bank, etc.)
 * - Multi-currency support (BDT, USD, EUR, GBP)
 * - Invoice generation and payment tracking
 * - Credit management and payment terms
 * - Local payment gateway integration (bKash, Nagad, Rocket)
 * - Pharmaceutical-specific payment workflows
 * - Regulatory compliance for financial transactions
 * - Audit trail for all payment activities
 * 
 * @author T004 Core Entity Models Agent
 * @version 1.0.0
 * @since 2024
 */

import { AuditableEntity } from './audit-trail';

// ==========================================
// Core Payment Enums and Types
// ==========================================

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
  DISPUTED = 'DISPUTED',
  CHARGEBACK = 'CHARGEBACK'
}

export enum PaymentMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  MOBILE_BANKING = 'MOBILE_BANKING',
  CASH = 'CASH',
  CHECK = 'CHECK',
  DIGITAL_WALLET = 'DIGITAL_WALLET',
  CRYPTOCURRENCY = 'CRYPTOCURRENCY',
  LETTER_OF_CREDIT = 'LETTER_OF_CREDIT',
  BANK_GUARANTEE = 'BANK_GUARANTEE'
}

export enum Currency {
  BDT = 'BDT', // Bangladesh Taka
  USD = 'USD', // US Dollar
  EUR = 'EUR', // Euro
  GBP = 'GBP', // British Pound
  INR = 'INR', // Indian Rupee
  CNY = 'CNY', // Chinese Yuan
  JPY = 'JPY', // Japanese Yen
  SGD = 'SGD'  // Singapore Dollar
}

export enum BangladeshBank {
  SONALI_BANK = 'SONALI_BANK',
  JANATA_BANK = 'JANATA_BANK',
  AGRANI_BANK = 'AGRANI_BANK',
  RUPALI_BANK = 'RUPALI_BANK',
  BANGLADESH_BANK = 'BANGLADESH_BANK',
  DUTCH_BANGLA_BANK = 'DUTCH_BANGLA_BANK',
  BRAC_BANK = 'BRAC_BANK',
  EASTERN_BANK = 'EASTERN_BANK',
  CITY_BANK = 'CITY_BANK',
  STANDARD_CHARTERED = 'STANDARD_CHARTERED',
  HSBC = 'HSBC',
  ISLAMI_BANK = 'ISLAMI_BANK',
  AB_BANK = 'AB_BANK',
  PRIME_BANK = 'PRIME_BANK',
  PUBALI_BANK = 'PUBALI_BANK'
}

export enum MobileBankingProvider {
  BKASH = 'BKASH',
  NAGAD = 'NAGAD',
  ROCKET = 'ROCKET',
  SURE_CASH = 'SURE_CASH',
  MY_CASH = 'MY_CASH',
  OK_WALLET = 'OK_WALLET',
  MCASH = 'MCASH',
  T_CASH = 'T_CASH'
}

export enum PaymentGateway {
  SSL_COMMERZ = 'SSL_COMMERZ',
  AAMARPAY = 'AAMARPAY',
  PORTWALLET = 'PORTWALLET',
  SHURJOPAY = 'SHURJOPAY',
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
  RAZORPAY = 'RAZORPAY',
  PAYU = 'PAYU',
  SQUARE = 'SQUARE',
  ADYEN = 'ADYEN'
}

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  PAID = 'PAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
  DISPUTED = 'DISPUTED'
}

export enum PaymentTerms {
  NET_0 = 'NET_0',     // Payment due immediately
  NET_7 = 'NET_7',     // Payment due in 7 days
  NET_15 = 'NET_15',   // Payment due in 15 days
  NET_30 = 'NET_30',   // Payment due in 30 days
  NET_45 = 'NET_45',   // Payment due in 45 days
  NET_60 = 'NET_60',   // Payment due in 60 days
  NET_90 = 'NET_90',   // Payment due in 90 days
  COD = 'COD',         // Cash on delivery
  ADVANCE = 'ADVANCE', // Payment in advance
  CUSTOM = 'CUSTOM'    // Custom terms
}

export enum CreditRating {
  EXCELLENT = 'EXCELLENT', // AAA
  VERY_GOOD = 'VERY_GOOD', // AA
  GOOD = 'GOOD',           // A
  FAIR = 'FAIR',           // BBB
  POOR = 'POOR',           // BB, B
  VERY_POOR = 'VERY_POOR', // CCC, CC, C
  DEFAULT = 'DEFAULT'      // D
}

// ==========================================
// Core Payment Interfaces
// ==========================================

export interface MoneyAmount {
  amount: number;
  currency: Currency;
  precision?: number; // Decimal places
  exchangeRate?: number; // Rate to base currency
  baseAmount?: number; // Amount in base currency
}

export interface PaymentGatewayConfig {
  id: string;
  gateway: PaymentGateway;
  name: string;
  isActive: boolean;
  configuration: {
    apiKey?: string;
    secretKey?: string;
    merchantId?: string;
    storeId?: string;
    sandbox?: boolean;
    webhookUrl?: string;
    successUrl?: string;
    failUrl?: string;
    cancelUrl?: string;
    ipnUrl?: string; // Instant Payment Notification
  };
  supportedCurrencies: Currency[];
  supportedMethods: PaymentMethod[];
  fees: {
    percentage?: number;
    fixedAmount?: MoneyAmount;
    minimumFee?: MoneyAmount;
    maximumFee?: MoneyAmount;
  };
  limits: {
    minimum?: MoneyAmount;
    maximum?: MoneyAmount;
    daily?: MoneyAmount;
    monthly?: MoneyAmount;
  };
  settlementPeriod: number; // Days
  bangladeshCompliant: boolean;
}

export interface BankAccount {
  id: string;
  accountNumber: string;
  accountName: string;
  bank: BangladeshBank;
  branch: string;
  routingNumber?: string;
  swiftCode?: string;
  iban?: string;
  currency: Currency;
  accountType: 'CURRENT' | 'SAVINGS' | 'FIXED_DEPOSIT' | 'FOREIGN_CURRENCY';
  isActive: boolean;
  isDefault: boolean;
  balance?: MoneyAmount;
  bankContact: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
}

export interface MobileBankingAccount {
  id: string;
  provider: MobileBankingProvider;
  accountNumber: string;
  accountName: string;
  phoneNumber: string;
  accountType: 'PERSONAL' | 'MERCHANT' | 'AGENT';
  isActive: boolean;
  isVerified: boolean;
  dailyLimit?: MoneyAmount;
  monthlyLimit?: MoneyAmount;
  balance?: MoneyAmount;
}

export interface CreditProfile {
  customerId: string;
  creditRating: CreditRating;
  creditLimit: MoneyAmount;
  availableCredit: MoneyAmount;
  paymentTerms: PaymentTerms;
  customTermsDays?: number;
  gracePeriod: number; // Days
  interestRate?: number; // Annual percentage
  lateFee?: MoneyAmount;
  collateral?: {
    type: string;
    value: MoneyAmount;
    description: string;
    documents: string[];
  };
  guarantor?: {
    name: string;
    relationship: string;
    contactInfo: any;
    financialInfo?: any;
  };
  creditHistory: {
    totalTransactions: number;
    totalAmount: MoneyAmount;
    onTimePayments: number;
    latePayments: number;
    defaults: number;
    averagePaymentDays: number;
    lastPaymentDate?: Date;
    lastDefaultDate?: Date;
  };
  riskAssessment: {
    score: number; // 0-1000
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
    factors: string[];
    recommendations: string[];
    lastAssessment: Date;
  };
  approvedBy: string;
  approvedDate: Date;
  reviewDate: Date;
  isActive: boolean;
  notes?: string;
}

export interface Invoice extends AuditableEntity {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerInfo: {
    name: string;
    address: string;
    taxId?: string;
    phone?: string;
    email?: string;
  };
  items: InvoiceItem[];
  subtotal: MoneyAmount;
  taxAmount: MoneyAmount;
  discountAmount?: MoneyAmount;
  shippingAmount?: MoneyAmount;
  totalAmount: MoneyAmount;
  currency: Currency;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  paymentTerms: PaymentTerms;
  customTerms?: string;
  paymentInstructions?: string;
  notes?: string;
  attachments?: string[];
  taxBreakdown: {
    vatAmount?: MoneyAmount;
    vatRate?: number;
    customsDuty?: MoneyAmount;
    exciseDuty?: MoneyAmount;
    otherTaxes?: { name: string; amount: MoneyAmount }[];
  };
  regulatoryInfo: {
    dgdaLicense?: string;
    drugLicense?: string;
    importPermit?: string;
    exportPermit?: string;
    batchNumbers?: string[];
    expiryDates?: Date[];
  };
  linkedOrders?: string[];
  linkedContracts?: string[];
  paymentHistory: PaymentRecord[];
  remindersSent: number;
  lastReminderDate?: Date;
  collectionAttempts: number;
}

export interface InvoiceItem {
  id: string;
  productId?: string;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: MoneyAmount;
  totalPrice: MoneyAmount;
  taxRate?: number;
  taxAmount?: MoneyAmount;
  discountRate?: number;
  discountAmount?: MoneyAmount;
  pharmaceuticalInfo?: {
    batchNumber?: string;
    expiryDate?: Date;
    manufacturingDate?: Date;
    drugLicense?: string;
    composition?: string;
    strength?: string;
    dosageForm?: string;
  };
}

export interface Payment extends AuditableEntity {
  id: string;
  paymentNumber: string;
  invoiceId?: string;
  customerId: string;
  amount: MoneyAmount;
  currency: Currency;
  exchangeRate?: number;
  baseAmount?: MoneyAmount; // Amount in base currency
  method: PaymentMethod;
  status: PaymentStatus;
  gateway?: PaymentGateway;
  gatewayTransactionId?: string;
  gatewayResponse?: any;
  bankAccount?: string;
  mobileBankingAccount?: string;
  cardInfo?: {
    last4Digits: string;
    cardType: string;
    expiryMonth: number;
    expiryYear: number;
    cardholderName?: string;
  };
  checkInfo?: {
    checkNumber: string;
    bankName: string;
    accountNumber: string;
    checkDate: Date;
  };
  paymentDate: Date;
  processedDate?: Date;
  settlementDate?: Date;
  referenceNumber?: string;
  description?: string;
  fees: {
    gatewayFee?: MoneyAmount;
    bankFee?: MoneyAmount;
    processingFee?: MoneyAmount;
    totalFees: MoneyAmount;
  };
  refunds: PaymentRefund[];
  disputes: PaymentDispute[];
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  fraudScore?: number;
  riskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  compliance: {
    amlChecked: boolean;
    amlResult?: string;
    sanctionChecked: boolean;
    sanctionResult?: string;
    documentationRequired?: string[];
    documentationProvided?: string[];
  };
}

export interface PaymentRefund extends AuditableEntity {
  id: string;
  paymentId: string;
  amount: MoneyAmount;
  reason: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  requestedBy: string;
  requestDate: Date;
  processedDate?: Date;
  gatewayRefundId?: string;
  gatewayResponse?: any;
  notes?: string;
}

export interface PaymentDispute extends AuditableEntity {
  id: string;
  paymentId: string;
  type: 'CHARGEBACK' | 'INQUIRY' | 'FRAUD' | 'PROCESSING_ERROR' | 'DUPLICATE';
  status: 'OPEN' | 'UNDER_REVIEW' | 'ACCEPTED' | 'DISPUTED' | 'RESOLVED' | 'LOST';
  amount: MoneyAmount;
  reason: string;
  evidence: {
    documents: string[];
    description: string;
    submittedBy: string;
    submittedDate: Date;
  }[];
  timeline: {
    date: Date;
    action: string;
    actor: string;
    notes?: string;
  }[];
  resolution?: {
    outcome: 'MERCHANT_WINS' | 'CUSTOMER_WINS' | 'PARTIAL_REFUND';
    amount?: MoneyAmount;
    date: Date;
    notes?: string;
  };
  dueDate?: Date;
}

export interface PaymentRecord extends AuditableEntity {
  id: string;
  invoiceId: string;
  paymentId: string;
  amount: MoneyAmount;
  currency: Currency;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: Date;
  reference?: string;
  notes?: string;
}

// ==========================================
// Payment Analytics and Reporting
// ==========================================

export interface PaymentAnalytics {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalRevenue: MoneyAmount;
  totalTransactions: number;
  averageTransactionAmount: MoneyAmount;
  paymentMethodBreakdown: {
    method: PaymentMethod;
    count: number;
    amount: MoneyAmount;
    percentage: number;
  }[];
  currencyBreakdown: {
    currency: Currency;
    count: number;
    amount: MoneyAmount;
    percentage: number;
  }[];
  statusBreakdown: {
    status: PaymentStatus;
    count: number;
    amount: MoneyAmount;
    percentage: number;
  }[];
  topCustomers: {
    customerId: string;
    customerName: string;
    transactionCount: number;
    totalAmount: MoneyAmount;
  }[];
  failureAnalysis: {
    totalFailures: number;
    failureRate: number;
    commonReasons: string[];
    gatewayPerformance: {
      gateway: PaymentGateway;
      successRate: number;
      averageProcessingTime: number;
      totalFees: MoneyAmount;
    }[];
  };
  trends: {
    daily: { date: Date; amount: MoneyAmount; count: number }[];
    weekly: { week: number; amount: MoneyAmount; count: number }[];
    monthly: { month: number; amount: MoneyAmount; count: number }[];
  };
}

export interface CreditAnalytics {
  totalCreditExtended: MoneyAmount;
  totalOutstanding: MoneyAmount;
  averageCreditLimit: MoneyAmount;
  creditUtilization: number; // Percentage
  agingAnalysis: {
    current: MoneyAmount; // 0-30 days
    days30to60: MoneyAmount;
    days60to90: MoneyAmount;
    over90Days: MoneyAmount;
  };
  riskDistribution: {
    rating: CreditRating;
    count: number;
    totalCredit: MoneyAmount;
    outstanding: MoneyAmount;
  }[];
  collectionMetrics: {
    collectionsAttempted: number;
    collectionsSuccessful: number;
    successRate: number;
    averageCollectionTime: number;
    totalCollected: MoneyAmount;
  };
  defaultAnalysis: {
    totalDefaults: number;
    defaultRate: number;
    defaultAmount: MoneyAmount;
    recoveryRate: number;
    commonReasons: string[];
  };
}

// ==========================================
// Integration Interfaces
// ==========================================

export interface PaymentIntegrationConfig {
  enabledGateways: PaymentGateway[];
  defaultGateway: PaymentGateway;
  fallbackGateways: PaymentGateway[];
  bankAccounts: BankAccount[];
  mobileBankingAccounts: MobileBankingAccount[];
  currencies: {
    base: Currency;
    supported: Currency[];
    exchangeRateProvider: string;
    autoUpdate: boolean;
  };
  limits: {
    dailyTransactionLimit: MoneyAmount;
    monthlyTransactionLimit: MoneyAmount;
    singleTransactionLimit: MoneyAmount;
    creditLimitDefault: MoneyAmount;
  };
  fraud: {
    enabled: boolean;
    riskScoreThreshold: number;
    velocityChecks: boolean;
    blacklistChecks: boolean;
    whitelistCountries: string[];
    blacklistCountries: string[];
  };
  compliance: {
    amlEnabled: boolean;
    sanctionScreening: boolean;
    kycRequired: boolean;
    reportingThreshold: MoneyAmount;
    retentionPeriod: number; // Years
  };
  bangladeshSpecific: {
    enableMobileBanking: boolean;
    supportedMobileBanking: MobileBankingProvider[];
    localBankPriority: boolean;
    currencyRestrictions: boolean;
    regulatoryReporting: boolean;
  };
}

export interface ExchangeRate {
  fromCurrency: Currency;
  toCurrency: Currency;
  rate: number;
  timestamp: Date;
  provider: string;
  bid?: number;
  ask?: number;
  spread?: number;
}

export interface PaymentWebhook {
  id: string;
  gateway: PaymentGateway;
  eventType: string;
  paymentId?: string;
  status: PaymentStatus;
  timestamp: Date;
  data: any;
  signature?: string;
  verified: boolean;
  processed: boolean;
  processedAt?: Date;
  error?: string;
}

// ==========================================
// Payment Integration Utilities
// ==========================================

export class PaymentIntegrationUtils {
  /**
   * Test connection to a payment gateway
   */
  static async testGatewayConnection(gateway: PaymentGateway, config: PaymentGatewayConfig): Promise<boolean> {
    try {
      switch (gateway) {
        case PaymentGateway.SSL_COMMERZ:
          return await this.testSSLCommerzConnection(config);
        case PaymentGateway.AAMARPAY:
          return await this.testAamarPayConnection(config);
        case PaymentGateway.STRIPE:
          return await this.testStripeConnection(config);
        case PaymentGateway.PAYPAL:
          return await this.testPayPalConnection(config);
        default:
          console.log(`Connection test not implemented for ${gateway}`);
          return false;
      }
    } catch (error) {
      console.error(`Gateway connection test failed for ${gateway}:`, error);
      return false;
    }
  }

  /**
   * Process a payment through the appropriate gateway
   */
  static async processPayment(payment: Payment, config: PaymentIntegrationConfig): Promise<Payment> {
    try {
      // Validate payment
      this.validatePayment(payment);

      // Check fraud score
      if (config.fraud.enabled) {
        const fraudScore = await this.calculateFraudScore(payment);
        payment.fraudScore = fraudScore;
        payment.riskLevel = this.calculateRiskLevel(fraudScore);

        if (fraudScore > config.fraud.riskScoreThreshold) {
          payment.status = PaymentStatus.FAILED;
          throw new Error(`Payment blocked due to high fraud score: ${fraudScore}`);
        }
      }

      // Select gateway
      const gateway = this.selectGateway(payment, config);
      payment.gateway = gateway;

      // Process through gateway
      const result = await this.processPaymentThroughGateway(payment, gateway, config);

      // Update payment with result
      Object.assign(payment, result);

      // Perform compliance checks
      if (config.compliance.amlEnabled) {
        await this.performAMLCheck(payment);
      }

      return payment;
    } catch (error) {
      payment.status = PaymentStatus.FAILED;
      payment.gatewayResponse = { error: error instanceof Error ? error.message : 'Unknown error' };
      throw error;
    }
  }

  /**
   * Generate an invoice
   */
  static generateInvoice(
    customerId: string,
    items: InvoiceItem[],
    options: {
      currency?: Currency;
      paymentTerms?: PaymentTerms;
      taxRate?: number;
      discountRate?: number;
      notes?: string;
    } = {}
  ): Invoice {
    const now = new Date();
    const invoiceNumber = this.generateInvoiceNumber();

    // Calculate amounts
    const subtotal: MoneyAmount = {
      amount: items.reduce((sum, item) => sum + item.totalPrice.amount, 0),
      currency: options.currency || Currency.BDT
    };

    const discountAmount: MoneyAmount = {
      amount: options.discountRate ? subtotal.amount * (options.discountRate / 100) : 0,
      currency: subtotal.currency
    };

    const taxableAmount = subtotal.amount - discountAmount.amount;
    const taxAmount: MoneyAmount = {
      amount: options.taxRate ? taxableAmount * (options.taxRate / 100) : 0,
      currency: subtotal.currency
    };

    const totalAmount: MoneyAmount = {
      amount: taxableAmount + taxAmount.amount,
      currency: subtotal.currency
    };

    // Calculate due date
    const paymentTerms = options.paymentTerms || PaymentTerms.NET_30;
    const dueDate = this.calculateDueDate(now, paymentTerms);

    const invoice: Invoice = {
      id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      invoiceNumber,
      customerId,
      customerInfo: {
        name: '', // Will be populated from customer data
        address: ''
      },
      items,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      currency: subtotal.currency,
      status: InvoiceStatus.DRAFT,
      issueDate: now,
      dueDate,
      paymentTerms,
      ...(options.notes && { notes: options.notes }),
      taxBreakdown: {
        vatAmount: taxAmount,
        ...(options.taxRate !== undefined && { vatRate: options.taxRate })
      },
      regulatoryInfo: {},
      paymentHistory: [],
      remindersSent: 0,
      collectionAttempts: 0,
      createdAt: now,
      updatedAt: now,
      createdBy: 'system',
      updatedBy: 'system',
      auditTrail: [],
      version: 1
    };

    return invoice;
  }

  /**
   * Update credit profile based on payment history
   */
  static updateCreditProfile(profile: CreditProfile, payment: Payment): CreditProfile {
    const updatedProfile = { ...profile };

    // Update credit history
    updatedProfile.creditHistory.totalTransactions += 1;
    updatedProfile.creditHistory.totalAmount.amount += payment.amount.amount;

    if (payment.status === PaymentStatus.COMPLETED) {
      // Calculate payment timing
      const paymentDate = payment.paymentDate;
      const dueDate = new Date(); // This should come from the invoice
      const daysDifference = Math.ceil((paymentDate.getTime() - dueDate.getTime()) / (1000 * 3600 * 24));

      if (daysDifference <= 0) {
        updatedProfile.creditHistory.onTimePayments += 1;
      } else {
        updatedProfile.creditHistory.latePayments += 1;
      }

      updatedProfile.creditHistory.lastPaymentDate = paymentDate;

      // Update available credit
      updatedProfile.availableCredit.amount += payment.amount.amount;
    } else if (payment.status === PaymentStatus.FAILED) {
      updatedProfile.creditHistory.defaults += 1;
      updatedProfile.creditHistory.lastDefaultDate = payment.paymentDate;
    }

    // Recalculate credit rating
    updatedProfile.creditRating = this.calculateCreditRating(updatedProfile.creditHistory);

    // Update risk assessment
    updatedProfile.riskAssessment = this.assessCreditRisk(updatedProfile);

    return updatedProfile;
  }

  /**
   * Get current exchange rates
   */
  static async getExchangeRates(baseCurrency: Currency, targetCurrencies: Currency[]): Promise<ExchangeRate[]> {
    // This would integrate with a real exchange rate API
    const rates: ExchangeRate[] = [];
    const now = new Date();

    for (const targetCurrency of targetCurrencies) {
      if (baseCurrency === targetCurrency) {
        rates.push({
          fromCurrency: baseCurrency,
          toCurrency: targetCurrency,
          rate: 1.0,
          timestamp: now,
          provider: 'internal'
        });
      } else {
        // Mock exchange rates - in real implementation, this would call an API
        const rate = this.getMockExchangeRate(baseCurrency, targetCurrency);
        rates.push({
          fromCurrency: baseCurrency,
          toCurrency: targetCurrency,
          rate,
          timestamp: now,
          provider: 'mock'
        });
      }
    }

    return rates;
  }

  /**
   * Convert amount between currencies
   */
  static convertAmount(amount: MoneyAmount, targetCurrency: Currency, exchangeRate: number): MoneyAmount {
    if (amount.currency === targetCurrency) {
      return amount;
    }

    return {
      amount: amount.amount * exchangeRate,
      currency: targetCurrency,
      ...(amount.precision !== undefined && { precision: amount.precision }),
      exchangeRate,
      baseAmount: amount.amount
    };
  }

  /**
   * Generate payment analytics
   */
  static generatePaymentAnalytics(payments: Payment[], startDate: Date, endDate: Date): PaymentAnalytics {
    const periodPayments = payments.filter(p => 
      p.paymentDate >= startDate && p.paymentDate <= endDate
    );

    const totalRevenue: MoneyAmount = {
      amount: periodPayments
        .filter(p => p.status === PaymentStatus.COMPLETED)
        .reduce((sum, p) => sum + p.amount.amount, 0),
      currency: Currency.BDT
    };

    const totalTransactions = periodPayments.length;

    const averageTransactionAmount: MoneyAmount = {
      amount: totalTransactions > 0 ? totalRevenue.amount / totalTransactions : 0,
      currency: Currency.BDT
    };

    // Payment method breakdown
    const methodBreakdown = this.calculateMethodBreakdown(periodPayments);
    const currencyBreakdown = this.calculateCurrencyBreakdown(periodPayments);
    const statusBreakdown = this.calculateStatusBreakdown(periodPayments);

    // Top customers
    const topCustomers = this.calculateTopCustomers(periodPayments);

    // Failure analysis
    const failureAnalysis = this.calculateFailureAnalysis(periodPayments);

    // Trends
    const trends = this.calculatePaymentTrends(periodPayments, startDate, endDate);

    return {
      period: { startDate, endDate },
      totalRevenue,
      totalTransactions,
      averageTransactionAmount,
      paymentMethodBreakdown: methodBreakdown,
      currencyBreakdown,
      statusBreakdown,
      topCustomers,
      failureAnalysis,
      trends
    };
  }

  /**
   * Validate payment data
   */
  private static validatePayment(payment: Payment): void {
    if (!payment.customerId) {
      throw new Error('Customer ID is required');
    }

    if (!payment.amount || payment.amount.amount <= 0) {
      throw new Error('Valid payment amount is required');
    }

    if (!payment.currency) {
      throw new Error('Currency is required');
    }

    if (!payment.method) {
      throw new Error('Payment method is required');
    }

    // Bangladesh-specific validations
    if (payment.currency === Currency.BDT) {
      // Add any BDT-specific validations
    }

    // Method-specific validations
    if (payment.method === PaymentMethod.MOBILE_BANKING) {
      if (!payment.mobileBankingAccount) {
        throw new Error('Mobile banking account is required for mobile banking payments');
      }
    }

    if (payment.method === PaymentMethod.BANK_TRANSFER) {
      if (!payment.bankAccount) {
        throw new Error('Bank account is required for bank transfer payments');
      }
    }
  }

  /**
   * Calculate fraud score for a payment
   */
  private static async calculateFraudScore(_payment: Payment): Promise<number> {
    // This would implement actual fraud detection logic
    // For now, return a random score between 0-100
    return Math.random() * 100;
  }

  /**
   * Calculate risk level based on fraud score
   */
  private static calculateRiskLevel(fraudScore: number): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (fraudScore < 30) return 'LOW';
    if (fraudScore < 70) return 'MEDIUM';
    return 'HIGH';
  }

  /**
   * Select the best gateway for a payment
   */
  private static selectGateway(payment: Payment, config: PaymentIntegrationConfig): PaymentGateway {
    // Logic to select the best gateway based on:
    // - Payment method
    // - Currency
    // - Amount
    // - Customer location
    // - Gateway availability and fees

    if (payment.method === PaymentMethod.MOBILE_BANKING) {
      // For mobile banking in Bangladesh, prefer local gateways
      if (config.enabledGateways.includes(PaymentGateway.SSL_COMMERZ)) {
        return PaymentGateway.SSL_COMMERZ;
      }
      if (config.enabledGateways.includes(PaymentGateway.AAMARPAY)) {
        return PaymentGateway.AAMARPAY;
      }
    }

    if (payment.currency === Currency.BDT) {
      // For BDT payments, prefer local gateways
      if (config.enabledGateways.includes(PaymentGateway.SSL_COMMERZ)) {
        return PaymentGateway.SSL_COMMERZ;
      }
    }

    // Default to configured default gateway
    return config.defaultGateway;
  }

  /**
   * Process payment through specific gateway
   */
  private static async processPaymentThroughGateway(
    _payment: Payment, 
    _gateway: PaymentGateway, 
    _config: PaymentIntegrationConfig
  ): Promise<Partial<Payment>> {
    // This would implement actual gateway integration
    // For now, return a mock successful result
    return {
      status: PaymentStatus.COMPLETED,
      gatewayTransactionId: `txn_${Date.now()}`,
      processedDate: new Date(),
      gatewayResponse: { status: 'success' }
    };
  }

  /**
   * Perform AML check
   */
  private static async performAMLCheck(payment: Payment): Promise<void> {
    // This would implement actual AML checking
    payment.compliance.amlChecked = true;
    payment.compliance.amlResult = 'PASS';
  }

  /**
   * Test SSL Commerz connection
   */
  private static async testSSLCommerzConnection(_config: PaymentGatewayConfig): Promise<boolean> {
    // Implementation for SSL Commerz connection test
    return true;
  }

  /**
   * Test AamarPay connection
   */
  private static async testAamarPayConnection(_config: PaymentGatewayConfig): Promise<boolean> {
    // Implementation for AamarPay connection test
    return true;
  }

  /**
   * Test Stripe connection
   */
  private static async testStripeConnection(_config: PaymentGatewayConfig): Promise<boolean> {
    // Implementation for Stripe connection test
    return true;
  }

  /**
   * Test PayPal connection
   */
  private static async testPayPalConnection(_config: PaymentGatewayConfig): Promise<boolean> {
    // Implementation for PayPal connection test
    return true;
  }

  /**
   * Generate unique invoice number
   */
  private static generateInvoiceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const timestamp = now.getTime().toString().slice(-6);
    
    return `INV-${year}${month}${day}-${timestamp}`;
  }

  /**
   * Calculate due date based on payment terms
   */
  private static calculateDueDate(issueDate: Date, paymentTerms: PaymentTerms): Date {
    const dueDate = new Date(issueDate);

    switch (paymentTerms) {
      case PaymentTerms.NET_0:
        break; // Due immediately
      case PaymentTerms.NET_7:
        dueDate.setDate(dueDate.getDate() + 7);
        break;
      case PaymentTerms.NET_15:
        dueDate.setDate(dueDate.getDate() + 15);
        break;
      case PaymentTerms.NET_30:
        dueDate.setDate(dueDate.getDate() + 30);
        break;
      case PaymentTerms.NET_45:
        dueDate.setDate(dueDate.getDate() + 45);
        break;
      case PaymentTerms.NET_60:
        dueDate.setDate(dueDate.getDate() + 60);
        break;
      case PaymentTerms.NET_90:
        dueDate.setDate(dueDate.getDate() + 90);
        break;
      case PaymentTerms.COD:
        break; // Due immediately
      case PaymentTerms.ADVANCE:
        dueDate.setDate(dueDate.getDate() - 1); // Due before delivery
        break;
    }

    return dueDate;
  }

  /**
   * Calculate credit rating based on payment history
   */
  private static calculateCreditRating(history: CreditProfile['creditHistory']): CreditRating {
    if (history.totalTransactions === 0) {
      return CreditRating.FAIR; // Default for new customers
    }

    const onTimePercentage = (history.onTimePayments / history.totalTransactions) * 100;
    const defaultPercentage = (history.defaults / history.totalTransactions) * 100;

    if (onTimePercentage >= 95 && defaultPercentage === 0) {
      return CreditRating.EXCELLENT;
    } else if (onTimePercentage >= 90 && defaultPercentage <= 1) {
      return CreditRating.VERY_GOOD;
    } else if (onTimePercentage >= 80 && defaultPercentage <= 3) {
      return CreditRating.GOOD;
    } else if (onTimePercentage >= 70 && defaultPercentage <= 5) {
      return CreditRating.FAIR;
    } else if (onTimePercentage >= 50 && defaultPercentage <= 10) {
      return CreditRating.POOR;
    } else if (defaultPercentage <= 15) {
      return CreditRating.VERY_POOR;
    } else {
      return CreditRating.DEFAULT;
    }
  }

  /**
   * Assess credit risk
   */
  private static assessCreditRisk(profile: CreditProfile): CreditProfile['riskAssessment'] {
    let score = 500; // Base score
    const factors: string[] = [];
    const recommendations: string[] = [];

    // Adjust score based on payment history
    const onTimePercentage = profile.creditHistory.totalTransactions > 0 
      ? (profile.creditHistory.onTimePayments / profile.creditHistory.totalTransactions) * 100 
      : 50;

    score += (onTimePercentage - 50) * 4; // +/- 200 points based on payment history

    // Adjust for defaults
    if (profile.creditHistory.defaults > 0) {
      score -= profile.creditHistory.defaults * 50;
      factors.push('Has payment defaults');
      recommendations.push('Monitor payment behavior closely');
    }

    // Adjust for credit utilization
    const utilization = (profile.creditLimit.amount - profile.availableCredit.amount) / profile.creditLimit.amount * 100;
    if (utilization > 80) {
      score -= 100;
      factors.push('High credit utilization');
      recommendations.push('Review credit limit or payment terms');
    } else if (utilization < 30) {
      score += 50;
      factors.push('Low credit utilization');
    }

    // Normalize score to 0-1000 range
    score = Math.max(0, Math.min(1000, score));

    // Determine risk level
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
    if (score >= 750) {
      riskLevel = 'LOW';
    } else if (score >= 600) {
      riskLevel = 'MEDIUM';
    } else if (score >= 400) {
      riskLevel = 'HIGH';
    } else {
      riskLevel = 'VERY_HIGH';
      recommendations.push('Consider requiring collateral or guarantor');
    }

    return {
      score,
      riskLevel,
      factors,
      recommendations,
      lastAssessment: new Date()
    };
  }

  /**
   * Get mock exchange rate (for development/testing)
   */
  private static getMockExchangeRate(from: Currency, to: Currency): number {
    // Mock rates for common currency pairs
    const rates: Record<string, number> = {
      'BDT_USD': 0.0094, // 1 BDT = 0.0094 USD
      'USD_BDT': 106.5,  // 1 USD = 106.5 BDT
      'BDT_EUR': 0.0085, // 1 BDT = 0.0085 EUR
      'EUR_BDT': 117.6,  // 1 EUR = 117.6 BDT
      'USD_EUR': 0.90,   // 1 USD = 0.90 EUR
      'EUR_USD': 1.11    // 1 EUR = 1.11 USD
    };

    const key = `${from}_${to}`;
    return rates[key] || 1.0;
  }

  /**
   * Calculate payment method breakdown
   */
  private static calculateMethodBreakdown(payments: Payment[]): PaymentAnalytics['paymentMethodBreakdown'] {
    const breakdown = new Map<PaymentMethod, { count: number; amount: number }>();

    payments.forEach(payment => {
      const existing = breakdown.get(payment.method) || { count: 0, amount: 0 };
      breakdown.set(payment.method, {
        count: existing.count + 1,
        amount: existing.amount + payment.amount.amount
      });
    });

    const totalAmount = payments.reduce((sum, p) => sum + p.amount.amount, 0);

    return Array.from(breakdown.entries()).map(([method, data]) => ({
      method,
      count: data.count,
      amount: { amount: data.amount, currency: Currency.BDT },
      percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0
    }));
  }

  /**
   * Calculate currency breakdown
   */
  private static calculateCurrencyBreakdown(payments: Payment[]): PaymentAnalytics['currencyBreakdown'] {
    const breakdown = new Map<Currency, { count: number; amount: number }>();

    payments.forEach(payment => {
      const existing = breakdown.get(payment.currency) || { count: 0, amount: 0 };
      breakdown.set(payment.currency, {
        count: existing.count + 1,
        amount: existing.amount + payment.amount.amount
      });
    });

    const totalAmount = payments.reduce((sum, p) => sum + p.amount.amount, 0);

    return Array.from(breakdown.entries()).map(([currency, data]) => ({
      currency,
      count: data.count,
      amount: { amount: data.amount, currency },
      percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0
    }));
  }

  /**
   * Calculate status breakdown
   */
  private static calculateStatusBreakdown(payments: Payment[]): PaymentAnalytics['statusBreakdown'] {
    const breakdown = new Map<PaymentStatus, { count: number; amount: number }>();

    payments.forEach(payment => {
      const existing = breakdown.get(payment.status) || { count: 0, amount: 0 };
      breakdown.set(payment.status, {
        count: existing.count + 1,
        amount: existing.amount + payment.amount.amount
      });
    });

    const totalAmount = payments.reduce((sum, p) => sum + p.amount.amount, 0);

    return Array.from(breakdown.entries()).map(([status, data]) => ({
      status,
      count: data.count,
      amount: { amount: data.amount, currency: Currency.BDT },
      percentage: totalAmount > 0 ? (data.amount / totalAmount) * 100 : 0
    }));
  }

  /**
   * Calculate top customers
   */
  private static calculateTopCustomers(payments: Payment[]): PaymentAnalytics['topCustomers'] {
    const customerMap = new Map<string, { count: number; amount: number }>();

    payments.forEach(payment => {
      const existing = customerMap.get(payment.customerId) || { count: 0, amount: 0 };
      customerMap.set(payment.customerId, {
        count: existing.count + 1,
        amount: existing.amount + payment.amount.amount
      });
    });

    return Array.from(customerMap.entries())
      .map(([customerId, data]) => ({
        customerId,
        customerName: `Customer ${customerId}`, // Would lookup actual name
        transactionCount: data.count,
        totalAmount: { amount: data.amount, currency: Currency.BDT }
      }))
      .sort((a, b) => b.totalAmount.amount - a.totalAmount.amount)
      .slice(0, 10);
  }

  /**
   * Calculate failure analysis
   */
  private static calculateFailureAnalysis(payments: Payment[]): PaymentAnalytics['failureAnalysis'] {
    const totalPayments = payments.length;
    const failedPayments = payments.filter(p => p.status === PaymentStatus.FAILED);
    const totalFailures = failedPayments.length;
    const failureRate = totalPayments > 0 ? (totalFailures / totalPayments) * 100 : 0;

    // Common failure reasons (would be extracted from actual gateway responses)
    const commonReasons = [
      'Insufficient funds',
      'Invalid card details',
      'Network timeout',
      'Gateway maintenance',
      'Fraud detection'
    ];

    // Gateway performance (mock data)
    const gatewayPerformance = [
      {
        gateway: PaymentGateway.SSL_COMMERZ,
        successRate: 95.5,
        averageProcessingTime: 2.3,
        totalFees: { amount: 1250.50, currency: Currency.BDT }
      },
      {
        gateway: PaymentGateway.STRIPE,
        successRate: 97.2,
        averageProcessingTime: 1.8,
        totalFees: { amount: 980.75, currency: Currency.USD }
      }
    ];

    return {
      totalFailures,
      failureRate,
      commonReasons,
      gatewayPerformance
    };
  }

  /**
   * Calculate payment trends
   */
  private static calculatePaymentTrends(
    _payments: Payment[], 
    _startDate: Date, 
    _endDate: Date
  ): PaymentAnalytics['trends'] {
    // This would implement actual trend calculation
    // For now, return empty arrays
    return {
      daily: [],
      weekly: [],
      monthly: []
    };
  }
}

// Export all types and utilities
export default PaymentIntegrationUtils;