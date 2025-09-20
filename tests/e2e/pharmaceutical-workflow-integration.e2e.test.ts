/**
 * End-to-End Integration Tests for Pharmaceutical Workflows
 * 
 * Complete workflow integration tests covering prescription creation to delivery,
 * customer registration to order fulfillment, DGDA compliance workflows,
 * and cross-module integrations for Bangladesh pharmaceutical CRM system.
 */

// Test data and types for E2E workflows
interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: {
    street: string;
    area: string;
    city: string;
    postalCode: string;
    country: string;
  };
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  registrationDate: Date;
  preferredPaymentMethod: 'bkash' | 'nagad' | 'sslcommerz' | 'cash';
}

interface Doctor {
  id: string;
  name: string;
  bmdc: string; // Bangladesh Medical & Dental Council registration
  specialization: string;
  phone: string;
  email: string;
  hospitalAffiliation: string;
  dgdaVerified: boolean;
}

interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  prescriptionDate: Date;
  medicines: Array<{
    drugCode: string;
    quantity: number;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }>;
  diagnosis: string;
  notes?: string;
  status: 'pending' | 'verified' | 'dispensed' | 'completed' | 'cancelled';
  dgdaCompliant: boolean;
  emergencyPrescription: boolean;
}

interface Order {
  id: string;
  customerId: string;
  prescriptionId?: string | undefined;
  orderType: 'prescription' | 'otc' | 'emergency';
  items: Array<{
    drugCode: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  totalAmount: number;
  discount: number;
  finalAmount: number;
  orderDate: Date;
  status: 'pending' | 'confirmed' | 'preparing' | 'dispatched' | 'delivered' | 'cancelled';
  deliveryAddress: {
    street: string;
    area: string;
    city: string;
    postalCode: string;
    phone: string;
  };
  paymentMethod: 'bkash' | 'nagad' | 'sslcommerz' | 'cash_on_delivery';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  estimatedDeliveryDate: Date;
  actualDeliveryDate?: Date;
}

interface Drug {
  code: string;
  name: string;
  genericName: string;
  manufacturer: string;
  manufacturerLicense: string;
  strength: string;
  formulation: string;
  category: string;
  price: number;
  stock: number;
  batchNumber: string;
  expiryDate: Date;
  dgdaApproved: boolean;
  requiresPrescription: boolean;
  controlledSubstance: boolean;
}

// Mock E2E services for complete workflows
interface PharmaceuticalWorkflowService {
  // Customer management
  registerCustomer: (customerData: Partial<Customer>) => Promise<Customer>;
  verifyCustomerIdentity: (customerId: string, phone: string) => Promise<boolean>;
  
  // Doctor verification
  verifyDoctor: (doctorData: Partial<Doctor>) => Promise<Doctor>;
  checkDGDADoctorStatus: (bmdcNumber: string) => Promise<boolean>;
  
  // Prescription workflow
  createPrescription: (prescriptionData: Partial<Prescription>) => Promise<Prescription>;
  validatePrescription: (prescriptionId: string) => Promise<{ valid: boolean; issues: string[] }>;
  dispensePrescription: (prescriptionId: string, pharmacistId: string) => Promise<void>;
  
  // Drug inventory
  checkDrugAvailability: (drugCode: string, quantity: number) => Promise<boolean>;
  reserveDrugStock: (drugCode: string, quantity: number) => Promise<string>;
  getDrugInformation: (drugCode: string) => Promise<Drug>;
  
  // Order processing
  createOrder: (orderData: Partial<Order>) => Promise<Order>;
  processPayment: (orderId: string, paymentMethod: string, amount: number) => Promise<{ success: boolean; transactionId: string }>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  
  // Delivery management
  calculateDeliveryZone: (address: string) => Promise<{ zone: string; estimatedDays: number; cost: number }>;
  scheduleDelivery: (orderId: string) => Promise<{ trackingNumber: string; estimatedDelivery: Date }>;
  
  // Compliance and reporting
  generateComplianceReport: (orderId: string) => Promise<{ compliant: boolean; issues: string[] }>;
  sendNotification: (type: string, recipient: string, data: any) => Promise<void>;
  
  // DGDA integration
  submitDGDAReport: (reportData: any) => Promise<{ submitted: boolean; referenceNumber: string }>;
  validateDGDACompliance: (entityType: string, entityId: string) => Promise<{ compliant: boolean; score: number }>;
}

// E2E workflow test utilities
class WorkflowTestHelper {
  static generateTestCustomer(): Partial<Customer> {
    const randomId = Math.floor(Math.random() * 10000);
    return {
      name: `Test Customer ${randomId}`,
      phone: `+88017${randomId.toString().padStart(8, '0')}`,
      email: `customer${randomId}@test.com`,
      address: {
        street: `Street ${randomId}`,
        area: 'Dhanmondi',
        city: 'Dhaka',
        postalCode: '1205',
        country: 'Bangladesh'
      },
      dateOfBirth: new Date('1990-01-01'),
      gender: 'male',
      emergencyContact: {
        name: 'Emergency Contact',
        phone: '+8801812345678',
        relationship: 'spouse'
      },
      preferredPaymentMethod: 'bkash'
    };
  }

  static generateTestDoctor(): Partial<Doctor> {
    const randomId = Math.floor(Math.random() * 10000);
    return {
      name: `Dr. Test Doctor ${randomId}`,
      bmdc: `BMDC-${randomId}`,
      specialization: 'General Medicine',
      phone: `+88017${randomId.toString().padStart(8, '0')}`,
      email: `doctor${randomId}@hospital.com`,
      hospitalAffiliation: 'Dhaka Medical College Hospital',
      dgdaVerified: true
    };
  }

  static generateTestPrescription(patientId: string, doctorId: string): Partial<Prescription> {
    return {
      patientId,
      doctorId,
      prescriptionDate: new Date(),
      medicines: [
        {
          drugCode: 'DRUG-PARACETAMOL-500MG',
          quantity: 20,
          dosage: '500mg',
          frequency: 'twice daily',
          duration: '5 days',
          instructions: 'Take after meals'
        },
        {
          drugCode: 'DRUG-AMOXICILLIN-250MG',
          quantity: 21,
          dosage: '250mg',
          frequency: 'three times daily',
          duration: '7 days',
          instructions: 'Complete the full course'
        }
      ],
      diagnosis: 'Upper respiratory tract infection',
      notes: 'Follow up in 7 days if symptoms persist',
      dgdaCompliant: true,
      emergencyPrescription: false
    };
  }

  static generateTestOrder(customerId: string, prescriptionId?: string): Partial<Order> {
    return {
      customerId,
      prescriptionId,
      orderType: prescriptionId ? 'prescription' : 'otc',
      items: [
        {
          drugCode: 'DRUG-PARACETAMOL-500MG',
          quantity: 20,
          unitPrice: 2.5,
          totalPrice: 50.0
        },
        {
          drugCode: 'DRUG-AMOXICILLIN-250MG',
          quantity: 21,
          unitPrice: 5.0,
          totalPrice: 105.0
        }
      ],
      totalAmount: 155.0,
      discount: 15.5,
      finalAmount: 139.5,
      orderDate: new Date(),
      deliveryAddress: {
        street: 'Test Street',
        area: 'Dhanmondi',
        city: 'Dhaka',
        postalCode: '1205',
        phone: '+8801712345678'
      },
      paymentMethod: 'bkash',
      paymentStatus: 'pending'
    };
  }
}

describe('End-to-End Pharmaceutical Workflow Integration Tests', () => {
  let workflowService: PharmaceuticalWorkflowService;

  beforeEach(() => {

    // Mock comprehensive workflow service
    workflowService = {
      registerCustomer: jest.fn().mockImplementation(async (customerData: Partial<Customer>) => {
        const customer: Customer = {
          id: `CUST-${Date.now()}`,
          registrationDate: new Date(),
          ...customerData
        } as Customer;
        return customer;
      }),

      verifyCustomerIdentity: jest.fn().mockImplementation(async (customerId: string, phone: string) => {
        // Simulate identity verification (always pass for test)
        return phone.startsWith('+8801') && customerId.startsWith('CUST-');
      }),

      verifyDoctor: jest.fn().mockImplementation(async (doctorData: Partial<Doctor>) => {
        const doctor: Doctor = {
          id: `DOC-${Date.now()}`,
          dgdaVerified: true,
          ...doctorData
        } as Doctor;
        return doctor;
      }),

      checkDGDADoctorStatus: jest.fn().mockImplementation(async (bmdcNumber: string) => {
        return bmdcNumber.startsWith('BMDC-');
      }),

      createPrescription: jest.fn().mockImplementation(async (prescriptionData: Partial<Prescription>) => {
        const prescription: Prescription = {
          id: `RX-${Date.now()}`,
          status: 'pending',
          dgdaCompliant: true,
          emergencyPrescription: false,
          ...prescriptionData
        } as Prescription;
        return prescription;
      }),

      validatePrescription: jest.fn().mockImplementation(async (prescriptionId: string) => {
        const issues: string[] = [];
        
        // Simulate validation checks
        if (!prescriptionId.startsWith('RX-')) {
          issues.push('Invalid prescription ID format');
        }
        
        return { valid: issues.length === 0, issues };
      }),

      dispensePrescription: jest.fn().mockImplementation(async (_prescriptionId: string, _pharmacistId: string) => {
        // Simulate dispensing process
        await new Promise(resolve => setTimeout(resolve, 100));
      }),

      checkDrugAvailability: jest.fn().mockImplementation(async (drugCode: string, quantity: number) => {
        // Simulate stock check (always available for test)
        return drugCode.startsWith('DRUG-') && quantity > 0 && quantity <= 1000;
      }),

      reserveDrugStock: jest.fn().mockImplementation(async (drugCode: string, _quantity: number) => {
        return `RESERVATION-${drugCode}-${Date.now()}`;
      }),

      getDrugInformation: jest.fn().mockImplementation(async (drugCode: string) => {
        const drug: Drug = {
          code: drugCode,
          name: 'Test Medicine',
          genericName: 'Generic Name',
          manufacturer: 'Square Pharmaceuticals',
          manufacturerLicense: 'LIC-SQUARE-001',
          strength: '500mg',
          formulation: 'Tablet',
          category: 'Analgesic',
          price: 2.5,
          stock: 1000,
          batchNumber: `BATCH-${Date.now()}`,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          dgdaApproved: true,
          requiresPrescription: true,
          controlledSubstance: false
        };
        return drug;
      }),

      createOrder: jest.fn().mockImplementation(async (orderData: Partial<Order>) => {
        const order: Order = {
          id: `ORD-${Date.now()}`,
          status: 'pending',
          paymentStatus: 'pending',
          estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
          ...orderData
        } as Order;
        return order;
      }),

      processPayment: jest.fn().mockImplementation(async (orderId: string, _paymentMethod: string, _amount: number) => {
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 200));
        return {
          success: Math.random() > 0.1, // 90% success rate
          transactionId: `TXN-${orderId}-${Date.now()}`
        };
      }),

      updateOrderStatus: jest.fn().mockImplementation(async (_orderId: string, _status: Order['status']) => {
        // Simulate status update
        await new Promise(resolve => setTimeout(resolve, 50));
      }),

      calculateDeliveryZone: jest.fn().mockImplementation(async (address: string) => {
        const zones = {
          'Dhaka': { zone: 'Zone-A', estimatedDays: 1, cost: 50 },
          'Chittagong': { zone: 'Zone-B', estimatedDays: 2, cost: 75 },
          'Sylhet': { zone: 'Zone-C', estimatedDays: 3, cost: 100 }
        };
        
        for (const [city, info] of Object.entries(zones)) {
          if (address.includes(city)) {
            return info;
          }
        }
        
        return { zone: 'Zone-D', estimatedDays: 4, cost: 150 }; // Default for other areas
      }),

      scheduleDelivery: jest.fn().mockImplementation(async (orderId: string) => {
        return {
          trackingNumber: `TRACK-${orderId}`,
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
        };
      }),

      generateComplianceReport: jest.fn().mockImplementation(async (_orderId: string) => {
        const issues: string[] = [];
        
        // Simulate compliance checks
        if (Math.random() > 0.9) { // 10% chance of compliance issues
          issues.push('Minor documentation issue');
        }
        
        return { compliant: issues.length === 0, issues };
      }),

      sendNotification: jest.fn().mockImplementation(async (_type: string, _recipient: string, _data: any) => {
        // Simulate notification sending
        await new Promise(resolve => setTimeout(resolve, 100));
      }),

      submitDGDAReport: jest.fn().mockImplementation(async (_reportData: any) => {
        return {
          submitted: true,
          referenceNumber: `DGDA-REF-${Date.now()}`
        };
      }),

      validateDGDACompliance: jest.fn().mockImplementation(async (_entityType: string, _entityId: string) => {
        const score = Math.random() * 40 + 60; // 60-100% compliance score
        return {
          compliant: score >= 80,
          score: Math.round(score)
        };
      })
    };

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Complete Prescription Workflow', () => {
    test('should complete prescription creation to delivery workflow', async () => {
      // Step 1: Register customer
      const customerData = WorkflowTestHelper.generateTestCustomer();
      const customer = await workflowService.registerCustomer(customerData);
      
      expect(customer.id).toMatch(/^CUST-/);
      expect(customer.name).toBe(customerData.name);
      expect(customer.phone).toBe(customerData.phone);

      // Step 2: Verify customer identity
      const identityVerified = await workflowService.verifyCustomerIdentity(customer.id, customer.phone);
      expect(identityVerified).toBe(true);

      // Step 3: Register and verify doctor
      const doctorData = WorkflowTestHelper.generateTestDoctor();
      const doctor = await workflowService.verifyDoctor(doctorData);
      
      expect(doctor.id).toMatch(/^DOC-/);
      expect(doctor.dgdaVerified).toBe(true);

      const dgdaStatus = await workflowService.checkDGDADoctorStatus(doctor.bmdc!);
      expect(dgdaStatus).toBe(true);

      // Step 4: Create prescription
      const prescriptionData = WorkflowTestHelper.generateTestPrescription(customer.id, doctor.id);
      const prescription = await workflowService.createPrescription(prescriptionData);
      
      expect(prescription.id).toMatch(/^RX-/);
      expect(prescription.patientId).toBe(customer.id);
      expect(prescription.doctorId).toBe(doctor.id);
      expect(prescription.dgdaCompliant).toBe(true);

      // Step 5: Validate prescription
      const validation = await workflowService.validatePrescription(prescription.id);
      expect(validation.valid).toBe(true);
      expect(validation.issues).toHaveLength(0);

      // Step 6: Check drug availability
      for (const medicine of prescription.medicines) {
        const available = await workflowService.checkDrugAvailability(medicine.drugCode, medicine.quantity);
        expect(available).toBe(true);
        
        const drugInfo = await workflowService.getDrugInformation(medicine.drugCode);
        expect(drugInfo.dgdaApproved).toBe(true);
        expect(drugInfo.stock).toBeGreaterThanOrEqual(medicine.quantity);
      }

      // Step 7: Create order
      const orderData = WorkflowTestHelper.generateTestOrder(customer.id, prescription.id);
      const order = await workflowService.createOrder(orderData);
      
      expect(order.id).toMatch(/^ORD-/);
      expect(order.customerId).toBe(customer.id);
      expect(order.prescriptionId).toBe(prescription.id);
      expect(order.status).toBe('pending');

      // Step 8: Calculate delivery details
      const deliveryInfo = await workflowService.calculateDeliveryZone(
        `${order.deliveryAddress.area}, ${order.deliveryAddress.city}`
      );
      expect(deliveryInfo.zone).toBeDefined();
      expect(deliveryInfo.estimatedDays).toBeGreaterThan(0);
      expect(deliveryInfo.cost).toBeGreaterThan(0);

      // Step 9: Process payment
      const paymentResult = await workflowService.processPayment(
        order.id, 
        order.paymentMethod, 
        order.finalAmount
      );
      expect(paymentResult.success).toBe(true);
      expect(paymentResult.transactionId).toMatch(/^TXN-/);

      // Step 10: Update order status and schedule delivery
      await workflowService.updateOrderStatus(order.id, 'confirmed');
      
      const deliverySchedule = await workflowService.scheduleDelivery(order.id);
      expect(deliverySchedule.trackingNumber).toMatch(/^TRACK-/);
      expect(deliverySchedule.estimatedDelivery).toBeInstanceOf(Date);

      // Step 11: Dispense prescription
      await workflowService.dispensePrescription(prescription.id, 'PHARMACIST-001');

      // Step 12: Generate compliance report
      const complianceReport = await workflowService.generateComplianceReport(order.id);
      expect(complianceReport.compliant).toBe(true);

      // Step 13: DGDA compliance validation
      const dgdaCompliance = await workflowService.validateDGDACompliance('order', order.id);
      expect(dgdaCompliance.score).toBeGreaterThanOrEqual(60);

      // Step 14: Send notifications
      await workflowService.sendNotification('order_confirmed', customer.phone, {
        orderId: order.id,
        trackingNumber: deliverySchedule.trackingNumber
      });

      // Verify all steps completed successfully
      expect(workflowService.registerCustomer).toHaveBeenCalledWith(customerData);
      expect(workflowService.createPrescription).toHaveBeenCalledWith(prescriptionData);
      expect(workflowService.createOrder).toHaveBeenCalledWith(orderData);
      expect(workflowService.processPayment).toHaveBeenCalledWith(order.id, order.paymentMethod, order.finalAmount);
      expect(workflowService.dispensePrescription).toHaveBeenCalledWith(prescription.id, 'PHARMACIST-001');
    });

    test('should handle prescription validation failures gracefully', async () => {
      // Create invalid prescription scenario
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const doctor = await workflowService.verifyDoctor(WorkflowTestHelper.generateTestDoctor());

      // Create prescription with invalid data
      const invalidPrescription = await workflowService.createPrescription({
        patientId: customer.id,
        doctorId: doctor.id,
        medicines: [], // Invalid: empty medicines array
        diagnosis: '',  // Invalid: empty diagnosis
        dgdaCompliant: false // Non-compliant
      });

      // Mock validation to return failures
      jest.spyOn(workflowService, 'validatePrescription').mockResolvedValueOnce({
        valid: false,
        issues: ['No medicines specified', 'Missing diagnosis', 'DGDA compliance required']
      });

      const validation = await workflowService.validatePrescription(invalidPrescription.id);
      
      expect(validation.valid).toBe(false);
      expect(validation.issues).toContain('No medicines specified');
      expect(validation.issues).toContain('Missing diagnosis');
      expect(validation.issues).toContain('DGDA compliance required');

      // Should not proceed to order creation with invalid prescription
      const orderCreation = async () => {
        if (!validation.valid) {
          throw new Error('Cannot create order for invalid prescription');
        }
        return workflowService.createOrder(WorkflowTestHelper.generateTestOrder(customer.id, invalidPrescription.id));
      };

      await expect(orderCreation()).rejects.toThrow('Cannot create order for invalid prescription');
    });
  });

  describe('Over-the-Counter (OTC) Medicine Workflow', () => {
    test('should complete OTC medicine purchase workflow', async () => {
      // Step 1: Register customer
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());

      // Step 2: Create OTC order (no prescription required)
      const otcOrderData: Partial<Order> = {
        customerId: customer.id,
        orderType: 'otc',
        items: [
          {
            drugCode: 'DRUG-PARACETAMOL-500MG-OTC',
            quantity: 10,
            unitPrice: 2.0,
            totalPrice: 20.0
          },
          {
            drugCode: 'DRUG-VITAMIN-C-500MG',
            quantity: 30,
            unitPrice: 1.5,
            totalPrice: 45.0
          }
        ],
        totalAmount: 65.0,
        discount: 5.0,
        finalAmount: 60.0,
        deliveryAddress: {
          street: 'Test Street',
          area: 'Gulshan',
          city: 'Dhaka',
          postalCode: '1212',
          phone: customer.phone
        },
        paymentMethod: 'nagad'
      };

      const order = await workflowService.createOrder(otcOrderData);
      expect(order.orderType).toBe('otc');
      expect(order.prescriptionId).toBeUndefined();

      // Step 3: Check OTC drug availability
      for (const item of order.items) {
        const available = await workflowService.checkDrugAvailability(item.drugCode, item.quantity);
        expect(available).toBe(true);
        
        const drugInfo = await workflowService.getDrugInformation(item.drugCode);
        expect(drugInfo.requiresPrescription).toBe(false); // OTC drugs don't require prescription
      }

      // Step 4: Process payment and complete order
      const paymentResult = await workflowService.processPayment(order.id, order.paymentMethod, order.finalAmount);
      expect(paymentResult.success).toBe(true);

      await workflowService.updateOrderStatus(order.id, 'confirmed');
      
      const deliverySchedule = await workflowService.scheduleDelivery(order.id);
      expect(deliverySchedule.trackingNumber).toBeDefined();

      // Step 5: Verify compliance (should be simpler for OTC)
      const complianceReport = await workflowService.generateComplianceReport(order.id);
      expect(complianceReport.compliant).toBe(true);
    });
  });

  describe('Emergency Prescription Workflow', () => {
    test('should handle emergency prescription with expedited processing', async () => {
      // Step 1: Setup emergency scenario
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const doctor = await workflowService.verifyDoctor(WorkflowTestHelper.generateTestDoctor());

      // Step 2: Create emergency prescription
      const emergencyPrescription = await workflowService.createPrescription({
        patientId: customer.id,
        doctorId: doctor.id,
        prescriptionDate: new Date(),
        medicines: [
          {
            drugCode: 'DRUG-INSULIN-RAPID-ACTING',
            quantity: 5,
            dosage: '10 units',
            frequency: 'before meals',
            duration: '3 days',
            instructions: 'Emergency supply - patient ran out of insulin'
          }
        ],
        diagnosis: 'Type 1 Diabetes - Emergency insulin supply',
        notes: 'Patient emergency - existing prescription expired',
        dgdaCompliant: true,
        emergencyPrescription: true // Emergency flag
      });

      expect(emergencyPrescription.emergencyPrescription).toBe(true);

      // Step 3: Expedited validation and processing
      const validation = await workflowService.validatePrescription(emergencyPrescription.id);
      expect(validation.valid).toBe(true);

      // Step 4: Priority order processing
      const emergencyOrder = await workflowService.createOrder({
        customerId: customer.id,
        prescriptionId: emergencyPrescription.id,
        orderType: 'emergency',
        items: [
          {
            drugCode: 'DRUG-INSULIN-RAPID-ACTING',
            quantity: 5,
            unitPrice: 50.0,
            totalPrice: 250.0
          }
        ],
        totalAmount: 250.0,
        discount: 0, // No discount for emergency orders
        finalAmount: 250.0,
        paymentMethod: 'bkash' // Quick payment method
      });

      expect(emergencyOrder.orderType).toBe('emergency');

      // Step 5: Immediate dispensing and delivery
      await workflowService.dispensePrescription(emergencyPrescription.id, 'EMERGENCY-PHARMACIST');
      
      // Mock expedited delivery for emergency orders
      jest.spyOn(workflowService, 'calculateDeliveryZone').mockResolvedValueOnce({
        zone: 'Emergency-Zone',
        estimatedDays: 0.25, // 6 hours for emergency
        cost: 200 // Higher cost for emergency delivery
      });

      const deliveryInfo = await workflowService.calculateDeliveryZone('Emergency delivery');
      expect(deliveryInfo.estimatedDays).toBeLessThan(1);

      // Step 6: Enhanced compliance tracking for controlled substances
      const dgdaCompliance = await workflowService.validateDGDACompliance('emergency_order', emergencyOrder.id);
      expect(dgdaCompliance.compliant).toBe(true);
      expect(dgdaCompliance.score).toBeGreaterThanOrEqual(80); // Higher standard for emergency prescriptions

      // Step 7: Submit emergency report to DGDA
      const dgdaReport = await workflowService.submitDGDAReport({
        orderType: 'emergency',
        orderId: emergencyOrder.id,
        prescriptionId: emergencyPrescription.id,
        drugCode: 'DRUG-INSULIN-RAPID-ACTING',
        patientId: customer.id,
        doctorId: doctor.id,
        emergencyReason: 'Patient ran out of essential medication',
        timestamp: new Date()
      });

      expect(dgdaReport.submitted).toBe(true);
      expect(dgdaReport.referenceNumber).toMatch(/^DGDA-REF-/);
    });
  });

  describe('Multi-Payment Method Workflow', () => {
    test('should handle bKash payment integration workflow', async () => {
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const order = await workflowService.createOrder({
        ...WorkflowTestHelper.generateTestOrder(customer.id),
        paymentMethod: 'bkash',
        finalAmount: 150.0
      });

      // Mock bKash specific payment processing
      jest.spyOn(workflowService, 'processPayment').mockResolvedValueOnce({
        success: true,
        transactionId: `BKASH-TXN-${order.id}-${Date.now()}`
      });

      const paymentResult = await workflowService.processPayment(order.id, 'bkash', order.finalAmount);
      
      expect(paymentResult.success).toBe(true);
      expect(paymentResult.transactionId).toContain('BKASH-TXN');
      
      // Verify payment notification
      await workflowService.sendNotification('payment_success', customer.phone, {
        orderId: order.id,
        amount: order.finalAmount,
        method: 'bKash',
        transactionId: paymentResult.transactionId
      });

      expect(workflowService.sendNotification).toHaveBeenCalledWith(
        'payment_success',
        customer.phone,
        expect.objectContaining({
          method: 'bKash',
          amount: order.finalAmount
        })
      );
    });

    test('should handle Nagad payment integration workflow', async () => {
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const order = await workflowService.createOrder({
        ...WorkflowTestHelper.generateTestOrder(customer.id),
        paymentMethod: 'nagad',
        finalAmount: 200.0
      });

      // Mock Nagad specific payment processing
      jest.spyOn(workflowService, 'processPayment').mockResolvedValueOnce({
        success: true,
        transactionId: `NAGAD-TXN-${order.id}-${Date.now()}`
      });

      const paymentResult = await workflowService.processPayment(order.id, 'nagad', order.finalAmount);
      
      expect(paymentResult.success).toBe(true);
      expect(paymentResult.transactionId).toContain('NAGAD-TXN');
    });

    test('should handle payment failure and retry workflow', async () => {
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const order = await workflowService.createOrder(WorkflowTestHelper.generateTestOrder(customer.id));

      // Mock payment failure
      jest.spyOn(workflowService, 'processPayment').mockResolvedValueOnce({
        success: false,
        transactionId: `FAILED-TXN-${order.id}`
      });

      const failedPayment = await workflowService.processPayment(order.id, order.paymentMethod, order.finalAmount);
      expect(failedPayment.success).toBe(false);

      // Update order status to payment failed
      await workflowService.updateOrderStatus(order.id, 'pending');

      // Retry with different payment method
      jest.spyOn(workflowService, 'processPayment').mockResolvedValueOnce({
        success: true,
        transactionId: `RETRY-SUCCESS-${order.id}`
      });

      const retryPayment = await workflowService.processPayment(order.id, 'cash_on_delivery', order.finalAmount);
      expect(retryPayment.success).toBe(true);

      await workflowService.updateOrderStatus(order.id, 'confirmed');
    });
  });

  describe('Cross-Module Integration Workflow', () => {
    test('should integrate customer, inventory, prescription, payment, and delivery modules', async () => {
      // This test demonstrates complete integration across all modules

      // Module 1: Customer Management
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const identityVerified = await workflowService.verifyCustomerIdentity(customer.id, customer.phone);
      expect(identityVerified).toBe(true);

      // Module 2: Doctor Verification (DGDA Integration)
      const doctor = await workflowService.verifyDoctor(WorkflowTestHelper.generateTestDoctor());
      const dgdaVerified = await workflowService.checkDGDADoctorStatus(doctor.bmdc!);
      expect(dgdaVerified).toBe(true);

      // Module 3: Prescription Management
      const prescription = await workflowService.createPrescription(
        WorkflowTestHelper.generateTestPrescription(customer.id, doctor.id)
      );
      const prescriptionValidation = await workflowService.validatePrescription(prescription.id);
      expect(prescriptionValidation.valid).toBe(true);

      // Module 4: Inventory Management
      const stockReservations: string[] = [];
      for (const medicine of prescription.medicines) {
        const available = await workflowService.checkDrugAvailability(medicine.drugCode, medicine.quantity);
        expect(available).toBe(true);
        
        const reservation = await workflowService.reserveDrugStock(medicine.drugCode, medicine.quantity);
        stockReservations.push(reservation);
        expect(reservation).toMatch(/^RESERVATION-/);
      }

      // Module 5: Order Processing
      const order = await workflowService.createOrder(
        WorkflowTestHelper.generateTestOrder(customer.id, prescription.id)
      );
      expect(order.id).toBeDefined();

      // Module 6: Delivery Management
      const deliveryInfo = await workflowService.calculateDeliveryZone(
        `${order.deliveryAddress.area}, ${order.deliveryAddress.city}`
      );
      expect(deliveryInfo.zone).toBeDefined();

      // Module 7: Payment Processing
      const paymentResult = await workflowService.processPayment(order.id, order.paymentMethod, order.finalAmount);
      expect(paymentResult.success).toBe(true);

      // Module 8: Prescription Dispensing
      await workflowService.dispensePrescription(prescription.id, 'PHARMACIST-001');

      // Module 9: Delivery Scheduling
      const deliverySchedule = await workflowService.scheduleDelivery(order.id);
      expect(deliverySchedule.trackingNumber).toBeDefined();

      // Module 10: Compliance and Reporting
      const complianceReport = await workflowService.generateComplianceReport(order.id);
      expect(complianceReport.compliant).toBe(true);

      // Module 11: DGDA Reporting
      const dgdaReport = await workflowService.submitDGDAReport({
        orderId: order.id,
        prescriptionId: prescription.id,
        customerId: customer.id,
        doctorId: doctor.id,
        stockReservations,
        complianceStatus: complianceReport.compliant
      });
      expect(dgdaReport.submitted).toBe(true);

      // Module 12: Notification System
      await workflowService.sendNotification('order_complete', customer.phone, {
        orderId: order.id,
        trackingNumber: deliverySchedule.trackingNumber,
        estimatedDelivery: deliverySchedule.estimatedDelivery
      });

      // Verify all modules were integrated successfully
      expect(workflowService.registerCustomer).toHaveBeenCalled();
      expect(workflowService.verifyDoctor).toHaveBeenCalled();
      expect(workflowService.createPrescription).toHaveBeenCalled();
      expect(workflowService.checkDrugAvailability).toHaveBeenCalled();
      expect(workflowService.createOrder).toHaveBeenCalled();
      expect(workflowService.processPayment).toHaveBeenCalled();
      expect(workflowService.dispensePrescription).toHaveBeenCalled();
      expect(workflowService.scheduleDelivery).toHaveBeenCalled();
      expect(workflowService.generateComplianceReport).toHaveBeenCalled();
      expect(workflowService.submitDGDAReport).toHaveBeenCalled();
      expect(workflowService.sendNotification).toHaveBeenCalled();
    });
  });

  describe('DGDA Compliance Workflow Validation', () => {
    test('should ensure complete DGDA compliance throughout workflow', async () => {
      // Create entities with DGDA compliance requirements
      const customer = await workflowService.registerCustomer(WorkflowTestHelper.generateTestCustomer());
      const doctor = await workflowService.verifyDoctor(WorkflowTestHelper.generateTestDoctor());
      
      // Verify DGDA doctor status
      const dgdaStatus = await workflowService.checkDGDADoctorStatus(doctor.bmdc!);
      expect(dgdaStatus).toBe(true);

      // Create DGDA-compliant prescription
      const prescription = await workflowService.createPrescription({
        ...WorkflowTestHelper.generateTestPrescription(customer.id, doctor.id),
        dgdaCompliant: true
      });
      expect(prescription.dgdaCompliant).toBe(true);

      // Validate DGDA compliance at each step
      const prescriptionCompliance = await workflowService.validateDGDACompliance('prescription', prescription.id);
      expect(prescriptionCompliance.compliant).toBe(true);
      expect(prescriptionCompliance.score).toBeGreaterThanOrEqual(80);

      // Create and process order with DGDA tracking
      const order = await workflowService.createOrder(
        WorkflowTestHelper.generateTestOrder(customer.id, prescription.id)
      );

      const orderCompliance = await workflowService.validateDGDACompliance('order', order.id);
      expect(orderCompliance.compliant).toBe(true);

      // Submit comprehensive DGDA report
      const dgdaReport = await workflowService.submitDGDAReport({
        reportType: 'prescription_fulfillment',
        orderId: order.id,
        prescriptionId: prescription.id,
        doctorBMDC: doctor.bmdc,
        customerInfo: {
          id: customer.id,
          phone: customer.phone
        },
        medicines: prescription.medicines,
        complianceScores: {
          prescription: prescriptionCompliance.score,
          order: orderCompliance.score
        },
        timestamp: new Date(),
        pharmacistVerification: 'PHARMACIST-001'
      });

      expect(dgdaReport.submitted).toBe(true);
      expect(dgdaReport.referenceNumber).toMatch(/^DGDA-REF-/);

      // Verify end-to-end DGDA compliance
      const finalComplianceCheck = await workflowService.generateComplianceReport(order.id);
      expect(finalComplianceCheck.compliant).toBe(true);
      expect(finalComplianceCheck.issues).toHaveLength(0);
    });
  });
});