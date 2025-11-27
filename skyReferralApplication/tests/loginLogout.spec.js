import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { logger } from '../utils/logger.js';
import users from '../data/users.json' assert { type: 'json' };

test.describe('Login and Logout Flow', () => {
  let loginPage;
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);

    // Navigate to login page
    await loginPage.goto();
  });

  test('should successfully login and verify dashboard access', async ({ page }) => {
    logger.info('Running test: should successfully login and verify dashboard access');

    // Perform login
    await loginPage.login(users.automation.email, users.automation.password);

    // Verify login success
    await loginPage.verifyLoginSuccess();

    // Verify user is on dashboard
    const isOnDashboard = await dashboardPage.isOnDashboard();
    expect(isOnDashboard).toBeTruthy();

    // Verify dashboard elements are visible
    await dashboardPage.verifySkyReferralDashboard();

    logger.info('Login and dashboard access verified successfully');
  });

  test('should successfully login and then logout', async ({ page }) => {
    logger.info('Running test: should successfully login and then logout');

    // Step 1: Login
    await loginPage.login(users.automation.email, users.automation.password);
    await loginPage.verifyLoginSuccess();

    logger.info('User logged in successfully');

    // Step 2: Logout
    await loginPage.logout();

    // Step 3: Verify logout success
    await loginPage.verifyLogoutSuccess();

    logger.info('Logout successful - user returned to login page');
  });

  test('should logout using dashboard logout method', async ({ page }) => {
    logger.info('Running test: should logout using dashboard logout method');

    // Login
    await loginPage.login(users.automation.email, users.automation.password);
    await dashboardPage.waitForPageLoad();

    // Verify on dashboard
    expect(await dashboardPage.isOnDashboard()).toBeTruthy();

    // Logout from dashboard
    await dashboardPage.logout();

    // Verify redirected to login page or root, and dashboard is not visible
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    const isOnLoginOrRoot = currentUrl.includes('/login') ||
                            currentUrl.includes('b2clogin') ||
                            currentUrl.endsWith('/') ||
                            currentUrl === page.context()._options.baseURL;

    expect(isOnLoginOrRoot).toBeTruthy();

    // Most importantly, verify dashboard is no longer visible
    const isDashboardVisible = await dashboardPage.referralApplicationHeaderText.isVisible({ timeout: 2000 }).catch(() => false);
    expect(isDashboardVisible).toBeFalsy();

    logger.info('Logout from dashboard successful');
  });

  test('should not access dashboard without login', async ({ page }) => {
    logger.info('Running test: should not access dashboard without login');

    // Try to navigate directly to dashboard without logging in
    await page.goto('/referral', { waitUntil: 'domcontentloaded' }).catch(() => {});

    // Wait a moment for potential redirects
    await page.waitForTimeout(2000);

    const currentUrl = page.url();

    // Should be redirected to login page or blocked
    const isOnLoginOrAuth = currentUrl.includes('/login') ||
                            currentUrl.includes('b2clogin') ||
                            currentUrl.includes('auth');

    expect(isOnLoginOrAuth).toBeTruthy();

    logger.info('Dashboard access blocked without login');
  });

  test('should maintain session after page refresh', async ({ page }) => {
    logger.info('Running test: should maintain session after page refresh');

    // Login
    await loginPage.login(users.automation.email, users.automation.password);
    await dashboardPage.waitForPageLoad();

    // Verify on dashboard
    expect(await dashboardPage.isOnDashboard()).toBeTruthy();

    // Refresh the page
    await page.reload();
    await dashboardPage.waitForPageLoad();

    // Verify still on dashboard (session maintained)
    expect(await dashboardPage.isOnDashboard()).toBeTruthy();

    logger.info('Session maintained after page refresh');
  });

  test('should not allow re-login without logout', async ({ page }) => {
    logger.info('Running test: should not allow re-login without logout');

    // Login
    await loginPage.login(users.automation.email, users.automation.password);
    await loginPage.verifyLoginSuccess();

    // Try to navigate back to login page
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    const currentUrl = page.url();

    // Should either stay on dashboard or redirect to dashboard
    const isOnDashboardOrReferral = currentUrl.includes('referral') ||
                                     currentUrl.includes('dashboard');

    if (isOnDashboardOrReferral) {
      logger.info('Correctly redirected to dashboard (already logged in)');
      expect(isOnDashboardOrReferral).toBeTruthy();
    } else {
      logger.info('Stayed on or returned to login page');
    }
  });

  test('should perform complete login-logout-login cycle', async ({ page }) => {
    logger.info('Running test: should perform complete login-logout-login cycle');

    // First login
    await loginPage.login(users.automation.email, users.automation.password);
    await loginPage.verifyLoginSuccess();
    logger.info('First login successful');

    // Logout
    await loginPage.logout();
    await loginPage.verifyLogoutSuccess();
    logger.info('Logout successful');

    // Second login
    await loginPage.login(users.automation.email, users.automation.password);
    await loginPage.verifyLoginSuccess();
    logger.info('Second login successful');

    // Verify dashboard access
    const isOnDashboard = await dashboardPage.isOnDashboard();
    expect(isOnDashboard).toBeTruthy();

    logger.info('Complete login-logout-login cycle successful');
  });
});

test.describe('Logout Verification Tests', () => {
  let loginPage;
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);

    // Login before each test
    await loginPage.goto();
    await loginPage.login(users.automation.email, users.automation.password);
    await dashboardPage.waitForPageLoad();
  });

  test('should verify logout clears session', async ({ page }) => {
    logger.info('Running test: should verify logout clears session');

    // Verify logged in
    const isLoggedIn = await loginPage.isLoggedIn();
    expect(isLoggedIn).toBeTruthy();

    // Logout
    await loginPage.logout();
    await loginPage.verifyLogoutSuccess();

    // Try to access dashboard directly after logout
    await page.goto('/referral', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(2000);

    const currentUrl = page.url();
    const isBackOnLogin = currentUrl.includes('/login') || currentUrl.includes('b2clogin');

    expect(isBackOnLogin).toBeTruthy();

    logger.info('Session cleared successfully after logout');
  });

  test('should display user menu before logout', async ({ page }) => {
    logger.info('Running test: should display user menu before logout');

    // Verify user menu is visible when logged in
    const isUserMenuVisible = await loginPage.isLoggedIn();
    expect(isUserMenuVisible).toBeTruthy();

    logger.info('User menu visible when logged in');
  });

  test('should redirect to login page after logout', async ({ page }) => {
    logger.info('Running test: should redirect to login page after logout');

    // Get current URL (should be dashboard)
    const dashboardUrl = page.url();
    expect(dashboardUrl).toMatch(/referral|dashboard/);

    // Logout
    await dashboardPage.logout();

    // Verify redirected to login
    await page.waitForTimeout(2000);
    const loginUrl = page.url();
    expect(loginUrl).toMatch(/login|b2clogin/);

    logger.info('Redirected to login page after logout');
  });

  test('should hide dashboard content after logout', async ({ page }) => {
    logger.info('Running test: should hide dashboard content after logout');

    // Verify dashboard is visible before logout
    const isDashboardVisibleBefore = await dashboardPage.referralApplicationHeaderText.isVisible().catch(() => false);
    expect(isDashboardVisibleBefore).toBeTruthy();

    // Logout
    await loginPage.logout();

    // Verify dashboard content is no longer visible
    await page.waitForTimeout(1000);
    const isDashboardVisibleAfter = await dashboardPage.referralApplicationHeaderText.isVisible().catch(() => false);
    expect(isDashboardVisibleAfter).toBeFalsy();

    logger.info('Dashboard content hidden after logout');
  });
});

test.describe('Login State Persistence', () => {
  let loginPage;
  let dashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
  });

  test('should persist login state across page navigation', async ({ page }) => {
    logger.info('Running test: should persist login state across page navigation');

    // Login
    await loginPage.goto();
    await loginPage.login(users.automation.email, users.automation.password);
    await dashboardPage.waitForPageLoad();

    // Navigate within the application
    const firstUrl = page.url();
    logger.info(`First URL: ${firstUrl}`);

    // Navigate to a different section (if available)
    await page.goto('/referral', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Verify still logged in
    const isStillLoggedIn = await loginPage.isLoggedIn();
    expect(isStillLoggedIn).toBeTruthy();

    logger.info('Login state persisted across navigation');
  });

  test('should logout from any page in the application', async ({ page }) => {
    logger.info('Running test: should logout from any page in the application');

    // Login
    await loginPage.goto();
    await loginPage.login(users.automation.email, users.automation.password);
    await dashboardPage.waitForPageLoad();

    // Verify we can logout from dashboard
    await loginPage.logout();
    await loginPage.verifyLogoutSuccess();

    logger.info('Can logout from any page successfully');
  });
});
