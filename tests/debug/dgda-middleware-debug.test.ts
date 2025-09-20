/**
 * Simple test to debug DGDA middleware issue
 */

import express from 'express';
import request from 'supertest';
import { DGDAMiddleware } from '../../src/middleware/dgda-validation';

describe('DGDA Middleware Debug', () => {
  it('should test DGDA middleware in isolation', async () => {
    const app = express();
    app.use(express.json());

    const dgdaMiddleware = new DGDAMiddleware();

    // Test route with DGDA validation
    app.post('/customers', 
      dgdaMiddleware.validateDGDACompliance({
        requireDGDAValidation: true,
        complianceLevel: 'intermediate',
        sensitiveFields: ['patientData', 'prescriptionData'],
        auditRequired: true
      }),
      (req: any, res) => {
        console.log('DGDA Validation passed with:', req.dgdaValidation);
        res.status(201).json({ 
          success: true, 
          message: 'Test passed',
          validation: req.dgdaValidation
        });
      }
    );

    // Add error handler
    app.use((error: any, _req: any, res: any, _next: any) => {
      console.error('Error in test:', error);
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ success: false, error: error.message });
    });

    const invalidCustomer = {
      legalName: 'Test Pharmacy',
      customerType: 'INDEPENDENT_PHARMACY',
      // Missing required DGDA fields
    };

    const response = await request(app)
      .post('/customers')
      .send(invalidCustomer)
      .expect(400); // Testing for 400 after fixes

    console.log('Response body:', JSON.stringify(response.body, null, 2));
  });
});