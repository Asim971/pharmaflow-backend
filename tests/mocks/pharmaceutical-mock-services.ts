/**
 * Comprehensive Mock Services and Test Data Configuration
 * 
 * Mock services for DGDA API, Bangladesh payment gateways, SMS providers,
 * and realistic test data sets for pharmaceutical operations testing.
 */

import { faker } from '@faker-js/faker';

// DGDA API Mock Service
export interface DGDAAPIResponse {
  success: boolean;
  data?: any;
  error?: string;
  referenceNumber?: string;
  timestamp: Date;
}

export interface DGDADrugRegistration {
  drugCode: string;
  registrationNumber: string;
  status: 'approved' | 'pending' | 'rejected' | 'expired';
  manufacturer: string;
  manufacturerLicense: string;
  expiryDate: Date;
  restrictions?: string[];
  controlledSubstance: boolean;
}

export interface DGDADoctorVerification {
  bmdcNumber: string;
  name: string;
  status: 'verified' | 'pending' | 'suspended' | 'revoked';
  specialization: string;
  verificationDate: Date;
  expiryDate: Date;
}

export class MockDGDAService {
  private static drugRegistrations: Map<string, DGDADrugRegistration> = new Map();
  private static doctorVerifications: Map<string, DGDADoctorVerification> = new Map();

  static initialize() {
    // Initialize mock drug registrations
    this.drugRegistrations.set('DRUG-PARACETAMOL-500MG', {
      drugCode: 'DRUG-PARACETAMOL-500MG',
      registrationNumber: 'DGDA-REG-001',
      status: 'approved',
      manufacturer: 'Square Pharmaceuticals Ltd.',
      manufacturerLicense: 'LIC-SQUARE-001',
      expiryDate: new Date('2026-12-31'),
      restrictions: [],
      controlledSubstance: false
    });

    this.drugRegistrations.set('DRUG-INSULIN-RAPID-ACTING', {
      drugCode: 'DRUG-INSULIN-RAPID-ACTING',
      registrationNumber: 'DGDA-REG-002',
      status: 'approved',
      manufacturer: 'Novo Nordisk Bangladesh',
      manufacturerLicense: 'LIC-NOVO-001',
      expiryDate: new Date('2025-06-30'),
      restrictions: ['Requires prescription', 'Cold storage required'],
      controlledSubstance: true
    });

    this.drugRegistrations.set('DRUG-AMOXICILLIN-250MG', {
      drugCode: 'DRUG-AMOXICILLIN-250MG',
      registrationNumber: 'DGDA-REG-003',
      status: 'approved',
      manufacturer: 'Beximco Pharmaceuticals Ltd.',
      manufacturerLicense: 'LIC-BEXIMCO-001',
      expiryDate: new Date('2025-12-31'),
      restrictions: ['Antibiotic - Complete course required'],
      controlledSubstance: false
    });

    // Initialize mock doctor verifications
    this.doctorVerifications.set('BMDC-12345', {
      bmdcNumber: 'BMDC-12345',
      name: 'Dr. Ahmed Rahman',
      status: 'verified',
      specialization: 'General Medicine',
      verificationDate: new Date('2023-01-15'),
      expiryDate: new Date('2025-01-15')
    });

    this.doctorVerifications.set('BMDC-67890', {
      bmdcNumber: 'BMDC-67890',
      name: 'Dr. Fatima Khatun',
      status: 'verified',
      specialization: 'Pediatrics',
      verificationDate: new Date('2022-06-01'),
      expiryDate: new Date('2024-06-01')
    });
  }

  static async verifyDrugRegistration(drugCode: string): Promise<DGDAAPIResponse> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate API delay

    const registration = this.drugRegistrations.get(drugCode);
    
    if (!registration) {
      return {
        success: false,
        error: 'Drug not found in DGDA registry',
        timestamp: new Date()
      };
    }

    return {
      success: true,
      data: registration,
      referenceNumber: `DGDA-VER-${Date.now()}`,
      timestamp: new Date()
    };
  }

  static async verifyDoctor(bmdcNumber: string): Promise<DGDAAPIResponse> {
    await new Promise(resolve => setTimeout(resolve, 150)); // Simulate API delay

    const verification = this.doctorVerifications.get(bmdcNumber);
    
    if (!verification) {
      return {
        success: false,
        error: 'Doctor not found in BMDC registry',
        timestamp: new Date()
      };
    }

    if (verification.status !== 'verified') {
      return {
        success: false,
        error: `Doctor status: ${verification.status}`,
        timestamp: new Date()
      };
    }

    if (verification.expiryDate < new Date()) {
      return {
        success: false,
        error: 'Doctor verification expired',
        timestamp: new Date()
      };
    }

    return {
      success: true,
      data: verification,
      referenceNumber: `DGDA-DOC-${Date.now()}`,
      timestamp: new Date()
    };
  }

  static async submitComplianceReport(_reportData: any): Promise<DGDAAPIResponse> {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay

    // Simulate compliance validation
    const complianceScore = Math.random() * 40 + 60; // 60-100%
    const isCompliant = complianceScore >= 75;

    return {
      success: isCompliant,
      data: {
        complianceScore: Math.round(complianceScore),
        status: isCompliant ? 'compliant' : 'non-compliant',
        reportId: `DGDA-RPT-${Date.now()}`,
        submissionDate: new Date(),
        nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
      },
      referenceNumber: `DGDA-SUB-${Date.now()}`,
      timestamp: new Date()
    };
  }
}

// Bangladesh Payment Gateway Mock Services
export interface PaymentRequest {
  amount: number;
  currency: 'BDT';
  orderId: string;
  customerPhone: string;
  description?: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  amount: number;
  fee: number;
  reference?: string;
  timestamp: Date;
  error?: string;
}

export class MockBKashService {
  static async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    await new Promise(resolve => setTimeout(resolve, 200)); // Simulate API delay

    // Simulate 95% success rate
    const success = Math.random() > 0.05;
    
    if (!success) {
      return {
        success: false,
        transactionId: `BKASH-FAIL-${Date.now()}`,
        status: 'failed',
        amount: request.amount,
        fee: 0,
        error: 'Insufficient balance or network error',
        timestamp: new Date()
      };
    }

    const fee = request.amount * 0.015; // 1.5% transaction fee

    return {
      success: true,
      transactionId: `BKASH-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      status: 'completed',
      amount: request.amount,
      fee: Math.round(fee * 100) / 100,
      reference: request.orderId,
      timestamp: new Date()
    };
  }

  static async verifyPayment(transactionId: string): Promise<PaymentResponse> {
    await new Promise(resolve => setTimeout(resolve, 100));

    // Mock verification based on transaction ID format
    if (transactionId.includes('FAIL')) {
      return {
        success: false,
        transactionId,
        status: 'failed',
        amount: 0,
        fee: 0,
        error: 'Transaction not found',
        timestamp: new Date()
      };
    }

    return {
      success: true,
      transactionId,
      status: 'completed',
      amount: 100, // Mock amount
      fee: 1.5,
      timestamp: new Date()
    };
  }
}

export class MockNagadService {
  static async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    await new Promise(resolve => setTimeout(resolve, 250)); // Simulate API delay

    // Simulate 92% success rate
    const success = Math.random() > 0.08;
    
    if (!success) {
      return {
        success: false,
        transactionId: `NAGAD-FAIL-${Date.now()}`,
        status: 'failed',
        amount: request.amount,
        fee: 0,
        error: 'Payment declined by user or insufficient balance',
        timestamp: new Date()
      };
    }

    const fee = request.amount * 0.012; // 1.2% transaction fee

    return {
      success: true,
      transactionId: `NAGAD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      status: 'completed',
      amount: request.amount,
      fee: Math.round(fee * 100) / 100,
      reference: request.orderId,
      timestamp: new Date()
    };
  }

  static async checkBalance(customerPhone: string): Promise<{ success: boolean; balance?: number; error?: string }> {
    await new Promise(resolve => setTimeout(resolve, 150));

    // Mock balance check
    if (!customerPhone.startsWith('+8801')) {
      return {
        success: false,
        error: 'Invalid phone number format'
      };
    }

    return {
      success: true,
      balance: Math.random() * 10000 + 1000 // Random balance between 1000-11000 BDT
    };
  }
}

export class MockSSLCommerzService {
  static async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API delay

    // Simulate 98% success rate (credit/debit cards more reliable)
    const success = Math.random() > 0.02;
    
    if (!success) {
      return {
        success: false,
        transactionId: `SSL-FAIL-${Date.now()}`,
        status: 'failed',
        amount: request.amount,
        fee: 0,
        error: 'Card declined or authentication failed',
        timestamp: new Date()
      };
    }

    const fee = request.amount * 0.025; // 2.5% transaction fee for cards

    return {
      success: true,
      transactionId: `SSL-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`,
      status: 'completed',
      amount: request.amount,
      fee: Math.round(fee * 100) / 100,
      reference: request.orderId,
      timestamp: new Date()
    };
  }

  static async refundPayment(transactionId: string, amount: number): Promise<PaymentResponse> {
    await new Promise(resolve => setTimeout(resolve, 400)); // Refunds take longer

    return {
      success: true,
      transactionId: `SSL-REFUND-${Date.now()}`,
      status: 'completed',
      amount: -amount, // Negative for refund
      fee: 0,
      reference: transactionId,
      timestamp: new Date()
    };
  }
}

// SMS Service Mock
export interface SMSRequest {
  recipient: string;
  message: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  templateId?: string;
}

export interface SMSResponse {
  success: boolean;
  messageId: string;
  status: 'sent' | 'delivered' | 'failed' | 'pending';
  cost: number;
  timestamp: Date;
  error?: string;
}

export class MockBangladeshSMSService {
  private static readonly SMS_TEMPLATES = {
    order_confirmation: 'Your order #{orderId} has been confirmed. Amount: {amount} BDT. Track: {trackingNumber}',
    payment_success: 'Payment successful! TxnID: {transactionId}. Amount: {amount} BDT.',
    prescription_ready: 'Your prescription is ready for pickup. Order: {orderId}. Address: {address}',
    delivery_update: 'Your order {orderId} is out for delivery. Expected: {estimatedTime}',
    dgda_compliance: 'DGDA Compliance: Your order {orderId} meets all regulatory requirements.'
  };

  static async sendSMS(request: SMSRequest): Promise<SMSResponse> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate SMS sending delay

    // Validate Bangladesh phone number format
    if (!this.isValidBangladeshPhone(request.recipient)) {
      return {
        success: false,
        messageId: `SMS-FAIL-${Date.now()}`,
        status: 'failed',
        cost: 0,
        error: 'Invalid Bangladesh phone number format',
        timestamp: new Date()
      };
    }

    // Simulate 97% delivery success rate
    const success = Math.random() > 0.03;
    
    if (!success) {
      return {
        success: false,
        messageId: `SMS-FAIL-${Date.now()}`,
        status: 'failed',
        cost: 0,
        error: 'Network error or invalid number',
        timestamp: new Date()
      };
    }

    // Calculate SMS cost based on message length and priority
    const baseCost = 1.0; // 1 BDT base cost
    const lengthMultiplier = Math.ceil(request.message.length / 160); // Standard SMS length
    const priorityMultiplier = request.priority === 'urgent' ? 2 : 1;
    const cost = baseCost * lengthMultiplier * priorityMultiplier;

    return {
      success: true,
      messageId: `SMS-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      status: 'sent',
      cost: Math.round(cost * 100) / 100,
      timestamp: new Date()
    };
  }

  static async sendTemplatedSMS(templateId: string, recipient: string, variables: Record<string, string>): Promise<SMSResponse> {
    const template = this.SMS_TEMPLATES[templateId as keyof typeof this.SMS_TEMPLATES];
    
    if (!template) {
      return {
        success: false,
        messageId: `SMS-TEMPLATE-FAIL-${Date.now()}`,
        status: 'failed',
        cost: 0,
        error: 'Template not found',
        timestamp: new Date()
      };
    }

    // Replace template variables
    let message = template;
    Object.entries(variables).forEach(([key, value]) => {
      message = message.replace(new RegExp(`{${key}}`, 'g'), value);
    });

    return this.sendSMS({
      recipient,
      message,
      priority: 'normal',
      templateId
    });
  }

  static async getBulkSMSQuote(recipients: string[], message: string): Promise<{ totalCost: number; validRecipients: number; invalidRecipients: number }> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const validRecipients = recipients.filter(phone => this.isValidBangladeshPhone(phone));
    const lengthMultiplier = Math.ceil(message.length / 160);
    const costPerSMS = 1.0 * lengthMultiplier;
    const totalCost = validRecipients.length * costPerSMS;

    return {
      totalCost: Math.round(totalCost * 100) / 100,
      validRecipients: validRecipients.length,
      invalidRecipients: recipients.length - validRecipients.length
    };
  }

  private static isValidBangladeshPhone(phone: string): boolean {
    // Bangladesh phone number formats: +8801XXXXXXXXX or 01XXXXXXXXX
    const bangladeshPhoneRegex = /^(\+88)?01[3-9]\d{8}$/;
    return bangladeshPhoneRegex.test(phone);
  }
}

// Test Data Generators
export class PharmaceuticalTestDataGenerator {
  static generateCustomer(): any {
    return {
      name: faker.person.fullName(),
      phone: `+88017${faker.string.numeric(8)}`,
      email: faker.internet.email(),
      address: {
        street: faker.location.streetAddress(),
        area: faker.helpers.arrayElement(['Dhanmondi', 'Gulshan', 'Banani', 'Uttara', 'Mirpur']),
        city: 'Dhaka',
        postalCode: faker.string.numeric(4),
        country: 'Bangladesh'
      },
      dateOfBirth: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      gender: faker.helpers.arrayElement(['male', 'female', 'other']),
      emergencyContact: {
        name: faker.person.fullName(),
        phone: `+88018${faker.string.numeric(8)}`,
        relationship: faker.helpers.arrayElement(['spouse', 'parent', 'sibling', 'child', 'friend'])
      },
      preferredPaymentMethod: faker.helpers.arrayElement(['bkash', 'nagad', 'sslcommerz', 'cash'])
    };
  }

  static generateDoctor(): any {
    const specializations = [
      'General Medicine', 'Pediatrics', 'Cardiology', 'Neurology', 
      'Orthopedics', 'Dermatology', 'Gynecology', 'Psychiatry'
    ];

    return {
      name: `Dr. ${faker.person.fullName()}`,
      bmdc: `BMDC-${faker.string.numeric(5)}`,
      specialization: faker.helpers.arrayElement(specializations),
      phone: `+88017${faker.string.numeric(8)}`,
      email: faker.internet.email(),
      hospitalAffiliation: faker.helpers.arrayElement([
        'Dhaka Medical College Hospital',
        'Apollo Hospital Dhaka',
        'United Hospital',
        'Square Hospital',
        'Labaid Hospital'
      ]),
      dgdaVerified: faker.datatype.boolean(0.9) // 90% are verified
    };
  }

  static generateDrug(): any {
    const categories = [
      'Analgesic', 'Antibiotic', 'Antidiabetic', 'Antihypertensive',
      'Antihistamine', 'Vitamin', 'Mineral', 'Antiseptic'
    ];

    const manufacturers = [
      'Square Pharmaceuticals', 'Beximco Pharmaceuticals', 'Incepta Pharmaceuticals',
      'ACI Pharmaceuticals', 'Renata Pharmaceuticals', 'Opsonin Pharma'
    ];

    const formulations = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Drops'];

    return {
      code: `DRUG-${faker.string.alphanumeric(6).toUpperCase()}`,
      name: faker.commerce.productName(),
      genericName: faker.commerce.productName(),
      manufacturer: faker.helpers.arrayElement(manufacturers),
      manufacturerLicense: `LIC-${faker.string.alphanumeric(4).toUpperCase()}-001`,
      strength: `${faker.number.int({ min: 25, max: 1000 })}mg`,
      formulation: faker.helpers.arrayElement(formulations),
      category: faker.helpers.arrayElement(categories),
      price: parseFloat(faker.commerce.price({ min: 10, max: 500 })),
      stock: faker.number.int({ min: 0, max: 1000 }),
      batchNumber: `BATCH-${faker.string.alphanumeric(8).toUpperCase()}`,
      expiryDate: faker.date.future({ years: 2 }),
      dgdaApproved: faker.datatype.boolean(0.95), // 95% are DGDA approved
      requiresPrescription: faker.datatype.boolean(0.7), // 70% require prescription
      controlledSubstance: faker.datatype.boolean(0.1) // 10% are controlled substances
    };
  }

  static generatePrescription(patientId: string, doctorId: string): any {
    const medicineCount = faker.number.int({ min: 1, max: 5 });
    const medicines = Array.from({ length: medicineCount }, () => ({
      drugCode: `DRUG-${faker.string.alphanumeric(6).toUpperCase()}`,
      quantity: faker.number.int({ min: 5, max: 60 }),
      dosage: `${faker.number.int({ min: 25, max: 1000 })}mg`,
      frequency: faker.helpers.arrayElement(['once daily', 'twice daily', 'three times daily', 'four times daily']),
      duration: `${faker.number.int({ min: 3, max: 30 })} days`,
      instructions: faker.helpers.arrayElement([
        'Take after meals',
        'Take before meals',
        'Take with water',
        'Complete the full course',
        'As needed for pain'
      ])
    }));

    return {
      patientId,
      doctorId,
      prescriptionDate: faker.date.recent({ days: 7 }),
      medicines,
      diagnosis: faker.helpers.arrayElement([
        'Upper respiratory tract infection',
        'Hypertension',
        'Type 2 Diabetes',
        'Gastritis',
        'Headache',
        'Fever and body ache'
      ]),
      notes: faker.lorem.sentence(),
      dgdaCompliant: faker.datatype.boolean(0.95),
      emergencyPrescription: faker.datatype.boolean(0.05) // 5% are emergency
    };
  }

  static generateOrder(customerId: string, prescriptionId?: string): any {
    const itemCount = faker.number.int({ min: 1, max: 4 });
    const items = Array.from({ length: itemCount }, () => {
      const quantity = faker.number.int({ min: 1, max: 10 });
      const unitPrice = parseFloat(faker.commerce.price({ min: 50, max: 500 }));
      return {
        drugCode: `DRUG-${faker.string.alphanumeric(6).toUpperCase()}`,
        quantity,
        unitPrice,
        totalPrice: quantity * unitPrice
      };
    });

    const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const discount = totalAmount * faker.number.float({ min: 0, max: 0.15 }); // 0-15% discount
    const finalAmount = totalAmount - discount;

    return {
      customerId,
      prescriptionId,
      orderType: prescriptionId ? 'prescription' : faker.helpers.arrayElement(['otc', 'emergency']),
      items,
      totalAmount: Math.round(totalAmount * 100) / 100,
      discount: Math.round(discount * 100) / 100,
      finalAmount: Math.round(finalAmount * 100) / 100,
      orderDate: faker.date.recent({ days: 3 }),
      deliveryAddress: {
        street: faker.location.streetAddress(),
        area: faker.helpers.arrayElement(['Dhanmondi', 'Gulshan', 'Banani', 'Uttara']),
        city: 'Dhaka',
        postalCode: faker.string.numeric(4),
        phone: `+88017${faker.string.numeric(8)}`
      },
      paymentMethod: faker.helpers.arrayElement(['bkash', 'nagad', 'sslcommerz', 'cash_on_delivery']),
      paymentStatus: 'pending'
    };
  }

  static generateBatchTestData(count: number): any {
    return {
      customers: Array.from({ length: count }, () => this.generateCustomer()),
      doctors: Array.from({ length: Math.ceil(count / 5) }, () => this.generateDoctor()),
      drugs: Array.from({ length: count * 2 }, () => this.generateDrug()),
      prescriptions: [],
      orders: []
    };
  }
}

// Initialize mock services
MockDGDAService.initialize();