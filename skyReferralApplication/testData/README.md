# Test Data Directory

This directory contains test data files used for end-to-end testing.

## Required Files

### Referral Patient Data File

Place your patient referral file in this directory. The file should contain patient information that will be sent via email and verified in the referral application.

**File name:** `referral-patient-data.pdf` (or update the filename in the test)

**File location:** `testData/referral-patient-data.pdf`

## Patient Data Format

The file should contain patient information including:
- Patient Name
- Chief Complaint
- Referring Doctor
- Urgency Level
- Due Date
- Any other relevant patient details

## How to Use

1. Place your patient referral file in this directory
2. Update the test file (`tests/endToEnd.spec.js`) with:
   - Actual patient name from the file
   - Any expected details you want to verify
3. Run the end-to-end test:
   ```bash
   npx playwright test tests/endToEnd.spec.js --headed
   ```

## Notes

- Make sure the file path in the test matches your actual file location
- The patient name in the test must exactly match the name in the file
- You can update expected details in the test to verify additional fields
