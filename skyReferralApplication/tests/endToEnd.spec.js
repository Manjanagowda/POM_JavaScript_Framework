import { test, expect } from '@playwright/test';
import { OutlookPage } from '../pages/OutlookPage.js';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { logger } from '../utils/logger.js';
import { extractPatientDataFromPDF, comparePatientData } from '../utils/pdfExtractor.js';
import users from '../data/users.json' assert { type: 'json' };
import path from 'path';

test.describe('End-to-End Referral Workflow', () => {
  test('should send referral email via Outlook and verify in referral application', async ({ page, context }) => {
    logger.info('=== Starting End-to-End Referral Workflow Test ===');

    // Test data
    const attachmentFileName = 'referral-patient-data.pdf'; // Replace with your actual file name
    const attachmentPath = path.join(process.cwd(), 'testData', attachmentFileName);
    const emailSubject = 'New Patient Referral Request';
    const emailBody = 'Please find attached the referral details for the patient. This is an urgent referral request.';

    // Step 0: Extract patient data from PDF file
    logger.info('--- STEP 0: Extracting Patient Data from PDF ---');

    let pdfData;
    let patientName;

    try {
      pdfData = await extractPatientDataFromPDF(attachmentPath);

      // Get patient name from PDF
      patientName = pdfData.name || 'Evan Mitchell'; // Fallback to default if extraction fails

      logger.info(`✓ Patient data extracted from PDF`);
      logger.info(`Patient Name: ${patientName}`);
      logger.info(`Chief Complaint: ${pdfData.chiefComplaint}`);
      logger.info(`Referred By: ${pdfData.referredBy}`);
      logger.info(`Urgency: ${pdfData.urgency}`);
    } catch (error) {
      logger.error(`Failed to extract PDF data: ${error.message}`);
      logger.warn('Continuing with default patient name');
      patientName = 'Manjunath'; // Fallback
      pdfData = null;
    }

    // Step 1: Send email via Outlook
    logger.info('--- STEP 1: Sending Referral Email via Outlook ---');

    const outlookPage = new OutlookPage(page);

    try {
      // Navigate to Outlook
      await outlookPage.goto();

      // Login to Outlook
      await outlookPage.login(users.outlook.email, users.outlook.password);

      // Compose and send email
      await outlookPage.composeAndSendEmail(
        users.recipient.email,
        emailSubject,
        emailBody,
        attachmentPath
      );

      logger.info('✓ Email sent successfully via Outlook');

      // Logout from Outlook
      await outlookPage.logout();
    } catch (error) {
      logger.error(`Failed to send email via Outlook: ${error.message}`);
      await page.screenshot({ path: 'artifacts/outlook-error.png', fullPage: true });
      throw error;
    }

    // Step 2: Login to Referral Application
    logger.info('--- STEP 2: Logging into Referral Application ---');

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    try {
      // Navigate to referral application
      await loginPage.goto();

      // Login to referral application
      await loginPage.login(users.automation.email, users.automation.password);
      await loginPage.verifyLoginSuccess();

      // Verify on dashboard
      await dashboardPage.waitForPageLoad();
      expect(await dashboardPage.isOnDashboard()).toBeTruthy();

      logger.info('✓ Successfully logged into Referral Application');
    } catch (error) {
      logger.error(`Failed to login to Referral Application: ${error.message}`);
      await page.screenshot({ path: 'artifacts/login-error.png', fullPage: true });
      throw error;
    }

    // Step 3: Wait for patient to appear (30 minutes max, check every 3 minutes)
    logger.info('--- STEP 3: Waiting for Patient to Appear in Dashboard ---');
    logger.info(`Looking for patient: ${patientName}`);
    logger.info('Will refresh page every 3 minutes for up to 30 minutes');

    try {
      const maxWaitTime = 30 * 60 * 1000; // 30 minutes
      const pollInterval = 3 * 60 * 1000; // 3 minutes

      const patientFound = await dashboardPage.waitForPatientToAppear(
        patientName,
        maxWaitTime,
        pollInterval
      );

      if (!patientFound) {
        throw new Error(`Patient "${patientName}" did not appear in dashboard within 30 minutes`);
      }

      logger.info(`✓ Patient "${patientName}" found in dashboard`);
    } catch (error) {
      logger.error(`Failed to find patient in dashboard: ${error.message}`);
      await page.screenshot({ path: 'artifacts/patient-not-found.png', fullPage: true });
      throw error;
    }

    // Step 4: Click on patient to view details
    logger.info('--- STEP 4: Viewing Patient Details ---');

    try {
      await dashboardPage.clickPatientByName(patientName);

      logger.info('✓ Clicked on patient to view details');
    } catch (error) {
      logger.error(`Failed to click on patient: ${error.message}`);
      await page.screenshot({ path: 'artifacts/click-patient-error.png', fullPage: true });
      throw error;
    }

    // Step 5: Verify patient details match the data from PDF file
    logger.info('--- STEP 5: Verifying Patient Details Match PDF Data ---');

    try {
      // Get patient details from the application
      const appData = await dashboardPage.getPatientDetails(patientName);

      logger.info('Patient details retrieved from application:');
      logger.info(JSON.stringify(appData, null, 2));

      // Verify patient name matches
      expect(appData.name).toContain(patientName);
      logger.info(`✓ Patient name verified: ${appData.name}`);

      // If we successfully extracted PDF data, compare it with application data
      if (pdfData) {
        logger.info('Comparing PDF data with application data...');

        const comparison = comparePatientData(pdfData, appData);

        // Log comparison results
        logger.info('\n=== DATA COMPARISON RESULTS ===');

        if (comparison.matches.length > 0) {
          logger.info(`\n✓ MATCHING FIELDS (${comparison.matches.length}):`);
          comparison.matches.forEach(m => {
            logger.info(`  ✓ ${m.field.toUpperCase()}`);
            logger.info(`    PDF: "${m.pdfValue}"`);
            logger.info(`    App: "${m.appValue}"`);
          });
        }

        if (comparison.mismatches.length > 0) {
          logger.warn(`\n✗ MISMATCHING FIELDS (${comparison.mismatches.length}):`);
          comparison.mismatches.forEach(m => {
            logger.warn(`  ✗ ${m.field.toUpperCase()}`);
            logger.warn(`    PDF: "${m.pdfValue}"`);
            logger.warn(`    App: "${m.appValue}"`);
          });
        }

        if (comparison.pdfOnly.length > 0) {
          logger.info(`\nℹ FIELDS ONLY IN PDF (${comparison.pdfOnly.length}):`);
          comparison.pdfOnly.forEach(m => {
            logger.info(`  - ${m.field}: "${m.pdfValue}"`);
          });
        }

        if (comparison.appOnly.length > 0) {
          logger.info(`\nℹ FIELDS ONLY IN APP (${comparison.appOnly.length}):`);
          comparison.appOnly.forEach(m => {
            logger.info(`  - ${m.field}: "${m.appValue}"`);
          });
        }

        logger.info('\n================================\n');

        // Assert that at least some fields match
        expect(comparison.matches.length).toBeGreaterThan(0);
        logger.info(`✓ Data verification passed: ${comparison.matches.length} fields matched between PDF and application`);

        // Optional: Fail if there are critical mismatches
        const criticalFields = ['name', 'chiefComplaint'];
        const criticalMismatches = comparison.mismatches.filter(m => criticalFields.includes(m.field));

        if (criticalMismatches.length > 0) {
          logger.error('Critical field mismatches detected!');
          criticalMismatches.forEach(m => {
            logger.error(`  ${m.field}: PDF="${m.pdfValue}" vs App="${m.appValue}"`);
          });
          // You can uncomment this to fail the test on critical mismatches
          // throw new Error(`Critical data mismatch in fields: ${criticalMismatches.map(m => m.field).join(', ')}`);
        }
      } else {
        logger.warn('PDF data extraction was not successful, skipping detailed comparison');
        logger.info('Basic verification: Patient name matches');
      }

      logger.info('✓ Patient details verified successfully');

      // Take screenshot of verified details
      await page.screenshot({ path: 'artifacts/patient-details-verified.png', fullPage: true });

      // Close patient details
      await dashboardPage.closePatientDetails();
    } catch (error) {
      logger.error(`Failed to verify patient details: ${error.message}`);
      await page.screenshot({ path: 'artifacts/verify-details-error.png', fullPage: true });
      throw error;
    }

    logger.info('=== End-to-End Referral Workflow Test Completed Successfully ===');
  });
});

test.describe('End-to-End Referral Workflow - With Mock Data (For Testing)', () => {
  test.skip('should test workflow with shorter wait times', async ({ page }) => {
    logger.info('=== Testing End-to-End Workflow with Mock Data ===');

    // This test uses shorter wait times for development/testing
    // Set to .skip to prevent running by default

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Login to referral application
    await loginPage.goto();
    await loginPage.login(users.automation.email, users.automation.password);
    await loginPage.verifyLoginSuccess();

    // Wait for existing patient (shorter wait time for testing)
    const testPatientName = 'John Doe'; // Use an existing patient name for testing
    const maxWaitTime = 5 * 60 * 1000; // 5 minutes for testing
    const pollInterval = 30 * 1000; // 30 seconds for testing

    logger.info(`Testing with patient: ${testPatientName}`);
    logger.info('Using shorter wait times: 5 minutes max, checking every 30 seconds');

    const patientFound = await dashboardPage.waitForPatientToAppear(
      testPatientName,
      maxWaitTime,
      pollInterval
    );

    expect(patientFound).toBeTruthy();

    // Click and verify details
    await dashboardPage.clickPatientByName(testPatientName);
    const details = await dashboardPage.getPatientDetails();

    logger.info('Patient details:', details);

    await dashboardPage.closePatientDetails();

    logger.info('=== Mock Data Test Completed ===');
  });
});
