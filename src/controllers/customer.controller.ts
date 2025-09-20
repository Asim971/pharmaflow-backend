/**
 * T009 REST API Endpoints Agent - Customer Controller
 * Pharmaceutical CRM Customer Management API Controller
 *
 * Provides REST API endpoints for customer management with DGDA compliance,
 * authentication, and comprehensive error handling for Bangladesh pharmaceutical market.
 */

import { Response, NextFunction } from 'express';
import { CustomerService } from '../services/customer/customer.service';
import { PharmaError, PharmaErrorCode } from '../middleware/error-handler';
import { PharmaAuthenticatedRequest } from '../middleware/auth-integration';
import { DGDAMiddleware } from '../middleware/dgda-validation';
import { CustomerQueryOptions } from '../services/customer/customer.service';

export class CustomerController {
  private readonly customerService: CustomerService;
  private readonly dgdaMiddleware: DGDAMiddleware;

  constructor(
    customerService: CustomerService,
    dgdaMiddleware: DGDAMiddleware
  ) {
    this.customerService = customerService;
    this.dgdaMiddleware = dgdaMiddleware;
  }

  /**
   * Create a new customer
   * POST /api/customers
   */
  createCustomer = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = req.pharmaUser;
      if (!user?.userId) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'User authentication required',
          401
        );
      }

      // DGDA compliance already validated by middleware

      // Map request body to CreateCustomerRequest interface
      const createRequest: any = {
        legalName: req.body.companyName || req.body.legalName,
        tradeName: req.body.tradeName,
        customerType: req.body.customerType,
        businessCategory: req.body.businessCategory,
        marketSegment: req.body.marketSegment,
        companyId: user.companyId,
        primaryAddress: {
          street: req.body.businessAddress?.street || req.body.primaryAddress?.street,
          area: req.body.businessAddress?.area || req.body.primaryAddress?.area,
          city: req.body.businessAddress?.city || req.body.primaryAddress?.city,
          district: req.body.businessAddress?.district || req.body.primaryAddress?.district,
          division: req.body.businessAddress?.division || req.body.primaryAddress?.division,
          upazila: req.body.businessAddress?.upazila || req.body.primaryAddress?.upazila,
          postalCode: req.body.businessAddress?.postalCode || req.body.primaryAddress?.postalCode,
          country: 'Bangladesh' as const
        },
        primaryContact: {
          name: req.body.contactPersonName || req.body.primaryContact?.name,
          position: req.body.contactPersonDesignation || req.body.primaryContact?.position || 'Owner',
          email: req.body.primaryEmail || req.body.primaryContact?.email,
          phone: req.body.primaryPhoneNumber || req.body.primaryContact?.phone,
          preferredCommunication: req.body.primaryContact?.preferredCommunication || 'EMAIL',
          languagePreference: req.body.primaryContact?.languagePreference || 'bn'
        },
        primaryTerritoryId: req.body.territoryId || req.body.primaryTerritoryId,
        paymentTerms: req.body.paymentTerms || 'NET_30_DAYS',
        priceCategory: req.body.priceCategory || 'RETAIL',
        relationshipManagerId: req.body.relationshipManagerId || user.userId,
        drugLicenseNumber: req.body.dgdaLicenseNumber || req.body.drugLicenseNumber,
        createdBy: user.userId
      };

      // Add optional fields only if they have values
      if (req.body.parentCustomerId) {
        createRequest.parentCustomerId = req.body.parentCustomerId;
      }
      if (req.body.creditLimit !== undefined) {
        createRequest.creditLimit = req.body.creditLimit;
      }
      if (req.body.salesRepresentativeId) {
        createRequest.salesRepresentativeId = req.body.salesRepresentativeId;
      }
      if (req.body.tradeLicenseNumber) {
        createRequest.tradeLicenseNumber = req.body.tradeLicenseNumber;
      }
      if (req.body.primaryContact?.mobile || req.body.secondaryPhoneNumber) {
        createRequest.primaryContact.mobile = req.body.primaryContact?.mobile || req.body.secondaryPhoneNumber;
      }
      if (req.body.primaryContact?.department) {
        createRequest.primaryContact.department = req.body.primaryContact.department;
      }

      const customer = await this.customerService.createCustomer(createRequest, user.userId);

      res.status(201).json({
        success: true,
        data: customer,
        message: 'Customer created successfully'
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Get customer by ID
   * GET /api/customers/:id
   */
  getCustomer = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to access customer data',
          401
        );
      }

      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Customer ID is required',
          400
        );
      }

      const customer = await this.customerService.getCustomerById(id);

      if (!customer) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'Customer not found',
          404
        );
      }

      res.status(200).json({
        success: true,
        data: customer
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Get customers with filtering and pagination
   * GET /api/customers
   */
  getCustomers = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to access customer data',
          401
        );
      }

      // Parse query parameters
      const queryOptions: CustomerQueryOptions = {
        limit: req.query.limit ? parseInt(req.query.limit as string) : 50,
        offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
        status: req.query.status as any,
        customerType: req.query.customerType as any,
        businessCategory: req.query.businessCategory as any,
        marketSegment: req.query.marketSegment as any,
        territoryId: req.query.territoryId as string,
        companyId: user.companyId,
        parentCustomerId: req.query.parentCustomerId as string,
        searchTerm: req.query.searchTerm as string,
        sortBy: req.query.sortBy as any,
        sortOrder: req.query.sortOrder as any
      };

      const result = await this.customerService.getCustomers(queryOptions);

      res.status(200).json({
        success: true,
        data: result.customers,
        pagination: {
          total: result.total,
          limit: queryOptions.limit,
          offset: queryOptions.offset,
          hasMore: (queryOptions.offset || 0) + (queryOptions.limit || 50) < result.total
        }
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Update customer
   * PUT /api/customers/:id
   */
  updateCustomer = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to update customer',
          401
        );
      }

      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Customer ID is required',
          400
        );
      }

      // Validate DGDA compliance
      await this.dgdaMiddleware.validateDGDACompliance(req.body);

      // Update customer
      const customer = await this.customerService.updateCustomer(id, req.body, user.userId);

      if (!customer) {
        throw new PharmaError(
          PharmaErrorCode.RESOURCE_NOT_FOUND,
          'Customer not found',
          404
        );
      }

      res.status(200).json({
        success: true,
        data: customer,
        message: 'Customer updated successfully'
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete customer (soft delete)
   * DELETE /api/customers/:id
   */
  deleteCustomer = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to delete customer',
          401
        );
      }

      // Check admin permissions
      if (!user.additionalRoles.includes('admin') && !user.additionalRoles.includes('system_admin')) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INSUFFICIENT_PERMISSIONS,
          'Admin privileges required to delete customer',
          403
        );
      }

      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Customer ID is required',
          400
        );
      }

      await this.customerService.deleteCustomer(id, user.userId);

      res.status(200).json({
        success: true,
        message: 'Customer deleted successfully'
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Get customer hierarchy
   * GET /api/customers/:id/hierarchy
   */
  getCustomerHierarchy = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to access customer hierarchy',
          401
        );
      }

      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Customer ID is required',
          400
        );
      }

      const hierarchy = await this.customerService.getCustomerHierarchy(id);

      res.status(200).json({
        success: true,
        data: hierarchy
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Add child customer to hierarchy
   * POST /api/customers/:id/children
   */
  addChildCustomer = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to add child customer',
          401
        );
      }

      const { id } = req.params;

      if (!id) {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Parent customer ID is required',
          400
        );
      }

      // Validate DGDA compliance
      await this.dgdaMiddleware.validateDGDACompliance(req.body);

      const childCustomer = await this.customerService.addChildCustomer(id, req.body, user.userId);

      res.status(201).json({
        success: true,
        data: childCustomer,
        message: 'Child customer added successfully'
      });

    } catch (error) {
      next(error);
    }
  };

  /**
   * Search customers
   * GET /api/customers/search
   */
  searchCustomers = async (req: PharmaAuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // User is already authenticated by middleware
      const user = req.pharmaUser;
      if (!user) {
        throw new PharmaError(
          PharmaErrorCode.AUTH_INVALID_CREDENTIALS,
          'Authentication required to search customers',
          401
        );
      }

      const { q: searchTerm, limit = 20 } = req.query;

      if (!searchTerm || typeof searchTerm !== 'string') {
        throw new PharmaError(
          PharmaErrorCode.VALIDATION_REQUIRED_FIELD,
          'Search term is required',
          400
        );
      }

      // Use getCustomers with search term
      const queryOptions: CustomerQueryOptions = {
        limit: parseInt(limit as string),
        offset: 0,
        searchTerm: searchTerm,
        companyId: user.companyId
      };

      const result = await this.customerService.getCustomers(queryOptions);

      res.status(200).json({
        success: true,
        data: result.customers
      });

    } catch (error) {
      next(error);
    }
  };
}