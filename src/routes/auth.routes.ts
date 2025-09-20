import { Router, Request, Response } from 'express';
import { Pool } from 'pg';

/**
 * Simple Authentication routes for PharmaFlow CRM Demo
 * Provides basic auth endpoints for frontend integration testing
 */
export const createAuthRoutes = (_pool: Pool): Router => {
  const router = Router();

  /**
   * POST /auth/login
   * Demo authentication endpoint
   */
  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_CREDENTIALS',
            message: 'Email and password are required'
          },
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Demo successful login response
      const demoUser = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: email,
        firstName: 'Demo',
        lastName: 'User',
        role: 'SALES_REP',
        company: 'PharmaFlow Demo',
        permissions: ['VIEW_CUSTOMERS', 'MANAGE_DGDA_SUBMISSIONS']
      };

      // Demo JWT token (in production, use proper JWT service)
      const demoToken = Buffer.from(JSON.stringify({
        sub: demoUser.id,
        email: demoUser.email,
        role: demoUser.role,
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
      })).toString('base64');

      return res.json({
        success: true,
        data: {
          user: demoUser,
          accessToken: demoToken,
          refreshToken: `refresh_${demoToken}`,
          expiresIn: 86400 // 24 hours
        },
        message: 'Login successful',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'LOGIN_ERROR',
          message: 'Internal server error during login'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * POST /auth/register
   * Demo registration endpoint
   */
  router.post('/register', async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName, role, company } = req.body;

      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Email, password, firstName, and lastName are required'
          },
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      const newUser = {
        id: `user-${Date.now()}`,
        email,
        firstName,
        lastName,
        role: role || 'SALES_REP',
        company: company || 'Demo Company',
        permissions: ['VIEW_CUSTOMERS']
      };

      const demoToken = Buffer.from(JSON.stringify({
        sub: newUser.id,
        email: newUser.email,
        role: newUser.role,
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60)
      })).toString('base64');

      return res.status(201).json({
        success: true,
        data: {
          user: newUser,
          accessToken: demoToken,
          refreshToken: `refresh_${demoToken}`,
          expiresIn: 86400
        },
        message: 'Registration successful',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'REGISTRATION_ERROR',
          message: 'Internal server error during registration'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * POST /auth/refresh
   * Demo token refresh endpoint
   */
  router.post('/refresh', async (req: Request, res: Response) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REFRESH_TOKEN',
            message: 'Refresh token is required'
          },
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Demo token refresh (in production, validate refresh token)
      const newToken = Buffer.from(JSON.stringify({
        sub: 'demo-user',
        email: 'demo@pharmaflow.com',
        role: 'SALES_REP',
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60)
      })).toString('base64');

      return res.json({
        success: true,
        data: {
          accessToken: newToken,
          refreshToken: `refresh_${newToken}`,
          expiresIn: 86400
        },
        message: 'Token refreshed successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Token refresh error:', error);
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_REFRESH_TOKEN',
          message: 'Invalid or expired refresh token'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * POST /auth/logout
   * Demo logout endpoint
   */
  router.post('/logout', async (req: Request, res: Response) => {
    try {
      return res.json({
        success: true,
        data: {},
        message: 'Logout successful',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Logout error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: 'LOGOUT_ERROR',
          message: 'Internal server error during logout'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  /**
   * GET /auth/profile
   * Demo profile endpoint
   */
  router.get('/profile', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          error: {
            code: 'MISSING_TOKEN',
            message: 'Authorization token is required'
          },
          timestamp: new Date().toISOString(),
          requestId: req.headers['x-request-id'] || 'unknown'
        });
      }

      // Demo profile response
      const demoProfile = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'demo@pharmaflow.com',
        firstName: 'Demo',
        lastName: 'User',
        role: 'SALES_REP',
        company: 'PharmaFlow Demo',
        permissions: ['VIEW_CUSTOMERS', 'MANAGE_DGDA_SUBMISSIONS']
      };

      return res.json({
        success: true,
        data: {
          user: demoProfile
        },
        message: 'Profile retrieved successfully',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });

    } catch (error) {
      console.error('Profile error:', error);
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        },
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    }
  });

  return router;
};