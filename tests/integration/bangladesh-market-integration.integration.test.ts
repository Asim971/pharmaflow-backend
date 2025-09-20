/**
 * Bangladesh Market Integration Tests
 * 
 * Integration tests for Bangladesh-specific pharmaceutical market features including
 * payment gateway integration, SMS services, local compliance, and market-specific
 * business logic for the pharmaceutical industry.
 */

import { BangladeshPaymentService, PaymentRequest } from '../../src/services/payment/bangladesh-payment.service';
import { BangladeshSMSService, SMSMessage } from '../../src/services/sms/bangladesh-sms.service';

// Mock services for market functionality that don't exist yet
interface BangladeshMarketService {
  calculateDeliveryZone: (address: any) => Promise<any>;
  validateCustomerData: (data: any) => Promise<any>;
}

interface PharmaceuticalValidationService {
  isValidBangladeshMobile: (phone: string) => boolean;
  isValidBangladeshPostCode: (postCode: string) => boolean;
}

describe('Bangladesh Market Integration', () => {
  let paymentService: BangladeshPaymentService;
  let smsService: BangladeshSMSService;
  let bangladeshMarketService: BangladeshMarketService;
  let validationService: PharmaceuticalValidationService;

  beforeEach(() => {
    // Initialize services with Bangladesh-specific configurations
    paymentService = new BangladeshPaymentService(
      {
        storeId: 'test_store',
        storePassword: 'test_password',
        apiUrl: 'https://sandbox.sslcommerz.com'
      },
      {
        appKey: 'test-app-key',
        appSecret: 'test-app-secret',
        apiUrl: 'https://checkout.sandbox.bka.sh/v1.2.0-beta',
        createPaymentUrl: '/tokenized/checkout/create',
        executePaymentUrl: '/tokenized/checkout/execute'
      },
      {
        merchantId: 'TEST123456',
        apiUrl: 'https://api.mynagad.com:10300/remote-payment-gateway-1.0/api/dfs'
      }
    );

    smsService = new BangladeshSMSService({
      provider: 'sslwireless',
      apiKey: 'test-sms-api-key',
      senderId: 'PHARMA',
      apiUrl: 'https://api.sms.bd/v1'
    });

    // Mock implementations for services that don't exist yet
    bangladeshMarketService = {
      calculateDeliveryZone: jest.fn(),
      validateCustomerData: jest.fn()
    } as any;

    validationService = {
      isValidBangladeshMobile: jest.fn(),
      isValidBangladeshPostCode: jest.fn()
    } as any;

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('bKash Payment Integration', () => {
    test('should process successful bKash payment for prescription order', async () => {
      // Mock bKash API responses for payment initiation
      jest.spyOn(require('axios'), 'post')
        .mockResolvedValueOnce({
          data: {
            paymentID: 'PAY987654321',
            bkashURL: 'https://checkout.sandbox.bka.sh/pay/PAY987654321',
            callbackURL: 'https://pharmaflow.com/callback',
            successCallbackURL: 'https://pharmaflow.com/success',
            amount: '1500.00',
            currency: 'BDT'
          }
        });

      const paymentRequest: PaymentRequest = {
        amount: 1500.00,
        currency: 'BDT',
        orderId: 'ORD-2025-001',
        customerName: 'Ahmed Rahman',
        customerEmail: 'ahmed@example.com',
        customerPhone: '+8801712345678',
        description: 'Prescription medicines payment',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateBKashPayment(paymentRequest);

      expect(result.success).toBe(true);
      expect(result.paymentId).toBe('PAY987654321');
      expect(result.gatewayUrl).toBe('https://checkout.sandbox.bka.sh/pay/PAY987654321');
      expect(result.transactionId).toBe('ORD-2025-001');
    });

    test('should handle bKash payment failure', async () => {
      // Mock bKash API failure
      const mockAxiosError = new Error('Request failed with status code 400');
      jest.spyOn(require('axios'), 'post').mockRejectedValueOnce(mockAxiosError);

      const paymentRequest: PaymentRequest = {
        amount: 5000.00,
        currency: 'BDT',
        orderId: 'ORD-2025-002',
        customerName: 'Fatima Khan',
        customerEmail: 'fatima@example.com',
        customerPhone: '+8801712345678',
        description: 'Large prescription order',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateBKashPayment(paymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('bKash payment error');
    });
  });

  describe('Nagad Payment Integration', () => {
    test('should process successful Nagad payment', async () => {
      // Mock Nagad API responses
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          sensitiveData: 'encrypted-sensitive-data',
          signature: 'signature-hash',
          paymentID: 'PAY-NAGAD-001',
          callBackUrl: 'https://api.mynagad.com/redirect'
        }
      });

      const paymentRequest: PaymentRequest = {
        amount: 2000.00,
        currency: 'BDT',
        orderId: 'ORD-2025-003',
        customerName: 'Rahman Ahmed',
        customerEmail: 'rahman@example.com',
        customerPhone: '+8801812345678',
        description: 'Medicine purchase via Nagad',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateNagadPayment(paymentRequest);

      expect(result.success).toBe(true);
      expect(result.paymentId).toBe('PAY-NAGAD-001');
      expect(result.gatewayUrl).toBe('https://api.mynagad.com/redirect');
    });

    test('should handle Nagad payment error', async () => {
      const mockAxiosError = new Error('Request failed with status code 400');
      jest.spyOn(require('axios'), 'post').mockRejectedValueOnce(mockAxiosError);

      const paymentRequest: PaymentRequest = {
        amount: 3000.00,
        currency: 'BDT',
        orderId: 'ORD-2025-004',
        customerName: 'Fatima Rahman',
        customerEmail: 'fatima@example.com',
        customerPhone: '+8801812345678',
        description: 'Prescription payment',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateNagadPayment(paymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Nagad payment error');
    });
  });

  describe('SSLCommerz Payment Integration', () => {
    test('should process successful SSLCommerz card payment', async () => {
      // Mock SSLCommerz API responses
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'SUCCESS',
          sessionkey: 'SESSION123456789',
          GatewayPageURL: 'https://sandbox.sslcommerz.com/EasyCheckOut/testco'
        }
      });

      const paymentRequest: PaymentRequest = {
        amount: 2500.00,
        currency: 'BDT',
        orderId: 'TXN20250120001',
        customerName: 'Ahmed Rahman',
        customerEmail: 'ahmed.rahman@example.com',
        customerPhone: '+8801912345678',
        description: 'Prescription medicines',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateSSLCommerzPayment(paymentRequest);

      expect(result.success).toBe(true);
      expect(result.paymentId).toBe('SESSION123456789');
      expect(result.gatewayUrl).toBe('https://sandbox.sslcommerz.com/EasyCheckOut/testco');
      expect(result.transactionId).toBe('TXN20250120001');
    });

    test('should handle SSLCommerz initialization failure', async () => {
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'FAILED',
          failedreason: 'Invalid store configuration'
        }
      });

      const paymentRequest: PaymentRequest = {
        amount: 1800.00,
        currency: 'BDT',
        orderId: 'TXN20250120002',
        customerName: 'Fatima Khan',
        customerEmail: 'fatima.khan@example.com',
        customerPhone: '+8801712345678',
        description: 'Medicine order',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      };

      const result = await paymentService.initiateSSLCommerzPayment(paymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid store configuration');
    });
  });

  describe('SMS Service Integration', () => {
    test('should send prescription confirmation SMS in Bengali and English', async () => {
      // Mock SMS API response
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'success',
          message_id: 'MSG20250120001',
          cost: 1.00
        }
      });

      const smsMessage: SMSMessage = {
        to: '+8801712345678',
        message: 'আপনার প্রেসক্রিপশন অর্ডার #ORD-001 নিশ্চিত হয়েছে। Your prescription order #ORD-001 has been confirmed.',
        priority: 'normal'
      };

      const result = await smsService.sendSMS(smsMessage);

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('MSG20250120001');
      expect(result.status).toBe('success');
      expect(result.cost).toBe(1.00);
    });

    test('should send medicine delivery notification SMS', async () => {
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'success',
          message_id: 'MSG20250120002',
          cost: 1.00
        }
      });

      const smsMessage: SMSMessage = {
        to: '+8801812345678',
        message: 'আপনার ওষুধ ডেলিভারি যাচ্ছে। ট্র্যাক: DLV-001 Your medicine delivery is on the way. Track: DLV-001',
        priority: 'normal'
      };

      const result = await smsService.sendSMS(smsMessage);

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('MSG20250120002');
      expect(result.status).toBe('success');
    });

    test('should handle invalid Bangladesh phone number format', async () => {
      const smsMessage: SMSMessage = {
        to: '+880171invalid',
        message: 'Test message'
      };

      const result = await smsService.sendSMS(smsMessage);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid Bangladesh phone number format');
    });

    test('should validate Bangladesh mobile number formats', () => {
      const validNumbers = [
        '+8801712345678',  // Grameenphone
        '+8801812345678',  // Robi
        '+8801912345678',  // Banglalink
        '+8801512345678',  // Teletalk
        '+8801612345678'   // Airtel
      ];

      const invalidNumbers = [
        '+880171234567',   // Too short
        '+88017123456789', // Too long
        '+8802123456789',  // Invalid operator code
        '01712345678',     // Missing country code
        '+8801712345abc'   // Invalid characters
      ];

      validNumbers.forEach(number => {
        expect(validationService.isValidBangladeshMobile(number)).toBe(true);
      });

      invalidNumbers.forEach(number => {
        expect(validationService.isValidBangladeshMobile(number)).toBe(false);
      });
    });
  });

  describe('Bangladesh Market Specific Features', () => {
    test('should calculate appropriate delivery zones for Dhaka', async () => {
      const customerAddress = {
        division: 'Dhaka',
        district: 'Dhaka',
        area: 'Dhanmondi',
        roadNo: '27',
        houseNo: '123',
        postCode: '1209'
      };

      const deliveryZone = await bangladeshMarketService.calculateDeliveryZone(customerAddress);

      expect(deliveryZone.zone).toBe('urban');
      expect(deliveryZone.division).toBe('Dhaka');
      expect(deliveryZone.estimatedDeliveryTime).toBe('2-4 hours');
      expect(deliveryZone.deliveryCharge).toBe(60);
      expect(deliveryZone.currency).toBe('BDT');
      expect(deliveryZone.isExpressAvailable).toBe(true);
    });

    test('should handle rural delivery zone calculation', async () => {
      const customerAddress = {
        division: 'Rangpur',
        district: 'Kurigram',
        area: 'Ulipur',
        village: 'Char Rajibpur',
        postCode: '5640'
      };

      const deliveryZone = await bangladeshMarketService.calculateDeliveryZone(customerAddress);

      expect(deliveryZone.zone).toBe('rural');
      expect(deliveryZone.division).toBe('Rangpur');
      expect(deliveryZone.estimatedDeliveryTime).toBe('3-5 days');
      expect(deliveryZone.deliveryCharge).toBe(120);
      expect(deliveryZone.isExpressAvailable).toBe(false);
    });

    test('should validate Bangladesh postal codes', () => {
      const validPostCodes = ['1000', '1209', '1230', '5640', '9000'];
      const invalidPostCodes = ['999', '10000', 'ABC1', '12345'];

      validPostCodes.forEach(postCode => {
        expect(validationService.isValidBangladeshPostCode(postCode)).toBe(true);
      });

      invalidPostCodes.forEach(postCode => {
        expect(validationService.isValidBangladeshPostCode(postCode)).toBe(false);
      });
    });

    test('should handle Bangla language input for customer data', async () => {
      const customerData = {
        name: 'আহমেদ রহমান',
        nameEnglish: 'Ahmed Rahman',
        address: 'ধানমন্ডি, ঢাকা',
        addressEnglish: 'Dhanmondi, Dhaka',
        phone: '+8801712345678',
        preferredLanguage: 'bangla'
      };

      const validation = await bangladeshMarketService.validateCustomerData(customerData);

      expect(validation.isValid).toBe(true);
      expect(validation.hasBanglaInput).toBe(true);
      expect(validation.hasEnglishTranslation).toBe(true);
      expect(validation.languageSupported).toContain('bangla');
    });
  });

  describe('Integration Workflow Tests', () => {
    test('should complete full prescription order workflow with bKash payment', async () => {
      // Step 1: Create prescription order
      const prescriptionOrder = {
        orderId: 'ORD-2025-100',
        customerId: 'CUST-001',
        customerPhone: '+8801712345678',
        customerName: 'Ahmed Rahman',
        customerEmail: 'ahmed@example.com',
        medicines: [
          { drugCode: 'DRUG-123456', quantity: 2, unitPrice: 500.00 },
          { drugCode: 'DRUG-789012', quantity: 1, unitPrice: 300.00 }
        ],
        totalAmount: 1300.00,
        deliveryAddress: {
          division: 'Dhaka',
          district: 'Dhaka',
          area: 'Gulshan'
        }
      };

      // Step 2: Calculate delivery charge
      jest.spyOn(bangladeshMarketService, 'calculateDeliveryZone').mockResolvedValueOnce({
        zone: 'urban',
        division: 'Dhaka',
        estimatedDeliveryTime: '2-4 hours',
        deliveryCharge: 60,
        currency: 'BDT',
        isExpressAvailable: true
      });

      const deliveryInfo = await bangladeshMarketService.calculateDeliveryZone(prescriptionOrder.deliveryAddress);
      const finalAmount = prescriptionOrder.totalAmount + deliveryInfo.deliveryCharge;

      // Step 3: Process payment via bKash
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          paymentID: 'PAY123456',
          bkashURL: 'https://bkash.test'
        }
      });

      const paymentResult = await paymentService.initiateBKashPayment({
        amount: finalAmount,
        currency: 'BDT',
        orderId: prescriptionOrder.orderId,
        customerName: prescriptionOrder.customerName,
        customerEmail: prescriptionOrder.customerEmail,
        customerPhone: prescriptionOrder.customerPhone,
        description: 'Prescription medicines payment',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      });

      // Step 4: Send confirmation SMS
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'success',
          message_id: 'MSG123456',
          cost: 1.00
        }
      });

      const smsResult = await smsService.sendSMS({
        to: prescriptionOrder.customerPhone,
        message: `আপনার অর্ডার ${prescriptionOrder.orderId} নিশ্চিত হয়েছে। Your order ${prescriptionOrder.orderId} confirmed.`,
        priority: 'normal'
      });

      // Verify complete workflow
      expect(deliveryInfo.zone).toBe('urban');
      expect(finalAmount).toBe(1360.00); // 1300 + 60 delivery
      expect(paymentResult.success).toBe(true);
      expect(paymentResult.paymentId).toBe('PAY123456');
      expect(smsResult.success).toBe(true);
      expect(smsResult.status).toBe('success');
    });

    test('should handle payment failure gracefully with customer notification', async () => {
      const prescriptionOrder = {
        orderId: 'ORD-2025-101',
        customerPhone: '+8801812345678',
        customerName: 'Fatima Khan',
        customerEmail: 'fatima@example.com',
        totalAmount: 2500.00
      };

      // Mock payment failure
      const mockAxiosError = new Error('Payment failed');
      jest.spyOn(require('axios'), 'post').mockRejectedValueOnce(mockAxiosError);

      const paymentResult = await paymentService.initiateBKashPayment({
        amount: prescriptionOrder.totalAmount,
        currency: 'BDT',
        orderId: prescriptionOrder.orderId,
        customerName: prescriptionOrder.customerName,
        customerEmail: prescriptionOrder.customerEmail,
        customerPhone: prescriptionOrder.customerPhone,
        description: 'Prescription payment',
        successUrl: 'https://pharmaflow.com/success',
        failUrl: 'https://pharmaflow.com/failure',
        cancelUrl: 'https://pharmaflow.com/cancel'
      });

      // Send failure notification SMS
      jest.spyOn(require('axios'), 'post').mockResolvedValueOnce({
        data: {
          status: 'success',
          message_id: 'MSG123457',
          cost: 1.00
        }
      });

      const smsResult = await smsService.sendSMS({
        to: prescriptionOrder.customerPhone,
        message: `পেমেন্ট ব্যর্থ অর্ডার ${prescriptionOrder.orderId}। আবার চেষ্টা করুন। Payment failed for order ${prescriptionOrder.orderId}. Please try again.`,
        priority: 'high'
      });

      expect(paymentResult.success).toBe(false);
      expect(paymentResult.error).toContain('bKash payment error');
      expect(smsResult.success).toBe(true);
    });
  });
});