import axios from 'axios';

export interface SMSMessage {
  to: string;
  message: string;
  senderId?: string;
  priority?: 'low' | 'normal' | 'high';
}

export interface SMSResponse {
  success: boolean;
  messageId?: string;
  status?: string;
  error?: string;
  cost?: number;
}

export interface SMSConfig {
  apiKey: string;
  apiUrl: string;
  senderId: string;
  provider: 'sslwireless' | 'teletalk' | 'grameenphone' | 'banglalink' | 'airtel';
}

export class BangladeshSMSService {
  private config: SMSConfig;
  private operatorCodes: { [key: string]: string } = {
    '017': 'grameenphone',
    '018': 'grameenphone',
    '019': 'banglalink',
    '014': 'banglalink',
    '016': 'airtel',
    '015': 'teletalk',
    '013': 'grameenphone',
    '011': 'grameenphone'
  };

  constructor(config: SMSConfig) {
    this.config = config;
  }

  // Send SMS using configured provider
  async sendSMS(message: SMSMessage): Promise<SMSResponse> {
    try {
      // Validate phone number format
      if (!this.isValidBangladeshNumber(message.to)) {
        return {
          success: false,
          error: 'Invalid Bangladesh phone number format'
        };
      }

      // Detect operator for routing
      // Detect operator for future routing optimization
      // const operator = this.detectOperator(message.to);
      // Get operator configuration for routing optimization
      // const routingConfig = this.getOperatorConfig(operator);

      const payload = {
        api_key: this.config.apiKey,
        senderid: message.senderId || this.config.senderId,
        to: this.formatPhoneNumber(message.to),
        message: message.message,
        priority: message.priority || 'normal'
      };

      const response = await axios.post(
        `${this.config.apiUrl}/send-sms`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          timeout: 30000
        }
      );

      if (response.data.status === 'success') {
        return {
          success: true,
          messageId: response.data.message_id,
          status: response.data.status,
          cost: response.data.cost
        };
      } else {
        return {
          success: false,
          error: response.data.message || 'SMS sending failed'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `SMS service error: ${errorMessage}`
      };
    }
  }

  // Send bulk SMS
  async sendBulkSMS(messages: SMSMessage[]): Promise<SMSResponse[]> {
    const results: SMSResponse[] = [];

    // Process in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < messages.length; i += batchSize) {
      const batch = messages.slice(i, i + batchSize);
      const batchPromises = batch.map(msg => this.sendSMS(msg));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Add delay between batches
      if (i + batchSize < messages.length) {
        await this.delay(1000);
      }
    }

    return results;
  }

  // Send OTP SMS
  async sendOTP(phoneNumber: string, otp: string): Promise<SMSResponse> {
    const message = `Your verification code is: ${otp}. Valid for 5 minutes.`;
    return this.sendSMS({
      to: phoneNumber,
      message,
      priority: 'high'
    });
  }

  // Send appointment reminder
  async sendAppointmentReminder(
    phoneNumber: string,
    patientName: string,
    doctorName: string,
    date: string,
    time: string
  ): Promise<SMSResponse> {
    const message = `Dear ${patientName}, your appointment with Dr. ${doctorName} is scheduled for ${date} at ${time}. Please arrive 15 minutes early.`;
    return this.sendSMS({
      to: phoneNumber,
      message,
      priority: 'normal'
    });
  }

  // Send prescription reminder
  async sendPrescriptionReminder(
    phoneNumber: string,
    drugName: string,
    dosage: string,
    frequency: string
  ): Promise<SMSResponse> {
    const message = `Reminder: Take ${drugName} - ${dosage}, ${frequency}.`;
    return this.sendSMS({
      to: phoneNumber,
      message,
      priority: 'normal'
    });
  }

  // Send promotional SMS
  async sendPromotionalSMS(
    phoneNumbers: string[],
    offer: string,
    discount: string
  ): Promise<SMSResponse[]> {
    const message = `Special Offer: ${offer} with ${discount} discount! Limited time only.`;
    const messages = phoneNumbers.map(phone => ({
      to: phone,
      message,
      priority: 'low' as const
    }));

    return this.sendBulkSMS(messages);
  }

  // Check SMS delivery status
  async checkDeliveryStatus(messageId: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.config.apiUrl}/delivery-status/${messageId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        }
      );

      return {
        messageId,
        status: response.data.status,
        deliveredAt: response.data.delivered_at,
        error: response.data.error
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Delivery status check failed: ${errorMessage}`);
    }
  }

  // Get SMS balance
  async getBalance(): Promise<any> {
    try {
      const response = await axios.get(
        `${this.config.apiUrl}/balance`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        }
      );

      return {
        balance: response.data.balance,
        currency: response.data.currency,
        lastUpdated: new Date()
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Balance check failed: ${errorMessage}`);
    }
  }

  // Validate Bangladesh phone number
  private isValidBangladeshNumber(phoneNumber: string): boolean {
    // Remove any non-digit characters
    const cleanNumber = phoneNumber.replace(/\D/g, '');

    // Check if it's a valid Bangladesh mobile number
    const bangladeshMobileRegex = /^(\+880|880|0)?1[3-9]\d{8}$/;
    return bangladeshMobileRegex.test(cleanNumber);
  }


  // Format phone number for API
  private formatPhoneNumber(phoneNumber: string): string {
    // Ensure it starts with country code
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    if (cleanNumber.startsWith('0')) {
      return '88' + cleanNumber.substring(1);
    } else if (!cleanNumber.startsWith('88')) {
      return '88' + cleanNumber;
    }
    return cleanNumber;
  }

  // Utility delay function
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get supported operators
  getSupportedOperators(): string[] {
    return Object.values(this.operatorCodes).filter(
      (operator, index, array) => array.indexOf(operator) === index
    );
  }

  // Calculate SMS cost
  calculateCost(message: string, operator: string): number {
    const baseCost = 0.25; // BDT per SMS
    const unicodeMultiplier = this.isUnicodeMessage(message) ? 1.5 : 1;
    const operatorMultiplier = this.getOperatorMultiplier(operator);

    return baseCost * unicodeMultiplier * operatorMultiplier;
  }

  private isUnicodeMessage(message: string): boolean {
    // Check if message contains non-ASCII characters
    return /[^\x00-\x7F]/.test(message);
  }

  private getOperatorMultiplier(operator: string): number {
    const multipliers = {
      grameenphone: 1.0,
      banglalink: 1.1,
      airtel: 1.2,
      teletalk: 1.0,
      unknown: 1.0
    };

    return (multipliers as any)[operator] || 1.0;
  }
}

export default BangladeshSMSService;