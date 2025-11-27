import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

/**
 * Custom Assertions
 * Provides reusable assertion functions for common test scenarios
 */

/**
 * Assert that URL contains expected path
 * @param {import('@playwright/test').Page} page
 * @param {string} expectedPath
 */
export async function assertUrlContains(page, expectedPath) {
  logger.info(`Asserting URL contains: ${expectedPath}`);
  const currentUrl = page.url();
  expect(currentUrl).toContain(expectedPath);
  logger.info('URL assertion passed');
}

/**
 * Assert that URL matches pattern
 * @param {import('@playwright/test').Page} page
 * @param {RegExp} pattern
 */
export async function assertUrlMatches(page, pattern) {
  logger.info(`Asserting URL matches pattern: ${pattern}`);
  const currentUrl = page.url();
  expect(currentUrl).toMatch(pattern);
  logger.info('URL pattern assertion passed');
}

/**
 * Assert element is visible and contains text
 * @param {import('@playwright/test').Locator} locator
 * @param {string} expectedText
 */
export async function assertElementContainsText(locator, expectedText) {
  logger.info(`Asserting element contains text: ${expectedText}`);
  await expect(locator).toBeVisible();
  await expect(locator).toContainText(expectedText);
  logger.info('Element text assertion passed');
}

/**
 * Assert multiple elements are visible
 * @param {Array<import('@playwright/test').Locator>} locators
 */
export async function assertElementsVisible(locators) {
  logger.info(`Asserting ${locators.length} elements are visible`);
  for (const locator of locators) {
    await expect(locator).toBeVisible();
  }
  logger.info('All elements visible assertion passed');
}

/**
 * Assert response status code
 * @param {import('@playwright/test').Response} response
 * @param {number} expectedStatus
 */
export async function assertResponseStatus(response, expectedStatus) {
  logger.info(`Asserting response status: ${expectedStatus}`);
  expect(response.status()).toBe(expectedStatus);
  logger.info('Response status assertion passed');
}

/**
 * Assert API response contains data
 * @param {object} response
 * @param {string} key
 * @param {any} expectedValue
 */
export function assertResponseContains(response, key, expectedValue) {
  logger.info(`Asserting response contains ${key}: ${expectedValue}`);
  expect(response).toHaveProperty(key);
  if (expectedValue !== undefined) {
    expect(response[key]).toBe(expectedValue);
  }
  logger.info('Response data assertion passed');
}

/**
 * Assert page has no console errors
 * @param {import('@playwright/test').Page} page
 * @param {Array<string>} errors
 */
export function assertNoConsoleErrors(page, errors) {
  logger.info('Asserting no console errors');
  const criticalErrors = errors.filter(msg =>
    msg.type() === 'error' && !msg.text().includes('favicon')
  );
  expect(criticalErrors).toHaveLength(0);
  logger.info('No console errors assertion passed');
}

/**
 * Assert element attribute value
 * @param {import('@playwright/test').Locator} locator
 * @param {string} attribute
 * @param {string|RegExp} expectedValue
 */
export async function assertElementAttribute(locator, attribute, expectedValue) {
  logger.info(`Asserting element ${attribute} attribute`);
  await expect(locator).toHaveAttribute(attribute, expectedValue);
  logger.info('Element attribute assertion passed');
}

/**
 * Assert element count
 * @param {import('@playwright/test').Locator} locator
 * @param {number} expectedCount
 */
export async function assertElementCount(locator, expectedCount) {
  logger.info(`Asserting element count: ${expectedCount}`);
  await expect(locator).toHaveCount(expectedCount);
  logger.info('Element count assertion passed');
}

/**
 * Assert local storage item
 * @param {import('@playwright/test').Page} page
 * @param {string} key
 * @param {string} expectedValue
 */
export async function assertLocalStorageItem(page, key, expectedValue) {
  logger.info(`Asserting localStorage item: ${key}`);
  const value = await page.evaluate((key) => localStorage.getItem(key), key);
  expect(value).toBe(expectedValue);
  logger.info('localStorage assertion passed');
}

/**
 * Assert session storage item
 * @param {import('@playwright/test').Page} page
 * @param {string} key
 * @param {string} expectedValue
 */
export async function assertSessionStorageItem(page, key, expectedValue) {
  logger.info(`Asserting sessionStorage item: ${key}`);
  const value = await page.evaluate((key) => sessionStorage.getItem(key), key);
  expect(value).toBe(expectedValue);
  logger.info('sessionStorage assertion passed');
}

/**
 * Assert cookie exists
 * @param {import('@playwright/test').Page} page
 * @param {string} cookieName
 */
export async function assertCookieExists(page, cookieName) {
  logger.info(`Asserting cookie exists: ${cookieName}`);
  const cookies = await page.context().cookies();
  const cookie = cookies.find(c => c.name === cookieName);
  expect(cookie).toBeDefined();
  logger.info('Cookie assertion passed');
}

/**
 * Assert element is enabled
 * @param {import('@playwright/test').Locator} locator
 */
export async function assertElementEnabled(locator) {
  logger.info('Asserting element is enabled');
  await expect(locator).toBeEnabled();
  logger.info('Element enabled assertion passed');
}

/**
 * Assert element is disabled
 * @param {import('@playwright/test').Locator} locator
 */
export async function assertElementDisabled(locator) {
  logger.info('Asserting element is disabled');
  await expect(locator).toBeDisabled();
  logger.info('Element disabled assertion passed');
}

/**
 * Assert checkbox is checked
 * @param {import('@playwright/test').Locator} locator
 */
export async function assertCheckboxChecked(locator) {
  logger.info('Asserting checkbox is checked');
  await expect(locator).toBeChecked();
  logger.info('Checkbox checked assertion passed');
}

/**
 * Assert page title
 * @param {import('@playwright/test').Page} page
 * @param {string|RegExp} expectedTitle
 */
export async function assertPageTitle(page, expectedTitle) {
  logger.info(`Asserting page title: ${expectedTitle}`);
  await expect(page).toHaveTitle(expectedTitle);
  logger.info('Page title assertion passed');
}
