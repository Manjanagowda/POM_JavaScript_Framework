import { chromium } from '@playwright/test';
import { LoginPage } from './pages/LoginPage.js';
import users from './data/users.json' assert { type: 'json' };
import { logger } from './utils/logger.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

/**
 * Global Setup
 * Runs once before all tests
 * Use this for one-time setup like authentication state
 */

dotenv.config();

async function globalSetup() {
  logger.separator('GLOBAL SETUP');
  logger.info('Starting global setup...');

  try {
    // Create auth directory if it doesn't exist
    const authDir = './auth';
    if (!fs.existsSync(authDir)) {
      fs.mkdirSync(authDir, { recursive: true });
      logger.info('Created auth directory');
    }

    // Launch browser
    logger.info('Launching browser for authentication...');
    const browser = await chromium.launch({
      headless: true,
    });

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
    });

    const page = await context.newPage();

    // Perform login
    logger.info('Performing authentication...');
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    const user = users.automation;
    await loginPage.login(user.email, user.password);
    await loginPage.verifyLoginSuccess();

    logger.info('Authentication successful');

    // Save authentication state
    const authFile = path.join(authDir, 'auth-state.json');
    await context.storageState({ path: authFile });
    logger.info(`Authentication state saved to: ${authFile}`);

    // Close browser
    await browser.close();
    logger.info('Browser closed');

    logger.separator('GLOBAL SETUP COMPLETE');
    return;
  } catch (error) {
    logger.error('Global setup failed:', error);
    throw error;
  }
}

export default globalSetup;
