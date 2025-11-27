import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

/**
 * Login Page Object Model (optimized)
 * - More robust locators (fallbacks combined)
 * - Reduced duplicate waits and clearer retry/error handling
 * - Fixed typos and improved method contracts
 */
export class LoginPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;

    // Primary text/headers
    this.welcomeText = page.locator("//h2[text() = 'Welcome!']");
    this.signIntoYourAccountText = page.locator("//p[text() = 'Sign in to your account']");

    // Sign-in option buttons (combine common patterns and keep fallbacks)
    this.signInWithMicrosoftButton = page.locator("button:has-text('Sign In with Microsoft')");
    this.signInWithGoogleButton = page.locator("button:has-text('Sign In with Google')");
    this.signInWithOktaButton = page.locator("button:has-text('Sign In with Okta')");
    this.signInWithEmailAndPasswordButton = page.locator("button:has-text('Sign in with Email & Password'), button:has-text('Sign In with Email & Password'), button:has-text('Email & Password'), button#emailPasswordSignIn, button:has-text('Sign in with Email'), button:has-text('Sign In with Email')");

    // Email / password inputs + fallbacks
    this.emailTextField = page.locator('input[type="email"][title="Please enter a valid email address."], input[type="email"]');
    this.passwordTextField = page.locator('input[type="password"]#password, input[type="password"]');
    this.emailInputFallback = page.locator('input#email, input#signInName, input#oktaEmail');
    this.passwordInputFallback = page.locator('input#password');

    // Other page elements
    this.forgotPasswordLink = page.locator('a#forgotPassword, a:has-text("Forgot")');
    // Sign in button - filter for visible only to avoid matching hidden buttons from other auth options
    this.signInButton = page.locator("button[type='submit']:visible, button#next:visible, button#continue:visible, button:has-text('Sign in'):visible, button:has-text('Continue'):visible");

    // Dashboard selectors used to verify successful login
    this.referralApplicationHeaderText = page.locator("h1:has-text('skyReferral')");
    this.referralDashboardText = page.locator("h2:has-text('Dashboard')");
    this.referralMenuBar = page.locator("text=skyReferral");
    this.referralUserMenu = page.locator('[data-testid="user-menu"], button[aria-label="User menu"], .user-profile');
    this.signOutButton = page.locator("a:has-text('Sign Out'), a:has-text('Sign out'), a:has-text('Logout'), button:has-text('Sign Out'), button:has-text('Sign out'), button:has-text('Logout')");

    // Error / generic locators
    this.errorMessage = page.locator('.error-message, .alert-error, [role="alert"]');
  }

  /** Navigate to the login page (path default '/') */
  async goto(path = '/') {
    logger.info(`Navigating to: ${path}`);
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle').catch(() => logger.debug('networkidle timed out'));
  }

  /** Wait for the core login page UI to appear */
  async waitForLoginPage(timeout = 10_000) {
    await Promise.race([
      this.signInWithEmailAndPasswordButton.waitFor({ state: 'visible', timeout }).catch(() => {}),
      this.signInWithGoogleButton.waitFor({ state: 'visible', timeout }).catch(() => {}),
      this.signInWithMicrosoftButton.waitFor({ state: 'visible', timeout }).catch(() => {}),
      this.signIntoYourAccountText.waitFor({ state: 'visible', timeout }).catch(() => {})
    ]);
  }

  /** Try to reveal email/password form by selecting the email sign-in option if present */
  async selectEmailSignIn() {
    logger.info('Selecting Email/Password sign-in if available');

    // If the email/password fields are already present, do nothing
    if (await this._isCredentialFieldVisible()) {
      logger.info('Credential inputs already visible');
      return;
    }

    // Only try the Email & Password button
    try {
      if (await this.signInWithEmailAndPasswordButton.count() > 0 && await this.signInWithEmailAndPasswordButton.first().isVisible()) {
        logger.info('Clicking Email & Password sign-in option');
        await this.signInWithEmailAndPasswordButton.first().click({ timeout: 5_000 });

        // Give the UI a moment to swap to credential inputs
        await Promise.race([
          this.emailTextField.waitFor({ state: 'visible', timeout: 5_000 }),
          this.emailInputFallback.first().waitFor({ state: 'visible', timeout: 5_000 })
        ]).catch(() => logger.debug('Credential inputs did not appear immediately'));

        if (await this._isCredentialFieldVisible()) {
          logger.info('Email/Password form is now visible');
          return;
        }
      }
    } catch (e) {
      logger.debug(`Email sign-in button click failed: ${e.message}`);
    }

    // If we still can't see credentials after clicking, check one more time
    if (await this._isCredentialFieldVisible()) {
      logger.info('Credential inputs are visible');
      return;
    }

    // If we still can't see credentials, log and continue; other code paths will throw if needed
    logger.warn('Unable to find or click email sign-in option; credential inputs may already be present or page structure differs');
  }

  /** Internal helper to detect whether credential inputs are visible */
  async _isCredentialFieldVisible() {
    try {
      return (await this.emailTextField.isVisible().catch(() => false)) || (await this.emailInputFallback.first().isVisible().catch(() => false));
    } catch {
      return false;
    }
  }

  /** Fill email with fallback support */
  async fillEmail(email) {
    logger.info('Filling email');
    if (await this.emailTextField.isVisible().catch(() => false)) {
      await this.emailTextField.fill(email);
      return;
    }
    if (await this.emailInputFallback.first().isVisible().catch(() => false)) {
      await this.emailInputFallback.first().fill(email);
      return;
    }
    throw new Error('No visible email input to fill');
  }

  /** Fill password with fallback support */
  async fillPassword(password) {
    logger.info('Filling password');
    if (await this.passwordTextField.isVisible().catch(() => false)) {
      await this.passwordTextField.fill(password);
      return;
    }
    if (await this.passwordInputFallback.first().isVisible().catch(() => false)) {
      await this.passwordInputFallback.first().fill(password);
      return;
    }
    throw new Error('No visible password input to fill');
  }

  /** Click sign-in button */
  async clickLogin() {
    logger.info('Clicking primary sign-in button');
    if (await this.signInButton.isVisible().catch(() => false)) {
      await this.signInButton.click();
      return;
    }
    // If there's no explicit sign-in button, try submitting the form (Enter key)
    await this.page.keyboard.press('Enter');
  }

  /** Full login flow with simple retry logic */
  async login(email, password, maxRetries = 2) {
    logger.info(`Logging in as ${email}`);

    let lastError = null;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.selectEmailSignIn();
        await this.fillEmail(email);
        await this.fillPassword(password);
        await this.clickLogin();

        // Wait for dashboard indicators or url change
        await Promise.race([
          this.referralApplicationHeaderText.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {}),
          this.referralDashboardText.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {}),
          this.referralMenuBar.waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {})
        ]);

        // Quick sanity: ensure we're not on a /login path
        const currentUrl = this.page.url();
        if (!currentUrl.includes('/login')) {
          logger.info('Login likely succeeded');
          return;
        }

        throw new Error('Login did not navigate away from /login');
      } catch (err) {
        lastError = err;
        logger.error(`Login attempt ${attempt} failed: ${err.message}`);
        if (attempt < maxRetries) await this.page.waitForTimeout(1_500);
      }
    }

    throw new Error(`Login failed after ${maxRetries} attempts: ${lastError?.message || 'unknown'}`);
  }

  /** Verify login success more explicitly */
  async verifyLoginSuccess(timeout = 10_000) {
    logger.info('Verifying login success');
    await Promise.race([
      this.referralApplicationHeaderText.waitFor({ state: 'visible', timeout }).catch(() => {}),
      this.referralDashboardText.waitFor({ state: 'visible', timeout }).catch(() => {}),
      this.referralMenuBar.waitFor({ state: 'visible', timeout }).catch(() => {})
    ]);

    const url = this.page.url();
    expect(url).not.toContain('/login');
  }

  /** Verify login page loaded */
  async verifyLoginPageElementsLoad(timeout = 10_000) {
    logger.info('Verifying login page elements');
    await this.waitForLoginPage(timeout);
    // Don't check for /login in URL because Azure B2C redirects to b2clogin.com domain
    // Just verify that sign-in options or credential fields are visible
    const hasSignInOptions = await this.signInWithEmailAndPasswordButton.isVisible().catch(() => false) ||
                             await this.signInWithMicrosoftButton.isVisible().catch(() => false) ||
                             await this.emailTextField.isVisible().catch(() => false);
    expect(hasSignInOptions).toBeTruthy();
  }

  async verifyLoginError(timeout = 10_000) {
    logger.info('Waiting for login error message');
    await this.errorMessage.waitFor({ state: 'visible', timeout });
    return (await this.errorMessage.textContent()) || '';
  }

  async isLoggedIn() {
    return await this.referralUserMenu.isVisible().catch(() => false);
  }

  async logout() {
    logger.info('Logging out from application');

    try {
      // Try to find and click the sign out button directly first
      const signOutVisible = await this.signOutButton.first().isVisible({ timeout: 2000 }).catch(() => false);

      if (signOutVisible) {
        await this.signOutButton.first().click();
        logger.info('Clicked sign out button directly');
      } else {
        // If not visible, try clicking user menu first
        const isUserMenuVisible = await this.referralUserMenu.isVisible({ timeout: 2000 }).catch(() => false);

        if (isUserMenuVisible) {
          await this.referralUserMenu.click();
          logger.info('Clicked on user menu');

          // Wait for menu to expand
          await this.page.waitForTimeout(1000);

          // Now try to click sign out
          await this.signOutButton.first().click({ timeout: 5000 });
          logger.info('Clicked sign out button from menu');
        } else {
          logger.warn('Could not find user menu or sign out button');
          return;
        }
      }

      // Wait for navigation away from current page
      await Promise.race([
        this.page.waitForURL('**/login', { timeout: 10_000 }),
        this.page.waitForURL('**b2clogin**', { timeout: 10_000 }),
        this.page.waitForTimeout(5000)
      ]).catch(() => logger.debug('Waiting for redirect'));

      // Wait for dashboard to disappear
      await this.referralApplicationHeaderText.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});

      logger.info('Logout completed');
    } catch (error) {
      logger.error(`Logout failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verify user is logged out and on login page
   */
  async verifyLogoutSuccess() {
    logger.info('Verifying logout success');

    // Wait a moment for page to stabilize after logout
    await this.page.waitForTimeout(2000);

    // Check URL contains login or b2c login
    const currentUrl = this.page.url();
    const isOnLoginPage = currentUrl.includes('/login') || currentUrl.includes('b2clogin');

    logger.info(`Current URL after logout: ${currentUrl}`);

    if (!isOnLoginPage) {
      logger.warn(`Not on login page. Current URL: ${currentUrl}`);
      // Try to wait for login page URL
      await this.page.waitForURL(/login|b2clogin/, { timeout: 5000 }).catch(() => {
        logger.warn('Did not navigate to login URL');
      });
    }

    // Verify dashboard elements are NOT visible (with timeout)
    const isDashboardVisible = await this.referralApplicationHeaderText.isVisible({ timeout: 3000 }).catch(() => false);

    if (isDashboardVisible) {
      logger.warn('Dashboard still visible after logout');
      // Give it more time to disappear
      await this.page.waitForTimeout(2000);
    }

    // Final check - dashboard should not be visible
    const isDashboardStillVisible = await this.referralApplicationHeaderText.isVisible({ timeout: 2000 }).catch(() => false);

    expect(isDashboardStillVisible).toBeFalsy();

    logger.info('Logout verification successful');
  }

  async getPageTitle() {
    return this.page.title();
  }

  async takeScreenshot(name = 'screenshot') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filepath = `artifacts/screenshots/${name}-${timestamp}.png`;
    await this.page.screenshot({ path: filepath, fullPage: true }).catch((e) => logger.warn(`Screenshot failed: ${e.message}`));
    return filepath;
  }
}
