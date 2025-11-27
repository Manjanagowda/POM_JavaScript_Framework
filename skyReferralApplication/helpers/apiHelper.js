import { request } from '@playwright/test';
import { logger } from '../utils/logger.js';

/**
 * API Helper
 * Provides utility functions for API testing and authentication
 */

export class APIHelper {
  /**
   * @param {string} baseURL
   */
  constructor(baseURL) {
    this.baseURL = baseURL || process.env.BASE_URL || 'https://dev-referrals.skypoint.ai/';
    this.apiContext = null;
  }

  /**
   * Initialize API context
   * @returns {Promise<void>}
   */
  async init() {
    this.apiContext = await request.newContext({
      baseURL: this.baseURL,
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      ignoreHTTPSErrors: true,
    });
    logger.info('API context initialized');
  }

  /**
   * Login via API
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{token: string, cookies: Array}>}
   */
  async loginViaAPI(email, password) {
    logger.info(`Attempting API login for: ${email}`);

    try {
      if (!this.apiContext) {
        await this.init();
      }

      // Note: Update this endpoint and payload based on your actual API
      const response = await this.apiContext.post('/api/auth/login', {
        data: {
          email: email,
          password: password,
        },
      });

      if (!response.ok()) {
        const errorBody = await response.text();
        logger.error(`API login failed with status ${response.status()}: ${errorBody}`);
        throw new Error(`Login failed: ${response.status()} ${response.statusText()}`);
      }

      const responseData = await response.json();
      const cookies = response.headers()['set-cookie'];

      logger.info('API login successful');

      return {
        token: responseData.token || responseData.accessToken,
        cookies: cookies,
        userData: responseData.user,
      };
    } catch (error) {
      logger.error(`API login error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create authenticated context with stored auth state
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{storageState: object}>}
   */
  async createAuthContext(email, password) {
    logger.info('Creating authenticated context');

    const authData = await this.loginViaAPI(email, password);

    // Create storage state with authentication
    const storageState = {
      cookies: [],
      origins: [
        {
          origin: this.baseURL,
          localStorage: [
            {
              name: 'authToken',
              value: authData.token,
            },
          ],
        },
      ],
    };

    logger.info('Auth context created successfully');
    return { storageState, authData };
  }

  /**
   * Make GET request
   * @param {string} endpoint
   * @param {object} [options]
   * @returns {Promise<any>}
   */
  async get(endpoint, options = {}) {
    logger.debug(`GET request to: ${endpoint}`);

    if (!this.apiContext) {
      await this.init();
    }

    const response = await this.apiContext.get(endpoint, options);

    if (!response.ok()) {
      logger.error(`GET request failed: ${response.status()} ${response.statusText()}`);
    }

    return response;
  }

  /**
   * Make POST request
   * @param {string} endpoint
   * @param {object} data
   * @param {object} [options]
   * @returns {Promise<any>}
   */
  async post(endpoint, data, options = {}) {
    logger.debug(`POST request to: ${endpoint}`);

    if (!this.apiContext) {
      await this.init();
    }

    const response = await this.apiContext.post(endpoint, {
      data: data,
      ...options,
    });

    if (!response.ok()) {
      logger.error(`POST request failed: ${response.status()} ${response.statusText()}`);
    }

    return response;
  }

  /**
   * Make PUT request
   * @param {string} endpoint
   * @param {object} data
   * @param {object} [options]
   * @returns {Promise<any>}
   */
  async put(endpoint, data, options = {}) {
    logger.debug(`PUT request to: ${endpoint}`);

    if (!this.apiContext) {
      await this.init();
    }

    const response = await this.apiContext.put(endpoint, {
      data: data,
      ...options,
    });

    if (!response.ok()) {
      logger.error(`PUT request failed: ${response.status()} ${response.statusText()}`);
    }

    return response;
  }

  /**
   * Make DELETE request
   * @param {string} endpoint
   * @param {object} [options]
   * @returns {Promise<any>}
   */
  async delete(endpoint, options = {}) {
    logger.debug(`DELETE request to: ${endpoint}`);

    if (!this.apiContext) {
      await this.init();
    }

    const response = await this.apiContext.delete(endpoint, options);

    if (!response.ok()) {
      logger.error(`DELETE request failed: ${response.status()} ${response.statusText()}`);
    }

    return response;
  }

  /**
   * Dispose API context
   */
  async dispose() {
    if (this.apiContext) {
      await this.apiContext.dispose();
      logger.info('API context disposed');
    }
  }
}

/**
 * Create a new API helper instance
 * @param {string} [baseURL]
 * @returns {APIHelper}
 */
export function createAPIHelper(baseURL) {
  return new APIHelper(baseURL);
}
