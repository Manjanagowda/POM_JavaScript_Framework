import { logger } from './logger.js';

/**
 * Wait Utilities
 * Provides reusable wait and retry functions
 */

/**
 * Wait for a specific amount of time
 * @param {number} milliseconds
 * @returns {Promise<void>}
 */
export async function wait(milliseconds) {
  logger.debug(`Waiting for ${milliseconds}ms`);
  await new Promise(resolve => setTimeout(resolve, milliseconds));
}

/**
 * Wait for a condition to be true
 * @param {Function} condition - Function that returns boolean
 * @param {object} options - Options for waiting
 * @param {number} [options.timeout=30000] - Maximum time to wait in ms
 * @param {number} [options.interval=500] - Check interval in ms
 * @param {string} [options.message='Condition not met'] - Error message if timeout
 * @returns {Promise<boolean>}
 */
export async function waitForCondition(condition, options = {}) {
  const {
    timeout = 30000,
    interval = 500,
    message = 'Condition not met within timeout',
  } = options;

  logger.debug(`Waiting for condition (timeout: ${timeout}ms, interval: ${interval}ms)`);

  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      const result = await condition();
      if (result) {
        logger.debug('Condition met successfully');
        return true;
      }
    } catch (error) {
      logger.debug(`Condition check threw error: ${error.message}`);
    }

    await wait(interval);
  }

  logger.error(message);
  throw new Error(`${message} (timeout: ${timeout}ms)`);
}

/**
 * Retry a function multiple times
 * @param {Function} fn - Function to retry
 * @param {object} options - Retry options
 * @param {number} [options.maxRetries=3] - Maximum number of retries
 * @param {number} [options.delay=1000] - Delay between retries in ms
 * @param {Function} [options.onRetry] - Callback on each retry
 * @returns {Promise<any>}
 */
export async function retry(fn, options = {}) {
  const {
    maxRetries = 3,
    delay = 1000,
    onRetry = null,
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      logger.debug(`Attempt ${attempt} of ${maxRetries}`);
      const result = await fn();
      logger.debug(`Attempt ${attempt} succeeded`);
      return result;
    } catch (error) {
      lastError = error;
      logger.warn(`Attempt ${attempt} failed: ${error.message}`);

      if (attempt < maxRetries) {
        if (onRetry) {
          await onRetry(attempt, error);
        }
        logger.debug(`Waiting ${delay}ms before retry`);
        await wait(delay);
      }
    }
  }

  logger.error(`All ${maxRetries} attempts failed`);
  throw lastError;
}

/**
 * Wait for element to be stable (no changes for specified duration)
 * @param {import('@playwright/test').Locator} locator
 * @param {number} [stabilityDuration=1000] - Duration to wait for stability in ms
 * @param {number} [timeout=10000] - Maximum timeout in ms
 * @returns {Promise<void>}
 */
export async function waitForStability(locator, stabilityDuration = 1000, timeout = 10000) {
  logger.debug(`Waiting for element stability (${stabilityDuration}ms stable period)`);

  const startTime = Date.now();
  let lastBoundingBox = null;
  let stableStartTime = null;

  while (Date.now() - startTime < timeout) {
    try {
      const currentBoundingBox = await locator.boundingBox();

      if (!currentBoundingBox) {
        stableStartTime = null;
        await wait(100);
        continue;
      }

      const isBoxSame = lastBoundingBox &&
        currentBoundingBox.x === lastBoundingBox.x &&
        currentBoundingBox.y === lastBoundingBox.y &&
        currentBoundingBox.width === lastBoundingBox.width &&
        currentBoundingBox.height === lastBoundingBox.height;

      if (isBoxSame) {
        if (!stableStartTime) {
          stableStartTime = Date.now();
        } else if (Date.now() - stableStartTime >= stabilityDuration) {
          logger.debug('Element is stable');
          return;
        }
      } else {
        stableStartTime = null;
      }

      lastBoundingBox = currentBoundingBox;
      await wait(100);
    } catch (error) {
      logger.debug(`Error checking stability: ${error.message}`);
      stableStartTime = null;
      await wait(100);
    }
  }

  throw new Error(`Element did not stabilize within ${timeout}ms`);
}

/**
 * Exponential backoff retry
 * @param {Function} fn - Function to retry
 * @param {object} options - Options
 * @param {number} [options.maxRetries=5] - Maximum retries
 * @param {number} [options.initialDelay=1000] - Initial delay in ms
 * @param {number} [options.maxDelay=30000] - Maximum delay in ms
 * @param {number} [options.factor=2] - Backoff factor
 * @returns {Promise<any>}
 */
export async function exponentialBackoff(fn, options = {}) {
  const {
    maxRetries = 5,
    initialDelay = 1000,
    maxDelay = 30000,
    factor = 2,
  } = options;

  let lastError;
  let currentDelay = initialDelay;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      logger.debug(`Exponential backoff attempt ${attempt} of ${maxRetries}`);
      return await fn();
    } catch (error) {
      lastError = error;
      logger.warn(`Attempt ${attempt} failed: ${error.message}`);

      if (attempt < maxRetries) {
        logger.debug(`Waiting ${currentDelay}ms before next attempt`);
        await wait(currentDelay);
        currentDelay = Math.min(currentDelay * factor, maxDelay);
      }
    }
  }

  throw lastError;
}

/**
 * Poll for a value
 * @param {Function} fn - Function that returns a value
 * @param {Function} condition - Function to test the value
 * @param {object} options - Options
 * @param {number} [options.timeout=30000] - Timeout in ms
 * @param {number} [options.interval=500] - Poll interval in ms
 * @returns {Promise<any>}
 */
export async function poll(fn, condition, options = {}) {
  const { timeout = 30000, interval = 500 } = options;

  logger.debug(`Polling for value (timeout: ${timeout}ms, interval: ${interval}ms)`);

  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const value = await fn();

    if (condition(value)) {
      logger.debug('Polling condition met');
      return value;
    }

    await wait(interval);
  }

  throw new Error(`Polling timed out after ${timeout}ms`);
}
