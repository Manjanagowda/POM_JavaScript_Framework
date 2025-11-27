import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';
import { TIMEOUTS } from '../utils/constants.js';

/**
 * Dashboard Page Object Model
 * Represents the dashboard page and its interactions
 */
export class DashboardPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // skyReferral specific header elements
    this.referralApplicationHeaderText = page.locator("h1:has-text('skyReferral')");
    this.referralApplicationDescription = page.locator("text=Monitor and manage all your patient referrals with real-time insights");
    this.referralDashboardText = page.locator("h2:has-text('Dashboard')");
    this.referralDashboardSubtitle = page.locator("text=Overview of your referral requests and activities");
    this.referralMenuBar = page.locator("text=skyReferral");
    this.referralUserMenu = page.locator('[data-testid="user-menu"], button[aria-label="User menu"], .user-profile');
    this.signOutButton = page.locator("a:has-text('Sign Out'), a:has-text('Sign out'), a:has-text('Logout'), button:has-text('Sign Out'), button:has-text('Sign out'), button:has-text('Logout')");
    this.loggedInUserText = page.locator("text=YOU ARE LOGGED IN AS");

    // Sidebar navigation - target elements within navigation area
    this.sidebarSkyAuth = page.getByRole('navigation').getByText('skyAuth');
    this.sidebarSkyReferral = page.getByRole('navigation').getByText('skyReferral');

    // Stats Cards - Using simpler approach
    this.totalReferralsCard = page.locator("text=Total Referrals");
    this.pendingCard = page.locator("text=Pending").first();
    this.completedCard = page.locator("text=Completed").first();
    this.urgentCard = page.locator("text=Urgent").first();

    // Referral Requests Section
    this.referralRequestsHeading = page.getByRole('heading', { name: 'Referral Requests' });
    this.referralRequestsSubtitle = page.locator("p:has-text('Manage and track all referral requests')");

    // Table elements
    this.referralRequestsTable = page.locator('table');
    this.tableHeaderPatient = page.locator("th:has-text('PATIENT')");
    this.tableHeaderChiefComplaint = page.locator("th:has-text('CHIEF COMPLAINT')");
    this.tableHeaderReferredBy = page.locator("th:has-text('REFERRED BY')");
    this.tableHeaderUrgency = page.locator("th:has-text('URGENCY')");
    this.tableHeaderDueBy = page.locator("th:has-text('DUE BY')");
    this.tableHeaderStatus = page.locator("th:has-text('STATUS')");
    this.tableHeaderLastUpdate = page.locator("th:has-text('LAST UPDATE')");

    // Table data rows
    this.tableRows = page.locator('tbody tr');
    this.patientNames = page.locator('tbody tr td:nth-child(1)');
    this.chiefComplaints = page.locator('tbody tr td:nth-child(2)');
    this.referredByDoctors = page.locator('tbody tr td:nth-child(3)');
    this.urgencyBadges = page.locator('tbody tr td:nth-child(4)');
    this.dueDates = page.locator('tbody tr td:nth-child(5)');
    this.statusBadges = page.locator('tbody tr td:nth-child(6)');
    this.lastUpdateDates = page.locator('tbody tr td:nth-child(7)');

    // Status badges (specific)
    this.routineBadges = page.locator("text=Routine");
    this.urgentBadges = page.locator("text=Urgent");
    this.notAvailableBadges = page.locator("text=Not Available");
    this.acceptedBadges = page.locator("text=Accepted");
    this.missingInformationBadges = page.locator("text=Missing Information");
    this.rejectedBadges = page.locator("text=Rejected");

    // Patient rows (specific examples from screenshot)
    this.patientJohnDoe = page.locator("text=John Doe");
    this.patientSarahJohnson = page.locator("text=Sarah Johnson");
    this.patientEvanMitchell = page.locator("text=Evan Mitchell");

    // Generic header elements (for backward compatibility)
    this.pageTitle = page.locator('h1, h2, [data-testid="dashboard-title"]');
    this.userMenu = page.locator('[data-testid="user-menu"], .user-menu, .avatar, button[aria-label="User menu"], .user-profile');
    this.logoutButton = page.locator("a:has-text('Sign Out'), a:has-text('Sign out'), a:has-text('Logout'), button:has-text('Sign Out'), button:has-text('Sign out'), button:has-text('Logout')");

    // Navigation elements
    this.dashboardLink = page.locator('a:has-text("Dashboard"), [href*="dashboard"]');
    this.profileLink = page.locator('a:has-text("Profile"), [href*="profile"]');
    this.settingsLink = page.locator('a:has-text("Settings"), [href*="settings"]');

    // Action buttons
    this.createButton = page.locator('button:has-text("Create"), button:has-text("New")');
    this.searchInput = page.locator('input[type="search"], input[placeholder*="Search"]');
    this.filterButton = page.locator('button:has-text("Filter")');

    // Loading indicator
    this.loadingSpinner = page.locator('.spinner, .loading, [data-testid="loading"]');
    this.noDataMessage = page.locator('.no-data, .empty-state, :has-text("No data")');
  }

  /**
   * Navigate to the dashboard page
   * @param {string} [path='/dashboard'] - Optional path
   */
  async goto(path = '/dashboard') {
    logger.info(`Navigating to dashboard: ${path}`);
    await this.page.goto(path);
    await this.waitForPageLoad();
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');

    // Wait for loading spinner to disappear
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: TIMEOUTS.MEDIUM });
    } catch {
      logger.debug('No loading spinner found or already hidden');
    }

    await this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.MEDIUM }).catch(() => {
      logger.warn('Network idle timeout - continuing anyway');
    });
  }

  /**
   * Verify dashboard is displayed
   */
  async verifyDashboardDisplayed() {
    logger.info('Verifying dashboard is displayed');

    // Check for page title or main dashboard elements
    await expect(this.pageTitle).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    const currentUrl = this.page.url();
    expect(currentUrl).toMatch(/dashboard|home|main|referral/);

    logger.info('Dashboard verification successful');
  }

  /**
   * Verify skyReferral dashboard elements are displayed
   */
  async verifySkyReferralDashboard() {
    logger.info('Verifying skyReferral dashboard elements');

    await expect(this.referralApplicationHeaderText).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.referralDashboardText).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.referralApplicationDescription).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.referralDashboardSubtitle).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    logger.info('skyReferral dashboard elements verified');
  }

  /**
   * Verify all stats cards are displayed
   */
  async verifyStatsCards() {
    logger.info('Verifying stats cards');

    await expect(this.totalReferralsCard).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.pendingCard).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.completedCard).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.urgentCard).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    logger.info('All stats cards are visible');
  }

  /**
   * Get stat card values
   * @returns {Promise<{totalReferrals: number, pending: number, completed: number, urgent: number}>}
   */
  async getStatsCardValues() {
    logger.info('Getting stats card values');

    // Get the text content from the page and extract numbers
    const pageContent = await this.page.textContent('body');

    // Use more flexible extraction - find numbers near the labels
    const totalReferralsMatch = pageContent.match(/Total Referrals[^\d]*(\d+)/);
    const pendingMatch = pageContent.match(/Pending[^\d]*(\d+)/);
    const completedMatch = pageContent.match(/Completed[^\d]*(\d+)/);
    const urgentMatch = pageContent.match(/Urgent[^\d]*(\d+)/);

    const stats = {
      totalReferrals: totalReferralsMatch ? parseInt(totalReferralsMatch[1], 10) : 0,
      pending: pendingMatch ? parseInt(pendingMatch[1], 10) : 0,
      completed: completedMatch ? parseInt(completedMatch[1], 10) : 0,
      urgent: urgentMatch ? parseInt(urgentMatch[1], 10) : 0
    };

    logger.info(`Stats: Total=${stats.totalReferrals}, Pending=${stats.pending}, Completed=${stats.completed}, Urgent=${stats.urgent}`);
    return stats;
  }

  /**
   * Verify referral requests section is displayed
   */
  async verifyReferralRequestsSection() {
    logger.info('Verifying Referral Requests section');

    await expect(this.referralRequestsHeading).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.referralRequestsSubtitle).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.referralRequestsTable).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    logger.info('Referral Requests section verified');
  }

  /**
   * Verify all table headers are displayed
   */
  async verifyTableHeaders() {
    logger.info('Verifying table headers');

    await expect(this.tableHeaderPatient).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderChiefComplaint).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderReferredBy).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderUrgency).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderDueBy).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderStatus).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.tableHeaderLastUpdate).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    logger.info('All table headers verified');
  }

  /**
   * Get referral row count
   * @returns {Promise<number>}
   */
  async getReferralRowCount() {
    logger.info('Getting referral row count');

    try {
      await this.tableRows.first().waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT });
      const count = await this.tableRows.count();
      logger.info(`Found ${count} referral rows`);
      return count;
    } catch {
      logger.info('No referral rows found');
      return 0;
    }
  }

  /**
   * Get specific referral row by patient name
   * @param {string} patientName
   * @returns {import('@playwright/test').Locator}
   */
  getRowByPatientName(patientName) {
    logger.info(`Getting row for patient: ${patientName}`);
    return this.page.locator(`tbody tr:has-text("${patientName}")`);
  }

  /**
   * Get urgency badge count by type
   * @param {string} urgencyType - "Routine", "Urgent", or "Not Available"
   * @returns {Promise<number>}
   */
  async getUrgencyBadgeCount(urgencyType) {
    logger.info(`Counting ${urgencyType} urgency badges`);

    let locator;
    switch (urgencyType) {
      case 'Routine':
        locator = this.routineBadges;
        break;
      case 'Urgent':
        locator = this.urgentBadges;
        break;
      case 'Not Available':
        locator = this.notAvailableBadges;
        break;
      default:
        throw new Error(`Unknown urgency type: ${urgencyType}`);
    }

    const count = await locator.count();
    logger.info(`Found ${count} ${urgencyType} badges`);
    return count;
  }

  /**
   * Get status badge count by type
   * @param {string} statusType - "Accepted", "Missing Information", "Rejected"
   * @returns {Promise<number>}
   */
  async getStatusBadgeCount(statusType) {
    logger.info(`Counting ${statusType} status badges`);

    let locator;
    switch (statusType) {
      case 'Accepted':
        locator = this.acceptedBadges;
        break;
      case 'Missing Information':
        locator = this.missingInformationBadges;
        break;
      case 'Rejected':
        locator = this.rejectedBadges;
        break;
      default:
        throw new Error(`Unknown status type: ${statusType}`);
    }

    const count = await locator.count();
    logger.info(`Found ${count} ${statusType} badges`);
    return count;
  }

  /**
   * Click on a specific patient row
   * @param {string} patientName
   */
  async clickPatientRow(patientName) {
    logger.info(`Clicking on patient row: ${patientName}`);
    const row = this.getRowByPatientName(patientName);
    await row.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    await row.click();
  }

  /**
   * Verify patient exists in table
   * @param {string} patientName
   * @returns {Promise<boolean>}
   */
  async isPatientInTable(patientName) {
    logger.info(`Checking if patient exists: ${patientName}`);
    const row = this.getRowByPatientName(patientName);
    const isVisible = await row.isVisible().catch(() => false);
    logger.info(`Patient ${patientName} ${isVisible ? 'found' : 'not found'}`);
    return isVisible;
  }

  /**
   * Verify sidebar navigation is visible
   */
  async verifySidebarNavigation() {
    logger.info('Verifying sidebar navigation');

    await expect(this.sidebarSkyAuth).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await expect(this.sidebarSkyReferral).toBeVisible({ timeout: TIMEOUTS.MEDIUM });

    logger.info('Sidebar navigation verified');
  }

  /**
   * Verify user is logged in
   */
  async verifyUserLoggedIn() {
    logger.info('Verifying user is logged in');
    await expect(this.loggedInUserText).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    logger.info('User logged in text verified');
  }

  /**
   * Get dashboard title text
   * @returns {Promise<string>}
   */
  async getDashboardTitle() {
    logger.info('Getting dashboard title');
    await this.pageTitle.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    return await this.pageTitle.textContent();
  }

  /**
   * Click on user menu
   */
  async clickUserMenu() {
    logger.info('Clicking user menu');
    await this.userMenu.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    await this.userMenu.click();
  }

  /**
   * Logout from dashboard
   */
  async logout() {
    logger.info('Logging out from dashboard');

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
   * Navigate to profile page
   */
  async goToProfile() {
    logger.info('Navigating to profile page');
    await this.profileLink.click();
    await this.page.waitForURL('**/profile', { timeout: TIMEOUTS.MEDIUM });
  }

  /**
   * Navigate to settings page
   */
  async goToSettings() {
    logger.info('Navigating to settings page');
    await this.settingsLink.click();
    await this.page.waitForURL('**/settings', { timeout: TIMEOUTS.MEDIUM });
  }

  /**
   * Search for content
   * @param {string} searchTerm
   */
  async search(searchTerm) {
    logger.info(`Searching for: ${searchTerm}`);
    await this.searchInput.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    await this.searchInput.fill(searchTerm);
    await this.searchInput.press('Enter');

    // Wait for search results to load
    await this.waitForPageLoad();
  }

  /**
   * Click create/new button
   */
  async clickCreate() {
    logger.info('Clicking create button');
    await this.createButton.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    await this.createButton.click();
  }

  /**
   * Get row count from data table
   * @returns {Promise<number>}
   */
  async getRowCount() {
    logger.info('Getting table row count');

    try {
      await this.tableRows.first().waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT });
      const count = await this.tableRows.count();
      logger.info(`Found ${count} rows`);
      return count;
    } catch {
      logger.info('No rows found in table');
      return 0;
    }
  }

  /**
   * Check if table has data
   * @returns {Promise<boolean>}
   */
  async hasData() {
    logger.info('Checking if table has data');

    const rowCount = await this.getRowCount();
    return rowCount > 0;
  }

  /**
   * Verify no data message is displayed
   */
  async verifyNoData() {
    logger.info('Verifying no data message is displayed');
    await expect(this.noDataMessage).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
  }

  /**
   * Wait for specific widget to load
   * @param {string} widgetName - Name of the widget
   */
  async waitForWidget(widgetName) {
    logger.info(`Waiting for ${widgetName} widget to load`);

    const widgetLocator = this.page.locator(`[data-testid="${widgetName}"], .${widgetName}`);
    await widgetLocator.waitFor({ state: 'visible', timeout: TIMEOUTS.LONG });

    logger.info(`${widgetName} widget loaded`);
  }

  /**
   * Get notification count
   * @returns {Promise<number>}
   */
  async getNotificationCount() {
    logger.info('Getting notification count');

    const notificationBadge = this.page.locator('[data-testid="notification-badge"], .notification-badge');

    try {
      await notificationBadge.waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT });
      const countText = await notificationBadge.textContent();
      const count = parseInt(countText || '0', 10);
      logger.info(`Found ${count} notifications`);
      return count;
    } catch {
      logger.info('No notification badge found');
      return 0;
    }
  }

  /**
   * Verify user is on dashboard
   * @returns {Promise<boolean>}
   */
  async isOnDashboard() {
    const currentUrl = this.page.url();
    return currentUrl.includes('/dashboard') || currentUrl.includes('/home');
  }

  /**
   * Take dashboard screenshot
   * @param {string} name - Screenshot name
   */
  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const path = `artifacts/screenshots/dashboard-${name}-${timestamp}.png`;
    await this.page.screenshot({ path, fullPage: true });
    logger.info(`Screenshot saved: ${path}`);
  }

  /**
   * Refresh dashboard
   */
  async refresh() {
    logger.info('Refreshing dashboard');
    await this.page.reload();
    await this.waitForPageLoad();
    logger.info('Dashboard refreshed');
  }

  /**
   * Wait for patient to appear in table by name
   * @param {string} patientName - Patient name to wait for
   * @param {number} maxWaitTimeMs - Maximum time to wait in milliseconds (default 30 minutes)
   * @param {number} pollIntervalMs - Interval between checks in milliseconds (default 3 minutes)
   * @returns {Promise<boolean>} - Returns true if patient found, false otherwise
   */
  async waitForPatientToAppear(patientName, maxWaitTimeMs = 30 * 60 * 1000, pollIntervalMs = 3 * 60 * 1000) {
    logger.info(`Waiting for patient "${patientName}" to appear (max ${maxWaitTimeMs / 60000} minutes, checking every ${pollIntervalMs / 60000} minutes)`);

    const startTime = Date.now();
    let attempts = 0;

    while (Date.now() - startTime < maxWaitTimeMs) {
      attempts++;
      logger.info(`Attempt ${attempts}: Checking for patient "${patientName}"`);

      // Check if patient exists
      const patientExists = await this.isPatientInTable(patientName);

      if (patientExists) {
        logger.info(`Patient "${patientName}" found after ${attempts} attempts`);
        return true;
      }

      // Calculate remaining time
      const elapsedTime = Date.now() - startTime;
      const remainingTime = maxWaitTimeMs - elapsedTime;

      if (remainingTime <= 0) {
        logger.warn(`Timeout: Patient "${patientName}" not found after ${maxWaitTimeMs / 60000} minutes`);
        return false;
      }

      // Wait before next attempt (or remaining time if less than poll interval)
      const waitTime = Math.min(pollIntervalMs, remainingTime);
      logger.info(`Patient not found. Refreshing page and waiting ${waitTime / 60000} minutes before next check...`);

      await this.refresh();
      await this.page.waitForTimeout(waitTime);
    }

    logger.warn(`Patient "${patientName}" not found after ${maxWaitTimeMs / 60000} minutes`);
    return false;
  }

  /**
   * Click on patient row by name to view details
   * @param {string} patientName - Patient name to click
   */
  async clickPatientByName(patientName) {
    logger.info(`Clicking on patient: ${patientName}`);

    const patientRow = this.getRowByPatientName(patientName);
    await patientRow.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
    await patientRow.click();

    // Wait for details page/modal to load
    await this.page.waitForTimeout(2000);

    logger.info(`Clicked on patient: ${patientName}`);
  }

  /**
   * Get patient details from the expanded referral information section
   * @param {string} patientName - Patient name to get details for
   * @returns {Promise<Object>} - Patient details object
   */
  async getPatientDetails(patientName) {
    logger.info(`Getting patient details for: ${patientName}`);

    // Wait for details to load
    await this.page.waitForTimeout(2000);

    // Take screenshot for debugging
    await this.page.screenshot({ path: 'artifacts/patient-details-extraction.png' });

    try {
      // Get the selected patient row
      const patientRow = this.getRowByPatientName(patientName);

      // Extract details from the table row columns
      // Column order: PATIENT, CHIEF COMPLAINT, REFERRED BY, URGENCY, DUE BY, STATUS
      const cells = patientRow.locator('td');
      const cellCount = await cells.count();
      logger.info(`Found ${cellCount} cells in patient row`);

      // Extract patient name from first column
      const patientCell = cells.nth(0);
      const patientText = await patientCell.textContent();
      const name = patientText?.split('\n')[0]?.trim() || '';

      // Extract DOB (optional, from first column)
      const dob = patientText?.includes('DOB:')
        ? patientText.split('DOB:')[1]?.trim()
        : '';

      // Extract chief complaint from second column
      const chiefComplaintCell = cells.nth(1);
      const chiefComplaint = (await chiefComplaintCell.textContent())?.split('\n')[0]?.trim() || '';

      // Extract referred by from third column
      const referredByCell = cells.nth(2);
      const referredByText = await referredByCell.textContent();
      const referredBy = referredByText?.split('\n')[0]?.trim() || '';

      // Extract urgency from fourth column (badge text)
      const urgencyCell = cells.nth(3);
      const urgency = (await urgencyCell.textContent())?.trim() || '';

      // Extract due date from fifth column
      const dueDateCell = cells.nth(4);
      const dueDate = (await dueDateCell.textContent())?.trim() || '';

      // Extract status from sixth column (badge text)
      const statusCell = cells.nth(5);
      const status = (await statusCell.textContent())?.trim() || '';

      // Try to get additional details from expanded "Referral Information" section
      let referringProvider = '';
      let practice = '';
      try {
        const referralInfoSection = this.page.locator('text=Referral Information').locator('..').locator('..');
        const providerText = await referralInfoSection.locator('text=Referring Provider').locator('..').textContent({ timeout: 2000 });
        referringProvider = providerText?.split('Referring Provider')[1]?.split('Practice')[0]?.trim() || referredBy;
      } catch (e) {
        logger.debug('Could not extract referring provider from expanded section');
      }

      const details = {
        name: name,
        dob: dob,
        chiefComplaint: chiefComplaint,
        referredBy: referredBy,
        referringProvider: referringProvider || referredBy,
        urgency: urgency,
        dueDate: dueDate,
        status: status
      };

      logger.info(`Patient details extracted: ${JSON.stringify(details, null, 2)}`);
      return details;
    } catch (error) {
      logger.error(`Failed to extract patient details: ${error.message}`);
      await this.page.screenshot({ path: 'artifacts/patient-details-error.png' });
      throw error;
    }
  }

  /**
   * Get detail field value by label
   * @param {...string} labels - Possible label names
   * @returns {Promise<string>} - Field value
   */
  async getDetailField(...labels) {
    for (const label of labels) {
      try {
        // Try different selector patterns
        const selectors = [
          `text=${label} >> xpath=following-sibling::*[1]`,
          `label:has-text("${label}") >> xpath=following-sibling::*[1]`,
          `dt:has-text("${label}") >> xpath=following-sibling::dd[1]`,
          `span:has-text("${label}") >> xpath=following-sibling::*[1]`
        ];

        for (const selector of selectors) {
          try {
            const element = this.page.locator(selector).first();
            const isVisible = await element.isVisible({ timeout: 1000 });
            if (isVisible) {
              const value = await element.textContent();
              return value?.trim() || '';
            }
          } catch {
            continue;
          }
        }
      } catch {
        continue;
      }
    }

    logger.debug(`Field not found for labels: ${labels.join(', ')}`);
    return '';
  }

  /**
   * Close patient details page/modal
   */
  async closePatientDetails() {
    logger.info('Closing patient details');

    // Try common close button patterns
    const closeSelectors = [
      'button[aria-label="Close"]',
      'button:has-text("Close")',
      'button.close',
      '[data-testid="close-button"]',
      'button[title="Close"]'
    ];

    for (const selector of closeSelectors) {
      try {
        const closeButton = this.page.locator(selector).first();
        const isVisible = await closeButton.isVisible({ timeout: 1000 });
        if (isVisible) {
          await closeButton.click();
          await this.page.waitForTimeout(1000);
          logger.info('Closed patient details');
          return;
        }
      } catch {
        continue;
      }
    }

    // If no close button, try pressing Escape
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(1000);
    logger.info('Closed patient details using Escape key');
  }
}
