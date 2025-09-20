import axios from 'axios';
import crypto from 'crypto';

export interface PaymentRequest {
  amount: number;
  currency: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
}

export interface PaymentResponse {
  success: boolean;
  paymentId?: string;
  gatewayUrl?: string;
  transactionId?: string;
  error?: string;
}

export interface SSLCommerzConfig {
  storeId: string;
  storePassword: string;
  apiUrl: string;
}

export interface BKashConfig {
  appKey: string;
  appSecret: string;
  apiUrl: string;
  createPaymentUrl: string;
  executePaymentUrl: string;
}

export interface NagadConfig {
  merchantId: string;
  apiUrl: string;
}

export class BangladeshPaymentService {
  private sslcommerz: SSLCommerzConfig;
  private bkash: BKashConfig;
  private nagad: NagadConfig;

  constructor(
    sslcommerzConfig: SSLCommerzConfig,
    bkashConfig: BKashConfig,
    nagadConfig: NagadConfig
  ) {
    this.sslcommerz = sslcommerzConfig;
    this.bkash = bkashConfig;
    this.nagad = nagadConfig;
  }

  // SSLCommerz Payment Gateway
  async initiateSSLCommerzPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      const payload = {
        store_id: this.sslcommerz.storeId,
        store_passwd: this.sslcommerz.storePassword,
        total_amount: request.amount.toString(),
        currency: request.currency,
        tran_id: request.orderId,
        cus_name: request.customerName,
        cus_email: request.customerEmail,
        cus_phone: request.customerPhone,
        cus_add1: 'Dhaka, Bangladesh',
        cus_city: 'Dhaka',
        cus_country: 'Bangladesh',
        product_name: request.description,
        product_category: 'Pharmaceutical',
        product_profile: 'general',
        shipping_method: 'NO',
        ship_name: request.customerName,
        ship_add1: 'Dhaka, Bangladesh',
        ship_city: 'Dhaka',
        ship_country: 'Bangladesh',
        success_url: request.successUrl,
        fail_url: request.failUrl,
        cancel_url: request.cancelUrl,
        value_a: '',
        value_b: '',
        value_c: '',
        value_d: ''
      };

      const response = await axios.post(
        `${this.sslcommerz.apiUrl}/gwprocess/v4/api.php`,
        payload,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      if (response.data.status === 'SUCCESS') {
        return {
          success: true,
          paymentId: response.data.sessionkey,
          gatewayUrl: response.data.GatewayPageURL,
          transactionId: request.orderId
        };
      } else {
        return {
          success: false,
          error: response.data.failedreason || 'SSLCommerz payment initiation failed'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `SSLCommerz payment error: ${errorMessage}`
      };
    }
  }

  // bKash Payment Gateway
  async initiateBKashPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      // First, create payment
      const createPayload = {
        app_key: this.bkash.appKey,
        app_secret: this.bkash.appSecret,
        total_amount: request.amount.toString(),
        currency: request.currency,
        tran_id: request.orderId,
        cus_name: request.customerName,
        cus_email: request.customerEmail,
        cus_phone: request.customerPhone,
        product_name: request.description,
        merchant_invoice_number: request.orderId
      };

      const createResponse = await axios.post(
        `${this.bkash.apiUrl}${this.bkash.createPaymentUrl}`,
        createPayload
      );

      if (createResponse.data.paymentID) {
        return {
          success: true,
          paymentId: createResponse.data.paymentID,
          gatewayUrl: createResponse.data.bkashURL,
          transactionId: request.orderId
        };
      } else {
        return {
          success: false,
          error: 'bKash payment creation failed'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `bKash payment error: ${errorMessage}`
      };
    }
  }

  // Nagad Payment Gateway
  async initiateNagadPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      const timestamp = new Date().toISOString();
      const sensitiveData = {
        merchantId: this.nagad.merchantId,
        orderId: request.orderId,
        amount: request.amount.toString(),
        currencyCode: request.currency,
        datetime: timestamp
      };

      const payload = {
        accountNumber: request.customerPhone,
        merchantId: this.nagad.merchantId,
        orderId: request.orderId,
        amount: request.amount.toString(),
        currencyCode: request.currency,
        datetime: timestamp,
        challenge: this.generateNagadChallenge(sensitiveData)
      };

      const response = await axios.post(
        `${this.nagad.apiUrl}/api/dfs/check-out/initialize/${this.nagad.merchantId}/${request.orderId}`,
        payload
      );

      if (response.data.sensitiveData && response.data.signature) {
        return {
          success: true,
          paymentId: response.data.paymentID,
          gatewayUrl: response.data.callBackUrl,
          transactionId: request.orderId
        };
      } else {
        return {
          success: false,
          error: 'Nagad payment initiation failed'
        };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `Nagad payment error: ${errorMessage}`
      };
    }
  }

  // Verify SSLCommerz Payment
  async verifySSLCommerzPayment(transactionId: string): Promise<any> {
    try {
      const payload = {
        store_id: this.sslcommerz.storeId,
        store_passwd: this.sslcommerz.storePassword,
        tran_id: transactionId
      };

      const response = await axios.post(
        `${this.sslcommerz.apiUrl}/validator/api/validationserverAPI.php`,
        payload
      );

      return {
        verified: response.data.status === 'VALID',
        transactionId: response.data.tran_id,
        amount: response.data.amount,
        currency: response.data.currency,
        status: response.data.status
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`SSLCommerz verification failed: ${errorMessage}`);
    }
  }

  // Verify bKash Payment
  async verifyBKashPayment(paymentId: string): Promise<any> {
    try {
      const payload = {
        app_key: this.bkash.appKey,
        app_secret: this.bkash.appSecret,
        paymentID: paymentId
      };

      const response = await axios.post(
        `${this.bkash.apiUrl}${this.bkash.executePaymentUrl}`,
        payload
      );

      return {
        verified: response.data.statusCode === '0000',
        transactionId: response.data.trxID,
        amount: response.data.amount,
        status: response.data.statusMessage
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`bKash verification failed: ${errorMessage}`);
    }
  }

  // Helper method to generate Nagad challenge
  private generateNagadChallenge(sensitiveData: any): string {
    const dataString = JSON.stringify(sensitiveData);
    return crypto.createHash('sha256').update(dataString).digest('hex');
  }

  // Get available payment methods
  getAvailablePaymentMethods(): string[] {
    return ['sslcommerz', 'bkash', 'nagad', 'cash', 'card'];
  }

  // Calculate payment fees (Bangladesh specific)
  calculatePaymentFee(amount: number, method: string): number {
    const feeRates = {
      sslcommerz: 0.015, // 1.5%
      bkash: 0.012, // 1.2%
      nagad: 0.010, // 1.0%
      cash: 0,
      card: 0.02 // 2.0%
    };

    return amount * ((feeRates as any)[method] || 0);
  }
}

export default BangladeshPaymentService;