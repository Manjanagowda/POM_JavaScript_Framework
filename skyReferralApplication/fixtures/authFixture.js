import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { APIHelper } from '../helpers/apiHelper.js';
import users from '../data/users.json' assert { type: 'json' };
import { logger } from '../utils/logger.js';

/**
 * Extended test fixture with authentication setup
 * Provides authenticated page context for tests
 */

export const test = base.extend({
  /**
   * Authenticated page fixture
   * Automatically logs in before tests that use this fixture
   */
  authenticatedPage: async ({ page }, use) => {
    logger.info('Setting up authenticated page');

    const loginPage = new LoginPage(page);
    await loginPage.goto();

    const user = users.automation;
    await loginPage.login(user.email, user.password);
    await loginPage.verifyLoginSuccess();

    logger.info('Authenticated page ready');

    await use(page);

    logger.info('Tearing down authenticated page');
  },

  /**
   * API Helper fixture
   */
  apiHelper: async ({}, use) => {
    logger.info('Creating API helper');

    const apiHelper = new APIHelper();
    await apiHelper.init();

    await use(apiHelper);

    logger.info('Disposing API helper');
    await apiHelper.dispose();
  },

  /**
   * Authenticated API context fixture
   */
  authenticatedAPI: async ({}, use) => {
    logger.info('Setting up authenticated API context');

    const apiHelper = new APIHelper();
    await apiHelper.init();

    const user = users.automation;
    const authData = await apiHelper.loginViaAPI(user.email, user.password);

    await use({ apiHelper, authData });

    logger.info('Tearing down authenticated API context');
    await apiHelper.dispose();
  },

  /**
   * Test data fixture
   */
  testUsers: async ({}, use) => {
    await use(users);
  },

  /**
   * LoginPage fixture
   */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
});

export { expect } from '@playwright/test';
