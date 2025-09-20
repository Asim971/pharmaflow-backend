import { BangladeshSMSService, SMSMessage } from '../../../src/services/sms/bangladesh-sms.service';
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

describe('BangladeshSMSService', () => {
  let service: BangladeshSMSService;
  const mockConfig = {
    apiKey: 'test_api_key',
    apiUrl: 'https://api.sslwireless.com',
    senderId: 'PHARMA',
    provider: 'sslwireless' as const
  };

  const mockSMSMessage: SMSMessage = {
    to: '01712345678',
    message: 'Test message',
    senderId: 'TEST',
    priority: 'normal'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BangladeshSMSService(mockConfig);
  });

  describe('sendSMS', () => {
    it('should successfully send SMS', async () => {
      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'MSG123456',
          cost: 0.25
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.sendSMS(mockSMSMessage);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://api.sslwireless.com/send-sms',
        expect.objectContaining({
          api_key: 'test_api_key',
          senderid: 'TEST',
          to: '881712345678',
          message: 'Test message',
          priority: 'normal'
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test_api_key'
          }),
          timeout: 30000
        })
      );

      expect(result).toEqual({
        success: true,
        messageId: 'MSG123456',
        status: 'success',
        cost: 0.25
      });
    });

    it('should handle SMS sending failure', async () => {
      const mockResponse = {
        data: {
          status: 'failed',
          message: 'Invalid number'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.sendSMS(mockSMSMessage);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid number');
    });

    it('should handle invalid Bangladesh phone number', async () => {
      const invalidMessage = { ...mockSMSMessage, to: '123456789' };

      const result = await service.sendSMS(invalidMessage);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid Bangladesh phone number format');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('should handle API errors', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network timeout'));

      const result = await service.sendSMS(mockSMSMessage);

      expect(result.success).toBe(false);
      expect(result.error).toContain('SMS service error: Network timeout');
    });

    it('should use default sender ID when not provided', async () => {
      const messageWithoutSenderId = { ...mockSMSMessage };
      delete messageWithoutSenderId.senderId;

      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'MSG123456'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      await service.sendSMS(messageWithoutSenderId);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          senderid: 'PHARMA'
        }),
        expect.any(Object)
      );
    });
  });

  describe('sendBulkSMS', () => {
    it('should send bulk SMS in batches', async () => {
      const messages = Array(15).fill(null).map((_, i) => ({
        ...mockSMSMessage,
        to: `0171234567${i % 10}`,
        message: `Message ${i}`
      }));

      const mockResponse = {
        data: {
          status: 'success',
          message_id: `MSG${Date.now()}`,
          cost: 0.25
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const results = await service.sendBulkSMS(messages);

      expect(results).toHaveLength(15);
      expect(results.every(r => r.success)).toBe(true);
      expect(mockedAxios.post).toHaveBeenCalledTimes(15);
    });

    it('should handle mixed success and failure in bulk SMS', async () => {
      const messages = [
        { ...mockSMSMessage, to: '01712345678' },
        { ...mockSMSMessage, to: 'invalid' }
      ];

      const mockSuccessResponse = {
        data: {
          status: 'success',
          message_id: 'MSG123',
          cost: 0.25
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockSuccessResponse);

      const results = await service.sendBulkSMS(messages);

      expect(results).toHaveLength(2);
      expect(results[0]?.success).toBe(true);
      expect(results[1]?.success).toBe(false);
      expect(results[1]?.error).toBe('Invalid Bangladesh phone number format');
    });
  });

  describe('sendOTP', () => {
    it('should send OTP SMS with correct format', async () => {
      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'OTP123456'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.sendOTP('01712345678', '123456');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          message: 'Your verification code is: 123456. Valid for 5 minutes.',
          priority: 'high'
        }),
        expect.any(Object)
      );

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('OTP123456');
    });
  });

  describe('sendAppointmentReminder', () => {
    it('should send appointment reminder with correct format', async () => {
      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'APPT123456'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.sendAppointmentReminder(
        '01712345678',
        'John Doe',
        'Dr. Smith',
        '2024-01-15',
        '10:00 AM'
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          message: 'Dear John Doe, your appointment with Dr. Dr. Smith is scheduled for 2024-01-15 at 10:00 AM. Please arrive 15 minutes early.',
          priority: 'normal'
        }),
        expect.any(Object)
      );

      expect(result.success).toBe(true);
    });
  });

  describe('sendPrescriptionReminder', () => {
    it('should send prescription reminder with correct format', async () => {
      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'RX123456'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await service.sendPrescriptionReminder(
        '01712345678',
        'Paracetamol',
        '500mg',
        'twice daily'
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          message: 'Reminder: Take Paracetamol - 500mg, twice daily.',
          priority: 'normal'
        }),
        expect.any(Object)
      );

      expect(result.success).toBe(true);
    });
  });

  describe('sendPromotionalSMS', () => {
    it('should send promotional SMS to multiple recipients', async () => {
      const phoneNumbers = ['01712345678', '01812345678', '01912345678'];
      const mockResponse = {
        data: {
          status: 'success',
          message_id: 'PROMO123',
          cost: 0.25
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const results = await service.sendPromotionalSMS(
        phoneNumbers,
        'Free Health Checkup',
        '20%'
      );

      expect(results).toHaveLength(3);
      expect(results.every(r => r.success)).toBe(true);
      expect(mockedAxios.post).toHaveBeenCalledTimes(3);
    });
  });

  describe('checkDeliveryStatus', () => {
    it('should successfully check delivery status', async () => {
      const mockResponse = {
        data: {
          status: 'delivered',
          delivered_at: '2024-01-15T10:30:00Z'
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.checkDeliveryStatus('MSG123456');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://api.sslwireless.com/delivery-status/MSG123456',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test_api_key'
          })
        })
      );

      expect(result).toEqual({
        messageId: 'MSG123456',
        status: 'delivered',
        deliveredAt: '2024-01-15T10:30:00Z',
        error: undefined
      });
    });

    it('should throw error on delivery status check failure', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Status check failed'));

      await expect(service.checkDeliveryStatus('MSG123456'))
        .rejects
        .toThrow('Delivery status check failed: Status check failed');
    });
  });

  describe('getBalance', () => {
    it('should successfully get SMS balance', async () => {
      const mockResponse = {
        data: {
          balance: 1000,
          currency: 'BDT'
        }
      };

      mockedAxios.get.mockResolvedValue(mockResponse);

      const result = await service.getBalance();

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://api.sslwireless.com/balance',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer test_api_key'
          })
        })
      );

      expect(result).toEqual({
        balance: 1000,
        currency: 'BDT',
        lastUpdated: expect.any(Date)
      });
    });

    it('should throw error on balance check failure', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Balance check failed'));

      await expect(service.getBalance())
        .rejects
        .toThrow('Balance check failed: Balance check failed');
    });
  });

  describe('getSupportedOperators', () => {
    it('should return unique list of supported operators', () => {
      const operators = service.getSupportedOperators();

      expect(operators).toEqual(['grameenphone', 'banglalink', 'airtel', 'teletalk']);
      expect(operators).toHaveLength(4);
    });
  });

  describe('calculateCost', () => {
    it('should calculate cost for ASCII message with Grameenphone', () => {
      const cost = service.calculateCost('Hello World', 'grameenphone');

      expect(cost).toBe(0.25); // base cost
    });

    it('should calculate cost for Unicode message with Banglalink', () => {
      const cost = service.calculateCost('আমার নাম', 'banglalink');

      expect(cost).toBe(0.25 * 1.5 * 1.1); // base * unicode * operator multiplier
    });

    it('should calculate cost for ASCII message with Airtel', () => {
      const cost = service.calculateCost('Test message', 'airtel');

      expect(cost).toBe(0.25 * 1.2); // base * operator multiplier
    });

    it('should calculate cost for unknown operator', () => {
      const cost = service.calculateCost('Test', 'unknown');

      expect(cost).toBe(0.25); // base cost only
    });
  });

  describe('phone number validation and formatting', () => {
    it('should validate correct Bangladesh phone numbers', () => {
      const validNumbers = [
        '01712345678',
        '+8801712345678',
        '8801712345678',
        '01312345678',
        '01812345678',
        '01912345678'
      ];

      // Access private method through type assertion
      const serviceInstance = service as any;

      validNumbers.forEach(number => {
        expect(serviceInstance.isValidBangladeshNumber(number)).toBe(true);
      });
    });

    it('should reject invalid Bangladesh phone numbers', () => {
      const invalidNumbers = [
        '123456789',
        '0171234567890', // too long
        '0171234567', // too short
        '02712345678', // invalid prefix
        'abc12345678'
      ];

      const serviceInstance = service as any;

      invalidNumbers.forEach(number => {
        expect(serviceInstance.isValidBangladeshNumber(number)).toBe(false);
      });
    });

    it('should format phone numbers correctly', () => {
      const testCases = [
        { input: '01712345678', expected: '881712345678' },
        { input: '+8801712345678', expected: '8801712345678' },
        { input: '8801712345678', expected: '8801712345678' }
      ];

      const serviceInstance = service as any;

      testCases.forEach(({ input, expected }) => {
        expect(serviceInstance.formatPhoneNumber(input)).toBe(expected);
      });
    });
  });
});