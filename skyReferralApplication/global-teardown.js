import { logger } from './utils/logger.js';
import fs from 'fs';
import path from 'path';

/**
 * Global Teardown
 * Runs once after all tests
 * Use this for cleanup tasks
 */

async function globalTeardown() {
  logger.separator('GLOBAL TEARDOWN');
  logger.info('Starting global teardown...');

  try {
    // Clean up authentication state files
    const authDir = './auth';
    if (fs.existsSync(authDir)) {
      const authFile = path.join(authDir, 'auth-state.json');
      if (fs.existsSync(authFile)) {
        fs.unlinkSync(authFile);
        logger.info('Removed authentication state file');
      }

      // Remove auth directory if empty
      const files = fs.readdirSync(authDir);
      if (files.length === 0) {
        fs.rmdirSync(authDir);
        logger.info('Removed empty auth directory');
      }
    }

    // Additional cleanup tasks can be added here
    // For example:
    // - Close database connections
    // - Clean up test data
    // - Send test completion notifications
    // - Archive test artifacts

    logger.info('Cleanup completed');
    logger.separator('GLOBAL TEARDOWN COMPLETE');
  } catch (error) {
    logger.error('Global teardown error:', error);
    // Don't throw error to avoid masking test results
  }
}

export default globalTeardown;
