import { logger } from '../utils/logger.js';

/**
 * Outlook Web Page Object Model
 * Handles Outlook web application interactions
 */
export class OutlookPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Login elements
    this.emailInput = page.locator('input[type="email"]');
    this.passwordInput = page.locator('input[type="password"]');
    this.nextButton = page.locator('input[type="submit"][value="Next"]');
    this.signInButton = page.locator('input[type="submit"][value="Sign in"]');
    this.staySignedInButton = page.locator('input[type="submit"][value="Yes"]');
    this.noButton = page.locator('input[type="submit"][value="No"]');

    // Email composition elements
    this.newEmailButton = page.locator('button:has-text("New mail")').first();
    this.newEmailButtonAlt = page.locator('[aria-label*="New mail"]');
    this.newMessageButton = page.locator('[aria-label*="New message"]');
    this.composeButton = page.locator('button:has-text("Compose")');

    this.toField = page.locator('div[aria-label="To"] input, input[aria-label="To"], div[role="combobox"][aria-label="To"], div.ms-BasePicker-input input').first();
    this.ccField = page.locator('div[aria-label="Cc"] input, input[aria-label="Cc"]');
    this.subjectField = page.locator('input[aria-label="Add a subject"], input[placeholder*="subject" i], input[aria-label*="Subject" i]');
    this.bodyField = page.locator('div[aria-label*="Message body"], div[role="textbox"], div[contenteditable="true"]').first();

    this.attachButton = page.locator('button[aria-label*="Attach"], button[title*="Attach"]');
    this.attachFileButton = page.locator('button:has-text("Browse this computer"), span:has-text("Browse this computer")');
    this.sendButton = page.locator('//button[text()="Send"]');

    // Other elements
    this.loadingSpinner = page.locator('.spinner, [role="progressbar"]');
  }

  /**
   * Navigate to Outlook web
   */
  async goto() {
    logger.info('Navigating to Outlook web');
    await this.page.goto('https://outlook.office.com/mail/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Login to Outlook
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    logger.info(`Logging into Outlook with email: ${email}`);

    try {
      // Wait for email input to be visible
      await this.emailInput.waitFor({ state: 'visible', timeout: 10000 });
      await this.emailInput.clear();
      await this.emailInput.fill(email);
      logger.info('Filled email address');

      // Take screenshot before clicking Next
      await this.page.screenshot({ path: 'artifacts/outlook-before-next.png' });

      // Click Next button
      await this.nextButton.click();
      logger.info('Clicked Next button');

      // Wait a moment for page to process
      await this.page.waitForTimeout(2000);

      // Check for error messages
      const errorText = await this.page.locator('div[role="alert"], .alert-error, #usernameError').textContent().catch(() => '');
      if (errorText && errorText.includes('incorrect')) {
        logger.error(`Email validation error: ${errorText}`);
        await this.page.screenshot({ path: 'artifacts/outlook-email-error.png' });
        throw new Error(`Invalid email: ${errorText}`);
      }

      // Wait for password input or error
      try {
        await this.passwordInput.waitFor({ state: 'visible', timeout: 10000 });
      } catch (e) {
        // Check if there's an error message
        await this.page.screenshot({ path: 'artifacts/outlook-no-password-field.png' });
        logger.error('Password field not found. Email may be invalid.');
        throw new Error('Password input field did not appear. Check if email is valid.');
      }

      await this.passwordInput.clear();
      await this.passwordInput.fill(password);
      logger.info('Filled password');

      // Take screenshot before signing in
      await this.page.screenshot({ path: 'artifacts/outlook-before-signin.png' });

      // Click Sign in button - use more flexible selector
      const signInButtons = [
        this.signInButton,
        this.page.locator('input[type="submit"]').filter({ hasText: 'Sign in' }),
        this.page.locator('button[type="submit"]').filter({ hasText: 'Sign in' }),
        this.page.locator('#idSIButton9') // Microsoft's actual button ID
      ];

      let signInClicked = false;
      for (const btn of signInButtons) {
        try {
          const isVisible = await btn.isVisible({ timeout: 2000 });
          if (isVisible) {
            await btn.click();
            signInClicked = true;
            logger.info('Clicked Sign in button');
            break;
          }
        } catch {
          continue;
        }
      }

      if (!signInClicked) {
        await this.page.screenshot({ path: 'artifacts/outlook-no-signin-button.png' });
        throw new Error('Sign in button not found');
      }

      // Wait for navigation or error
      await this.page.waitForTimeout(3000);

      // Check for authentication errors
      const authError = await this.page.locator('div[role="alert"], #passwordError').textContent().catch(() => '');
      if (authError && (authError.includes('incorrect') || authError.includes('password'))) {
        logger.error(`Authentication error: ${authError}`);
        await this.page.screenshot({ path: 'artifacts/outlook-auth-error.png' });
        throw new Error(`Authentication failed: ${authError}`);
      }

      // Handle "Stay signed in?" prompt
      try {
        const staySignedInVisible = await this.staySignedInButton.isVisible({ timeout: 5000 });
        if (staySignedInVisible) {
          await this.staySignedInButton.click();
          logger.info('Clicked Yes on "Stay signed in?" prompt');
        }
      } catch {
        logger.debug('No "Stay signed in?" prompt appeared');
      }

      // Wait for Outlook to load
      await this.page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
      await this.page.waitForTimeout(8000);

      // Verify we're logged in by checking for Outlook elements
      const outlookLoaded = await this.page.locator('button:has-text("New mail"), [aria-label*="New mail"]').isVisible({ timeout: 15000 }).catch(() => false);

      if (!outlookLoaded) {
        await this.page.screenshot({ path: 'artifacts/outlook-not-loaded.png' });
        logger.warn('Outlook may not have loaded completely');
      } else {
        logger.info('Outlook loaded successfully - New mail button is visible');
      }

      logger.info('Successfully logged into Outlook');
    } catch (error) {
      logger.error(`Outlook login failed: ${error.message}`);
      await this.page.screenshot({ path: 'artifacts/outlook-login-error.png' }).catch(() => {});
      throw error;
    }
  }

  /**
   * Compose and send email with attachment
   * @param {string} to - Recipient email
   * @param {string} subject - Email subject
   * @param {string} body - Email body
   * @param {string} attachmentPath - Path to file to attach
   */
  async composeAndSendEmail(to, subject, body, attachmentPath) {
    logger.info(`Composing email to: ${to}`);

    try {
      // Click New Email button
      await this.clickNewEmail();

      // Wait for compose window to fully load
      await this.page.waitForTimeout(3000);

      // Take screenshot of compose window
      await this.page.screenshot({ path: 'artifacts/outlook-compose-window.png' });

      // Fill recipient - use XPath locator
      logger.info('Filling recipient field...');
      try {
        // Click on the To field using XPath
        await this.page.locator('//div[@aria-label="To"]').click({ timeout: 10000 });
        await this.page.waitForTimeout(1000);

        // Type the email address directly
        await this.page.keyboard.type(to);
        await this.page.waitForTimeout(1500);
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(1000);
        logger.info(`Filled recipient: ${to}`);
      } catch (e) {
        // Fallback: try clicking anywhere in compose pane and use Tab to navigate
        logger.warn(`First approach failed: ${e.message}. Trying fallback...`);
        try {
          // Click on the compose area
          await this.page.locator('[role="main"]').click();
          await this.page.waitForTimeout(500);

          // Type the email directly (cursor should be in To field by default)
          await this.page.keyboard.type(to);
          await this.page.waitForTimeout(1500);
          await this.page.keyboard.press('Enter');
          await this.page.waitForTimeout(1000);
          logger.info(`Filled recipient using fallback: ${to}`);
        } catch (e2) {
          logger.error(`Failed to fill To field with both approaches: ${e2.message}`);
          await this.page.screenshot({ path: 'artifacts/outlook-to-field-error.png' });
          throw new Error(`Could not fill recipient field: ${e2.message}`);
        }
      }

      // Fill subject
      logger.info('Filling subject field...');
      await this.page.locator('//input[@placeholder="Add a subject"]').click({ timeout: 10000 });
      await this.page.waitForTimeout(500);
      await this.page.keyboard.type(subject);
      logger.info(`Filled subject: ${subject}`);

      // Fill body
      logger.info('Filling body field...');
      await this.page.locator('//span[text()="Type / to insert files and more"]').click({ timeout: 10000 });
      await this.page.waitForTimeout(500);
      await this.page.keyboard.type(body);
      logger.info(`Filled body: ${body}`);

      // Attach file if provided
      if (attachmentPath) {
        await this.attachFile(attachmentPath);
      }

      // Wait a moment before sending
      await this.page.waitForTimeout(2000);

      // Take screenshot before sending
      await this.page.screenshot({ path: 'artifacts/outlook-before-send.png' });

      // Click Send button
      await this.sendButton.click();
      logger.info('Clicked Send button');

      // Wait for email to be sent
      await this.page.waitForTimeout(3000);

      logger.info('Email sent successfully');
    } catch (error) {
      logger.error(`Failed to compose and send email: ${error.message}`);
      await this.page.screenshot({ path: 'artifacts/outlook-compose-error.png' }).catch(() => {});
      throw error;
    }
  }

  /**
   * Click New Email button with fallback options
   */
  async clickNewEmail() {
    logger.info('Clicking New Email button');

    // Wait for page to be fully loaded
    await this.page.waitForTimeout(3000);

    // Try multiple selectors for new email button
    const newEmailSelectors = [
      this.newEmailButton,
      this.newEmailButtonAlt,
      this.newMessageButton,
      this.composeButton,
      this.page.locator('button').filter({ hasText: 'New mail' }).first(),
      this.page.locator('button[title*="New mail"]')
    ];

    for (const selector of newEmailSelectors) {
      try {
        const isVisible = await selector.isVisible({ timeout: 3000 });
        if (isVisible) {
          await selector.click();
          logger.info('Clicked New Email button');
          await this.page.waitForTimeout(3000);
          return;
        }
      } catch {
        continue;
      }
    }

    // Take screenshot if button not found
    await this.page.screenshot({ path: 'artifacts/outlook-new-mail-not-found.png' });
    throw new Error('Could not find New Email button');
  }

  /**
   * Attach file to email
   * @param {string} filePath - Path to file
   */
  async attachFile(filePath) {
    logger.info(`Attaching file: ${filePath}`);

    try {
      // Click attach button
      const attachVisible = await this.attachButton.isVisible({ timeout: 5000 });
      if (attachVisible) {
        await this.attachButton.click();
        logger.info('Clicked Attach button');
        await this.page.waitForTimeout(1000);
      }

      // Set file input
      const fileInput = await this.page.locator('input[type="file"]').first();
      await fileInput.setInputFiles(filePath);
      logger.info('File attached successfully');

      // Wait for file to upload
      await this.page.waitForTimeout(3000);
    } catch (error) {
      logger.error(`Failed to attach file: ${error.message}`);
      throw error;
    }
  }

  /**
   * Logout from Outlook
   */
  async logout() {
    logger.info('Logging out from Outlook');

    try {
      // Click on profile icon
      const profileButton = this.page.locator('button[aria-label*="Account manager"], button[title*="Account"]');
      await profileButton.click();
      await this.page.waitForTimeout(1000);

      // Click Sign out
      const signOutButton = this.page.locator('button:has-text("Sign out"), a:has-text("Sign out")');
      await signOutButton.click();

      await this.page.waitForTimeout(2000);
      logger.info('Logged out from Outlook');
    } catch (error) {
      logger.warn(`Logout failed: ${error.message}`);
    }
  }
}
