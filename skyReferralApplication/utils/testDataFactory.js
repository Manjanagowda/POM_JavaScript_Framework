import { logger } from './logger.js';
import { SPECIAL_CHARACTERS } from './constants.js';

/**
 * Test Data Factory
 * Provides utility functions to generate test data
 */

/**
 * Generate random string
 * @param {number} length - Length of string
 * @param {string} [charset='alphanumeric'] - Character set: 'alphanumeric', 'alpha', 'numeric', 'special'
 * @returns {string}
 */
export function generateRandomString(length, charset = 'alphanumeric') {
  const charsets = {
    alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    numeric: '0123456789',
    alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    special: SPECIAL_CHARACTERS,
  };

  const chars = charsets[charset] || charsets.alphanumeric;
  let result = '';

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

/**
 * Generate random email
 * @param {string} [domain='example.com'] - Email domain
 * @returns {string}
 */
export function generateRandomEmail(domain = 'example.com') {
  const username = generateRandomString(10, 'alpha').toLowerCase();
  const timestamp = Date.now();
  return `${username}.${timestamp}@${domain}`;
}

/**
 * Generate random phone number
 * @param {string} [format='US'] - Phone format: 'US', 'UK', 'numeric'
 * @returns {string}
 */
export function generateRandomPhone(format = 'US') {
  const formats = {
    US: () => {
      const area = Math.floor(Math.random() * 900) + 100;
      const prefix = Math.floor(Math.random() * 900) + 100;
      const line = Math.floor(Math.random() * 9000) + 1000;
      return `+1-${area}-${prefix}-${line}`;
    },
    UK: () => {
      const area = Math.floor(Math.random() * 9000) + 1000;
      const number = Math.floor(Math.random() * 900000) + 100000;
      return `+44-${area}-${number}`;
    },
    numeric: () => {
      return generateRandomString(10, 'numeric');
    },
  };

  return formats[format] ? formats[format]() : formats.numeric();
}

/**
 * Generate random password
 * @param {number} [length=12] - Password length
 * @param {object} [options] - Password options
 * @param {boolean} [options.includeUppercase=true] - Include uppercase letters
 * @param {boolean} [options.includeLowercase=true] - Include lowercase letters
 * @param {boolean} [options.includeNumbers=true] - Include numbers
 * @param {boolean} [options.includeSpecial=true] - Include special characters
 * @returns {string}
 */
export function generateRandomPassword(length = 12, options = {}) {
  const {
    includeUppercase = true,
    includeLowercase = true,
    includeNumbers = true,
    includeSpecial = true,
  } = options;

  let charset = '';
  let password = '';

  if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (includeNumbers) charset += '0123456789';
  if (includeSpecial) charset += SPECIAL_CHARACTERS;

  if (charset === '') {
    throw new Error('At least one character set must be enabled');
  }

  // Ensure at least one character from each enabled set
  if (includeUppercase) password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(Math.floor(Math.random() * 26));
  if (includeLowercase) password += 'abcdefghijklmnopqrstuvwxyz'.charAt(Math.floor(Math.random() * 26));
  if (includeNumbers) password += '0123456789'.charAt(Math.floor(Math.random() * 10));
  if (includeSpecial) password += SPECIAL_CHARACTERS.charAt(Math.floor(Math.random() * SPECIAL_CHARACTERS.length));

  // Fill remaining length
  for (let i = password.length; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }

  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Generate random date
 * @param {Date} [start] - Start date
 * @param {Date} [end] - End date
 * @returns {Date}
 */
export function generateRandomDate(start = new Date(2020, 0, 1), end = new Date()) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

/**
 * Generate random number in range
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number}
 */
export function generateRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random boolean
 * @returns {boolean}
 */
export function generateRandomBoolean() {
  return Math.random() >= 0.5;
}

/**
 * Pick random item from array
 * @param {Array} array - Array to pick from
 * @returns {any}
 */
export function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Generate user test data
 * @param {object} [overrides] - Override specific fields
 * @returns {object}
 */
export function generateUserData(overrides = {}) {
  const firstName = pickRandom(['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana']);
  const lastName = pickRandom(['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia']);

  const userData = {
    firstName,
    lastName,
    email: generateRandomEmail(),
    password: generateRandomPassword(12),
    phone: generateRandomPhone('US'),
    age: generateRandomNumber(18, 80),
    isActive: generateRandomBoolean(),
    createdAt: generateRandomDate(),
    ...overrides,
  };

  logger.debug('Generated user data', userData);
  return userData;
}

/**
 * Generate address test data
 * @param {object} [overrides] - Override specific fields
 * @returns {object}
 */
export function generateAddressData(overrides = {}) {
  const streets = ['Main St', 'Oak Ave', 'Pine Rd', 'Elm St', 'Maple Dr'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'];
  const states = ['NY', 'CA', 'IL', 'TX', 'AZ'];

  return {
    street: `${generateRandomNumber(100, 9999)} ${pickRandom(streets)}`,
    city: pickRandom(cities),
    state: pickRandom(states),
    zipCode: generateRandomString(5, 'numeric'),
    country: 'USA',
    ...overrides,
  };
}

/**
 * Generate product test data
 * @param {object} [overrides] - Override specific fields
 * @returns {object}
 */
export function generateProductData(overrides = {}) {
  const productNames = ['Widget', 'Gadget', 'Tool', 'Device', 'Instrument'];
  const productTypes = ['Premium', 'Standard', 'Basic', 'Deluxe', 'Pro'];

  return {
    name: `${pickRandom(productTypes)} ${pickRandom(productNames)}`,
    sku: `SKU-${generateRandomString(8, 'alphanumeric').toUpperCase()}`,
    price: parseFloat((generateRandomNumber(10, 1000) + Math.random()).toFixed(2)),
    quantity: generateRandomNumber(0, 1000),
    inStock: generateRandomBoolean(),
    description: `This is a test product: ${generateRandomString(50)}`,
    ...overrides,
  };
}

/**
 * Generate order test data
 * @param {object} [overrides] - Override specific fields
 * @returns {object}
 */
export function generateOrderData(overrides = {}) {
  const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  return {
    orderId: `ORD-${generateRandomString(10, 'alphanumeric').toUpperCase()}`,
    customerId: `CUST-${generateRandomNumber(1000, 9999)}`,
    status: pickRandom(statuses),
    total: parseFloat((generateRandomNumber(50, 5000) + Math.random()).toFixed(2)),
    items: generateRandomNumber(1, 10),
    orderDate: generateRandomDate(),
    ...overrides,
  };
}

/**
 * Generate credit card test data (fake, for testing only)
 * @returns {object}
 */
export function generateCreditCardData() {
  return {
    number: '4111111111111111', // Test card number
    cvv: generateRandomString(3, 'numeric'),
    expiryMonth: String(generateRandomNumber(1, 12)).padStart(2, '0'),
    expiryYear: String(generateRandomNumber(2025, 2030)),
    cardholderName: 'Test User',
  };
}

/**
 * Generate unique identifier
 * @param {string} [prefix=''] - Optional prefix
 * @returns {string}
 */
export function generateUniqueId(prefix = '') {
  const timestamp = Date.now();
  const random = generateRandomString(6, 'alphanumeric').toUpperCase();
  return prefix ? `${prefix}-${timestamp}-${random}` : `${timestamp}-${random}`;
}

/**
 * Wait for random time (useful for simulating human behavior)
 * @param {number} [minMs=500] - Minimum wait time in ms
 * @param {number} [maxMs=2000] - Maximum wait time in ms
 * @returns {Promise<void>}
 */
export async function randomWait(minMs = 500, maxMs = 2000) {
  const waitTime = generateRandomNumber(minMs, maxMs);
  await new Promise(resolve => setTimeout(resolve, waitTime));
}

export default {
  generateRandomString,
  generateRandomEmail,
  generateRandomPhone,
  generateRandomPassword,
  generateRandomDate,
  generateRandomNumber,
  generateRandomBoolean,
  pickRandom,
  generateUserData,
  generateAddressData,
  generateProductData,
  generateOrderData,
  generateCreditCardData,
  generateUniqueId,
  randomWait,
};
