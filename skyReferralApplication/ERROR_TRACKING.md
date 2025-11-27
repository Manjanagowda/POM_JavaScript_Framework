# Error Tracking and Failure Handling

## Overview
Enhanced error handling has been added to the E2E test to provide detailed failure location tracking and context.

## Features Added

### 1. Step-by-Step Tracking
Every major operation updates a `currentStep` variable that tracks exactly where in the test execution we are:

```javascript
currentStep = 'STEP 1.2: Logging into Outlook';
// ... operation ...
currentStep = 'STEP 1.3: Composing and sending email';
```

### 2. Enhanced Error Messages
All errors now include the exact step where failure occurred:

```javascript
throw new Error(`[${currentStep}] ${error.message}`);
```

### 3. Detailed Error Logging
Each catch block now logs:
- Current step
- Error message
- Full stack trace
- Screenshot

Example:
```javascript
catch (error) {
  logger.error(`Failed at: ${currentStep}`);
  logger.error(`Error: ${error.message}`);
  logger.error(`Stack: ${error.stack}`);
  await page.screenshot({ path: 'artifacts/error.png', fullPage: true });
  throw new Error(`[${currentStep}] ${error.message}`);
}
```

### 4. Test Failure Hook
Added `test.afterEach` hook that captures:
- Exact step where failure occurred
- Test name and status
- Test duration
- Error message and full stack trace
- Final state screenshot

## Test Steps with Tracking

### STEP 0: PDF Extraction
- `STEP 0: Extracting Patient Data from PDF`

### STEP 1: Outlook Email
- `STEP 1.1: Navigating to Outlook`
- `STEP 1.2: Logging into Outlook`
- `STEP 1.3: Composing and sending email`
- `STEP 1.4: Logging out from Outlook`

### STEP 2: Referral Application Login
- `STEP 2.1: Navigating to referral application`
- `STEP 2.2: Logging in with credentials`
- `STEP 2.3: Verifying login success`
- `STEP 2.4: Waiting for dashboard to load`

### STEP 3: Patient Waiting
- `STEP 3: Waiting for Patient to Appear in Dashboard`

### STEP 4: View Patient
- `STEP 4: Viewing Patient Details`

### STEP 5: Verification
- `STEP 5.1: Extracting patient details from application`
- `STEP 5.2: Verifying patient name matches`
- `STEP 5.3: Comparing PDF data with application data`
- `STEP 5.4: Taking verification screenshot`
- `STEP 5.5: Closing patient details`

## Failure Output Example

When a test fails, you'll see:

```
================================================================================
TEST FAILED AT: STEP 1.2: Logging into Outlook
Test: should send referral email via Outlook and verify in referral application
Status: failed
Duration: 45000ms
Error Message: Password input field did not appear. Check if email is valid.
Error Stack:
Error: [STEP 1.2: Logging into Outlook] Password input field did not appear
    at OutlookPage.login (pages/OutlookPage.js:89:15)
    at Test.<anonymous> (tests/endToEnd.spec.js:92:23)
Final failure screenshot saved: artifacts/final-failure-1234567890.png
================================================================================
```

## Artifacts Generated on Failure

1. **Step-specific screenshots**: `artifacts/outlook-error.png`, `artifacts/login-error.png`, etc.
2. **Final state screenshot**: `artifacts/final-failure-{timestamp}.png`
3. **Detailed logs**: Console output with step-by-step progression

## Benefits

1. **Instant Failure Identification**: Know exactly which sub-step failed
2. **Full Context**: Error message, stack trace, and visual screenshot
3. **Debugging Speed**: No need to guess where the test broke
4. **Reproducibility**: Clear step names make it easy to reproduce failures locally
5. **CI/CD Integration**: Structured error output for automated test reports

## Usage

Run tests normally:
```bash
npx playwright test tests/endToEnd.spec.js --headed
```

On failure, check:
1. Console output for "TEST FAILED AT:" message
2. Artifacts folder for screenshots
3. Error stack trace for code location

## Future Enhancements

Potential additions:
- Video recording of failure steps
- Network request/response logging
- DOM state capture
- Performance metrics at each step
- Automatic retry with step isolation
