/**
 * Constants
 * Centralized constants for the test framework
 */

// Application URLs
export const URLS = {
  BASE: process.env.BASE_URL || 'https://dev-referrals.skypoint.ai/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
};

// Timeouts (in milliseconds)
export const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 30000,
  EXTRA_LONG: 60000,
  PAGE_LOAD: 30000,
  API_REQUEST: 15000,
};

// Test data constants
export const TEST_DATA = {
  DEFAULT_PASSWORD_LENGTH: 12,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  DEFAULT_RETRY_COUNT: 3,
  DEFAULT_RETRY_DELAY: 1000,
};

// API endpoints
export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  REFRESH_TOKEN: '/api/auth/refresh',
  USER_PROFILE: '/api/user/profile',
  USERS: '/api/users',
};

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

// Browser contexts
export const BROWSERS = {
  CHROMIUM: 'chromium',
  FIREFOX: 'firefox',
  WEBKIT: 'webkit',
};

// User roles
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  AUTOMATION: 'automation_user',
  GUEST: 'guest',
};

// Element states
export const ELEMENT_STATES = {
  VISIBLE: 'visible',
  HIDDEN: 'hidden',
  ATTACHED: 'attached',
  DETACHED: 'detached',
  ENABLED: 'enabled',
  DISABLED: 'disabled',
};

// Test tags
export const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  CRITICAL: '@critical',
  AUTH: '@auth',
  API: '@api',
  UI: '@ui',
};

// Error messages
export const ERROR_MESSAGES = {
  LOGIN_FAILED: 'Login failed',
  INVALID_CREDENTIALS: 'Invalid credentials',
  TIMEOUT: 'Operation timed out',
  ELEMENT_NOT_FOUND: 'Element not found',
  NETWORK_ERROR: 'Network error occurred',
};

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  SAVE_SUCCESS: 'Saved successfully',
  UPDATE_SUCCESS: 'Updated successfully',
  DELETE_SUCCESS: 'Deleted successfully',
};

// Locator strategies
export const LOCATOR_STRATEGIES = {
  ID: 'id',
  CSS: 'css',
  XPATH: 'xpath',
  TEXT: 'text',
  DATA_TESTID: 'data-testid',
};

// Date formats
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  US: 'MM/DD/YYYY',
  EU: 'DD/MM/YYYY',
  TIMESTAMP: 'YYYY-MM-DD HH:mm:ss',
};

// Screenshot types
export const SCREENSHOT_TYPES = {
  FULL_PAGE: 'fullPage',
  VIEWPORT: 'viewport',
  ELEMENT: 'element',
};

// Video settings
export const VIDEO_SETTINGS = {
  SIZE: { width: 1920, height: 1080 },
  FRAMERATE: 25,
};

// Environment types
export const ENVIRONMENTS = {
  DEV: 'dev',
  STAGING: 'staging',
  PRODUCTION: 'production',
  LOCAL: 'local',
};

// Log levels
export const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

// File paths
export const FILE_PATHS = {
  ARTIFACTS: './artifacts',
  SCREENSHOTS: './artifacts/screenshots',
  VIDEOS: './artifacts/videos',
  TRACES: './artifacts/traces',
  REPORTS: './playwright-report',
  TEST_DATA: './data',
};

// Regex patterns
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s-()]+$/,
  URL: /^https?:\/\/.+/,
  NUMERIC: /^\d+$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
};

// Special characters for password validation
export const SPECIAL_CHARACTERS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Default wait intervals
export const WAIT_INTERVALS = {
  FAST: 100,
  NORMAL: 500,
  SLOW: 1000,
};

export default {
  URLS,
  TIMEOUTS,
  TEST_DATA,
  API_ENDPOINTS,
  HTTP_STATUS,
  BROWSERS,
  USER_ROLES,
  ELEMENT_STATES,
  TEST_TAGS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  LOCATOR_STRATEGIES,
  DATE_FORMATS,
  SCREENSHOT_TYPES,
  VIDEO_SETTINGS,
  ENVIRONMENTS,
  LOG_LEVELS,
  FILE_PATHS,
  REGEX_PATTERNS,
  SPECIAL_CHARACTERS,
  WAIT_INTERVALS,
};
