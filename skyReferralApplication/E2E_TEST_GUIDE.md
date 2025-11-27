# End-to-End Referral Workflow Test Guide

## Overview

This guide explains how to run the complete end-to-end test that:
1. Sends a referral email via Outlook with attachment
2. Logs into the referral application
3. Waits for the patient to appear (refreshing every 3 minutes for up to 30 minutes)
4. Clicks on the patient to view details
5. Verifies the patient details match the data from the attached file

## Prerequisites

### 1. Test Data File
Place your patient referral file in the `testData` directory:
- **File path:** `testData/referral-patient-data.pdf`
- The file should contain patient information that will be verified in the application

### 2. Configuration
The following credentials are already configured in `data/users.json`:
- **Outlook Sender:** automationuser@skypointcloud.com
- **Recipient:** demouser3@skypoint.ai
- **Referral App User:** automation@skypointcloud.com

### 3. Update Test Data
Edit `tests/endToEnd.spec.js` to update:

```javascript
// Update these values based on your test data file
const attachmentFileName = 'referral-patient-data.pdf'; // Your file name
const patientName = 'John Smith'; // Patient name from your file
const emailSubject = 'New Patient Referral Request';
const emailBody = 'Please find attached the referral details for the patient. This is an urgent referral request.';
```

## Test Workflow

### Step 1: Send Referral Email
- Opens Outlook web application
- Logs in with automationuser@skypointcloud.com
- Composes email with:
  - **To:** demouser3@skypoint.ai
  - **Subject:** "New Patient Referral Request" (contains "referral")
  - **Body:** Contains the word "referral"
  - **Attachment:** Patient data file
- Sends the email
- Logs out from Outlook

### Step 2: Login to Referral Application
- Navigates to the referral application
- Logs in with automation@skypointcloud.com
- Verifies successful login and dashboard access

### Step 3: Wait for Patient to Appear
- Refreshes the dashboard every **3 minutes**
- Continues checking for up to **30 minutes**
- Looks for the patient by name in the dashboard table
- Stops when patient is found or timeout is reached

### Step 4: View Patient Details
- Clicks on the patient row to open details
- Waits for detail page/modal to load

### Step 5: Verify Patient Details
- Extracts patient information from the detail view
- Compares with expected data from the file
- Verifies:
  - Patient name matches
  - Other fields (you can add more assertions)
- Takes screenshot of verified details
- Closes the detail view

## Running the Test

### Full End-to-End Test (30-minute wait)
```bash
# Run with headed mode to see the browser
npx playwright test tests/endToEnd.spec.js --headed

# Run in headless mode
npx playwright test tests/endToEnd.spec.js

# Run with specific timeout
npx playwright test tests/endToEnd.spec.js --timeout=3600000
```

### Quick Test with Existing Patient (For Development)
The test file includes a skipped test that uses shorter wait times for testing:
```bash
# Unskip the test and run
npx playwright test tests/endToEnd.spec.js --grep "mock data"
```

## Customization

### Adjust Wait Times
Edit the wait times in `tests/endToEnd.spec.js`:

```javascript
const maxWaitTime = 30 * 60 * 1000; // 30 minutes (adjust as needed)
const pollInterval = 3 * 60 * 1000; // 3 minutes (adjust as needed)
```

### Add More Verification Fields
Update the expected details and add assertions:

```javascript
const expectedDetails = {
  name: patientName,
  chiefComplaint: 'Chest Pain',
  urgency: 'Urgent',
  referredBy: 'Dr. Smith',
  // Add more fields as needed
};

// Add assertions
expect(patientDetails.chiefComplaint).toBe(expectedDetails.chiefComplaint);
expect(patientDetails.urgency).toBe(expectedDetails.urgency);
```

### Update Outlook Selectors
If Outlook UI changes, update selectors in `pages/OutlookPage.js`

### Update Dashboard Selectors
If referral application UI changes, update selectors in `pages/DashboardPage.js`

## Troubleshooting

### Email Not Sending
- Verify Outlook credentials in `data/users.json`
- Check if Outlook requires 2FA (may need app-specific password)
- Verify file path is correct
- Check console logs for specific error

### Patient Not Appearing
- Verify email was sent successfully
- Check email contains "referral" in subject and body
- Verify attachment contains patient data
- Check if 30 minutes is enough (adjust if needed)
- Verify patient name exactly matches

### Patient Details Not Matching
- Update selectors in `DashboardPage.getDetailField()` method
- Add console logs to see actual vs expected values
- Take screenshots to inspect detail view structure

### Login Failures
- Verify credentials in `data/users.json`
- Check Azure B2C authentication flow
- Verify network connection

## Test Artifacts

All test artifacts are saved in the `artifacts` directory:
- `outlook-error.png` - Screenshot if Outlook fails
- `login-error.png` - Screenshot if login fails
- `patient-not-found.png` - Screenshot if patient not found
- `patient-details-verified.png` - Screenshot of verified details
- Videos and traces (if configured in playwright.config.js)

## Logs

Check console output for detailed logs:
- Each step is logged with `INFO` level
- Errors are logged with `ERROR` level
- Patient search attempts are logged with attempt number
- All API calls and navigation events are logged

## Example Output

```
=== Starting End-to-End Referral Workflow Test ===
--- STEP 1: Sending Referral Email via Outlook ---
[INFO] Navigating to Outlook web
[INFO] Logging into Outlook with email: automationuser@skypointcloud.com
[INFO] Filled email address
[INFO] Clicked Next button
[INFO] Filled password
[INFO] Clicked Sign in button
[INFO] Successfully logged into Outlook
[INFO] Composing email to: demouser3@skypoint.ai
[INFO] Filled recipient: demouser3@skypoint.ai
[INFO] Filled subject: New Patient Referral Request
[INFO] Filled body: Please find attached...
[INFO] Attaching file: testData/referral-patient-data.pdf
[INFO] File attached successfully
[INFO] Clicked Send button
[INFO] Email sent successfully
✓ Email sent successfully via Outlook

--- STEP 2: Logging into Referral Application ---
[INFO] Navigating to: /
[INFO] Logging in as automation@skypointcloud.com
[INFO] Login likely succeeded
[INFO] Verifying login success
✓ Successfully logged into Referral Application

--- STEP 3: Waiting for Patient to Appear in Dashboard ---
[INFO] Looking for patient: John Smith
[INFO] Will refresh page every 3 minutes for up to 30 minutes
[INFO] Attempt 1: Checking for patient "John Smith"
[INFO] Patient not found. Refreshing page and waiting 3 minutes...
[INFO] Attempt 2: Checking for patient "John Smith"
[INFO] Patient "John Smith" found after 2 attempts
✓ Patient "John Smith" found in dashboard

--- STEP 4: Viewing Patient Details ---
[INFO] Clicking on patient: John Smith
✓ Clicked on patient to view details

--- STEP 5: Verifying Patient Details ---
[INFO] Getting patient details
[INFO] Patient details: {
  "name": "John Smith",
  "chiefComplaint": "Chest Pain",
  "referredBy": "Dr. Wilson",
  "urgency": "Urgent",
  "status": "Pending",
  "dueDate": "Feb 5, 2025",
  "lastUpdate": "Feb 1, 2025"
}
✓ Patient name verified: John Smith
✓ Patient details verified successfully

=== End-to-End Referral Workflow Test Completed Successfully ===
```

## Notes

- The test takes **minimum 30 minutes** to complete if patient takes full time to appear
- Email processing time depends on the referral system's email processing queue
- Test uses **page refresh** instead of API polling for realistic user simulation
- All sensitive data (passwords) are stored in `data/users.json` (add to .gitignore)
- Test can be run multiple times safely
- Each run sends a new referral email

## Support

For issues or questions:
1. Check console logs for detailed error messages
2. Review screenshots in artifacts directory
3. Verify all prerequisites are met
4. Check network connectivity
5. Verify credentials are correct
