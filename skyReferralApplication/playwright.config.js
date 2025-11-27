import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

/**
 * Playwright Test Configuration for SkyReferral Application
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Test directory
  testDir: './tests',

  // Output directory for test artifacts
  outputDir: './artifacts',

  // Maximum time one test can run
  timeout: 60 * 1000,

  // Test execution settings
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,

  // Reporter configuration
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    // Uncomment below to enable Allure reporting
    // ['allure-playwright', {
    //   outputFolder: 'allure-results',
    //   detail: true,
    //   suiteTitle: true
    // }]
  ],

  // Shared settings for all projects
  use: {
    // Base URL for the application under test
    baseURL: process.env.BASE_URL || 'https://dev-referrals.skypoint.ai/',

    // Browser context options
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // Viewport settings
    viewport: { width: 1920, height: 1080 },

    // Action timeout
    actionTimeout: 15 * 1000,

    // Navigation timeout
    navigationTimeout: 30 * 1000,

    // Ignore HTTPS errors
    ignoreHTTPSErrors: true,

    // Permissions
    permissions: [],

    // Locale and timezone
    locale: 'en-US',
    timezoneId: 'America/New_York',

    // Custom user agent (optional)
    // userAgent: 'SkyReferral-Automation-Bot',
  },

  // Global setup and teardown
  // globalSetup: './global-setup.js',
  // globalTeardown: './global-teardown.js',

  // Configure projects for browsers
  // By default, only Chromium (Chrome) is enabled for faster test execution
  // Uncomment Firefox and WebKit projects below to enable cross-browser testing
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
        launchOptions: {
          args: ['--start-maximized']
        }
      },
    },

    // Uncomment below to enable Firefox testing
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     browserName: 'firefox',
    //   },
    // },

    // Uncomment below to enable WebKit (Safari) testing
    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     browserName: 'webkit',
    //   },
    // },

    // Mobile viewports (optional)
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    // Branded browsers (optional)
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  // Web server configuration (if needed to run local dev server)
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://127.0.0.1:3000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120 * 1000,
  // },
});
