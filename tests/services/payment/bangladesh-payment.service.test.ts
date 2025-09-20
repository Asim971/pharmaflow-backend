import { BangladeshPaymentService, PaymentRequest } from '../../../src/services/payment/bangladesh-payment.service';
import axios from 'axios';

// Mock dependencies
jest.mock('axios');
const mockedAxios = axios as any;

// Add Jest types
declare const jest: any;
declare const describe: any;
declare const it: any;
declare const expect: any;
declare const beforeEach: any;

describe('BangladeshPaymentService', () => {
  let service: BangladeshPaymentService;
  const mockSSLCommerzConfig = {
    storeId: 'test_store',
    storePassword: 'test_password',
    apiUrl: 'https://sandbox.sslcommerz.com'
  };

  const mockBKashConfig = {
    appKey: 'test_app_key',
    appSecret: 'test_app_secret',
    apiUrl: 'https://checkout.sandbox.bka.sh',
    createPaymentUrl: '/v1.2.0-beta/checkout/payment/create',
    executePaymentUrl: '/v1.2.0-beta/checkout/payment/execute'
  };

  const mockNagadConfig = {
    merchantId: 'test_merchant',
    apiUrl: 'https://api-sandbox.nagad.com'
  };

  const mockPaymentRequest: PaymentRequest = {
    amount: 1000,
    currency: 'BDT',
    orderId: 'ORD123456',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    customerPhone: '01712345678',
    description: 'Pharmaceutical Order',
    successUrl: 'https://example.com/success',
    failUrl: 'https://example.com/fail',
    cancelUrl: 'https://example.com/cancel'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BangladeshPaymentService(
      mockSSLCommerzConfig,
      mockBKashConfig,
      mockNagadConfig
    );
  });

  describe('initiateSSLCommerzPayment', () => {
    it('should successfully initiate SSLCommerz payment', async () => {
      const mockResponse = {
        data: {
          status: 'SUCCESS',
          sessionkey: 'session123',
          GatewayPageURL: 'https://gateway.sslcommerz.com'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateSSLCommerzPayment(mockPaymentRequest);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://sandbox.sslcommerz.com/gwprocess/v4/api.php',
        expect.objectContaining({
          store_id: 'test_store',
          store_passwd: 'test_password',
          total_amount: '1000',
          currency: 'BDT',
          tran_id: 'ORD123456'
        }),
        expect.any(Object)
      );

      expect(result).toEqual({
        success: true,
        paymentId: 'session123',
        gatewayUrl: 'https://gateway.sslcommerz.com',
        transactionId: 'ORD123456'
      });
    });

    it('should handle SSLCommerz payment initiation failure', async () => {
      const mockResponse = {
        data: {
          status: 'FAILED',
          failedreason: 'Invalid credentials'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateSSLCommerzPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
    });

    it('should handle SSLCommerz API errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network error'));

      const result = await service.initiateSSLCommerzPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('SSLCommerz payment error: Network error');
    });
  });

  describe('initiateBKashPayment', () => {
    it('should successfully initiate bKash payment', async () => {
      const mockResponse = {
        data: {
          paymentID: 'BK123456',
          bkashURL: 'https://checkout.bkash.com'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateBKashPayment(mockPaymentRequest);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://checkout.sandbox.bka.sh/v1.2.0-beta/checkout/payment/create',
        expect.objectContaining({
          app_key: 'test_app_key',
          app_secret: 'test_app_secret',
          total_amount: '1000',
          currency: 'BDT',
          tran_id: 'ORD123456'
        })
      );

      expect(result).toEqual({
        success: true,
        paymentId: 'BK123456',
        gatewayUrl: 'https://checkout.bkash.com',
        transactionId: 'ORD123456'
      });
    });

    it('should handle bKash payment creation failure', async () => {
      const mockResponse = {
        data: {}
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateBKashPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toBe('bKash payment creation failed');
    });

    it('should handle bKash API errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('API timeout'));

      const result = await service.initiateBKashPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('bKash payment error: API timeout');
    });
  });

  describe('initiateNagadPayment', () => {
    it('should successfully initiate Nagad payment', async () => {
      const mockResponse = {
        data: {
          sensitiveData: 'encrypted_data',
          signature: 'signature123',
          paymentID: 'NAGAD123',
          callBackUrl: 'https://nagad.com/pay'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateNagadPayment(mockPaymentRequest);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://api-sandbox.nagad.com/api/dfs/check-out/initialize/test_merchant/ORD123456',
        expect.objectContaining({
          accountNumber: '01712345678',
          merchantId: 'test_merchant',
          orderId: 'ORD123456',
          amount: '1000'
        })
      );

      expect(result).toEqual({
        success: true,
        paymentId: 'NAGAD123',
        gatewayUrl: 'https://nagad.com/pay',
        transactionId: 'ORD123456'
      });
    });

    it('should handle Nagad payment initiation failure', async () => {
      const mockResponse = {
        data: {}
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.initiateNagadPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Nagad payment initiation failed');
    });

    it('should handle Nagad API errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Connection failed'));

      const result = await service.initiateNagadPayment(mockPaymentRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Nagad payment error: Connection failed');
    });
  });

  describe('verifySSLCommerzPayment', () => {
    it('should successfully verify SSLCommerz payment', async () => {
      const mockResponse = {
        data: {
          status: 'VALID',
          tran_id: 'ORD123456',
          amount: '1000',
          currency: 'BDT'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.verifySSLCommerzPayment('ORD123456');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php',
        expect.objectContaining({
          store_id: 'test_store',
          store_passwd: 'test_password',
          tran_id: 'ORD123456'
        })
      );

      expect(result).toEqual({
        verified: true,
        transactionId: 'ORD123456',
        amount: '1000',
        currency: 'BDT',
        status: 'VALID'
      });
    });

    it('should handle invalid SSLCommerz payment', async () => {
      const mockResponse = {
        data: {
          status: 'INVALID',
          tran_id: 'ORD123456'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.verifySSLCommerzPayment('ORD123456');

      expect(result.verified).toBe(false);
      expect(result.status).toBe('INVALID');
    });

    it('should throw error on SSLCommerz verification API failure', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Verification failed'));

      await expect(service.verifySSLCommerzPayment('ORD123456'))
        .rejects
        .toThrow('SSLCommerz verification failed: Verification failed');
    });
  });

  describe('verifyBKashPayment', () => {
    it('should successfully verify bKash payment', async () => {
      const mockResponse = {
        data: {
          statusCode: '0000',
          trxID: 'BKTRX123',
          amount: '1000',
          statusMessage: 'Successful'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.verifyBKashPayment('BK123456');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://checkout.sandbox.bka.sh/v1.2.0-beta/checkout/payment/execute',
        expect.objectContaining({
          app_key: 'test_app_key',
          app_secret: 'test_app_secret',
          paymentID: 'BK123456'
        })
      );

      expect(result).toEqual({
        verified: true,
        transactionId: 'BKTRX123',
        amount: '1000',
        status: 'Successful'
      });
    });

    it('should handle failed bKash payment verification', async () => {
      const mockResponse = {
        data: {
          statusCode: '9999',
          statusMessage: 'Payment failed'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.verifyBKashPayment('BK123456');

      expect(result.verified).toBe(false);
      expect(result.status).toBe('Payment failed');
    });

    it('should throw error on bKash verification API failure', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network timeout'));

      await expect(service.verifyBKashPayment('BK123456'))
        .rejects
        .toThrow('bKash verification failed: Network timeout');
    });
  });

  describe('getAvailablePaymentMethods', () => {
    it('should return all available payment methods', () => {
      const methods = service.getAvailablePaymentMethods();

      expect(methods).toEqual(['sslcommerz', 'bkash', 'nagad', 'cash', 'card']);
    });
  });

  describe('calculatePaymentFee', () => {
    it('should calculate SSLCommerz payment fee correctly', () => {
      const fee = service.calculatePaymentFee(1000, 'sslcommerz');

      expect(fee).toBe(15); // 1.5% of 1000
    });

    it('should calculate bKash payment fee correctly', () => {
      const fee = service.calculatePaymentFee(1000, 'bkash');

      expect(fee).toBe(12); // 1.2% of 1000
    });

    it('should calculate Nagad payment fee correctly', () => {
      const fee = service.calculatePaymentFee(1000, 'nagad');

      expect(fee).toBe(10); // 1.0% of 1000
    });

    it('should calculate card payment fee correctly', () => {
      const fee = service.calculatePaymentFee(1000, 'card');

      expect(fee).toBe(20); // 2.0% of 1000
    });

    it('should return zero fee for cash payments', () => {
      const fee = service.calculatePaymentFee(1000, 'cash');

      expect(fee).toBe(0);
    });

    it('should return zero fee for unknown payment methods', () => {
      const fee = service.calculatePaymentFee(1000, 'unknown');

      expect(fee).toBe(0);
    });
  });
});