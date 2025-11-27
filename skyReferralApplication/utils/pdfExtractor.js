import fs from 'fs';
import { logger } from './logger.js';
import { createRequire } from 'module';

// pdf-parse is a CommonJS module, we need to use require
const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

/**
 * Extract patient data from referral PDF file
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Promise<Object>} - Extracted patient data
 */
export async function extractPatientDataFromPDF(pdfPath) {
  logger.info(`Extracting patient data from PDF: ${pdfPath}`);

  try {
    // Read the PDF file
    const dataBuffer = fs.readFileSync(pdfPath);

    // Parse the PDF using PDFParse class (v2 API)
    const parser = new PDFParse({ data: dataBuffer });
    const parsedData = await parser.getText();
    await parser.destroy(); // Clean up resources
    const pdfText = parsedData.text;

    logger.info('PDF text extracted successfully');
    logger.debug(`PDF content:\n${pdfText}`);

    // Extract patient information using regex patterns
    const patientData = {
      name: extractField(pdfText, ['Patient Name', 'Name', 'Patient']),
      dob: extractField(pdfText, ['Date of Birth', 'DOB', 'Birth Date']),
      chiefComplaint: extractField(pdfText, ['Chief Complaint', 'Complaint', 'Reason for Referral', 'Diagnosis']),
      referredBy: extractField(pdfText, ['Referring Provider', 'Referred By', 'Referring Physician', 'Provider']),
      practice: extractField(pdfText, ['Practice', 'Clinic', 'Facility']),
      urgency: extractField(pdfText, ['Urgency', 'Priority', 'Urgency Level']),
      specialty: extractField(pdfText, ['Specialty', 'Referred To']),
      insurance: extractField(pdfText, ['Insurance', 'Payer', 'Primary Payer']),
      planType: extractField(pdfText, ['Plan Type', 'Coverage Type']),

      // Additional fields that might be in the PDF
      phone: extractField(pdfText, ['Phone', 'Contact', 'Telephone']),
      email: extractField(pdfText, ['Email', 'E-mail']),
      address: extractField(pdfText, ['Address']),
      notes: extractField(pdfText, ['Notes', 'Additional Information', 'Comments']),

      // Raw text for debugging
      rawText: pdfText
    };

    // Clean up the extracted data
    Object.keys(patientData).forEach(key => {
      if (typeof patientData[key] === 'string') {
        patientData[key] = patientData[key].trim();
      }
    });

    logger.info('Patient data extracted from PDF:');
    logger.info(JSON.stringify(patientData, null, 2));

    return patientData;
  } catch (error) {
    logger.error(`Failed to extract data from PDF: ${error.message}`);
    throw error;
  }
}

/**
 * Extract a field value from PDF text using multiple possible label patterns
 * @param {string} text - The PDF text content
 * @param {string[]} labels - Possible labels for the field
 * @returns {string} - Extracted field value or empty string
 */
function extractField(text, labels) {
  for (const label of labels) {
    // Try different patterns
    const patterns = [
      // Pattern 1: "Label: Value" on same line
      new RegExp(`${escapeRegex(label)}\\s*:\\s*([^\n]+)`, 'i'),

      // Pattern 2: "Label\nValue" on next line
      new RegExp(`${escapeRegex(label)}\\s*\n\\s*([^\n]+)`, 'i'),

      // Pattern 3: "Label Value" (no colon)
      new RegExp(`${escapeRegex(label)}\\s+([^\n]+)`, 'i'),

      // Pattern 4: Label and value in table format
      new RegExp(`${escapeRegex(label)}[\\s\\|]+([^\\n\\|]+)`, 'i')
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        let value = match[1].trim();

        // Clean up common artifacts
        value = value.replace(/\s+/g, ' '); // Normalize whitespace
        value = value.replace(/^\||\|$/g, ''); // Remove leading/trailing pipes
        value = value.replace(/^:+|:+$/g, ''); // Remove leading/trailing colons

        // Stop at common delimiters
        const stopWords = ['Patient Name', 'Date of Birth', 'DOB', 'Chief Complaint',
                          'Referring Provider', 'Practice', 'Urgency', 'Insurance', 'Phone', 'Email'];
        for (const stopWord of stopWords) {
          if (stopWord !== label) {
            const stopIndex = value.indexOf(stopWord);
            if (stopIndex > 0) {
              value = value.substring(0, stopIndex).trim();
            }
          }
        }

        if (value.length > 0 && value.length < 200) { // Sanity check on length
          return value;
        }
      }
    }
  }

  return '';
}

/**
 * Escape special regex characters
 * @param {string} str - String to escape
 * @returns {string} - Escaped string
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Compare extracted PDF data with application data
 * @param {Object} pdfData - Data extracted from PDF
 * @param {Object} appData - Data extracted from application
 * @returns {Object} - Comparison result with matches and mismatches
 */
export function comparePatientData(pdfData, appData) {
  logger.info('Comparing PDF data with application data');

  const comparison = {
    matches: [],
    mismatches: [],
    pdfOnly: [],
    appOnly: []
  };

  // Fields to compare
  const fieldsToCompare = ['name', 'dob', 'chiefComplaint', 'referredBy', 'urgency'];

  for (const field of fieldsToCompare) {
    const pdfValue = normalizeValue(pdfData[field]);
    const appValue = normalizeValue(appData[field]);

    if (pdfValue && appValue) {
      // Both values exist - check if they match
      if (pdfValue === appValue || appValue.includes(pdfValue) || pdfValue.includes(appValue)) {
        comparison.matches.push({
          field,
          pdfValue,
          appValue,
          status: 'MATCH'
        });
      } else {
        comparison.mismatches.push({
          field,
          pdfValue,
          appValue,
          status: 'MISMATCH'
        });
      }
    } else if (pdfValue && !appValue) {
      comparison.pdfOnly.push({
        field,
        pdfValue,
        status: 'PDF_ONLY'
      });
    } else if (!pdfValue && appValue) {
      comparison.appOnly.push({
        field,
        appValue,
        status: 'APP_ONLY'
      });
    }
  }

  logger.info('Comparison result:');
  logger.info(`- Matches: ${comparison.matches.length}`);
  logger.info(`- Mismatches: ${comparison.mismatches.length}`);
  logger.info(`- PDF only: ${comparison.pdfOnly.length}`);
  logger.info(`- App only: ${comparison.appOnly.length}`);

  if (comparison.matches.length > 0) {
    logger.info('Matching fields:');
    comparison.matches.forEach(m => {
      logger.info(`  ✓ ${m.field}: "${m.pdfValue}" matches "${m.appValue}"`);
    });
  }

  if (comparison.mismatches.length > 0) {
    logger.warn('Mismatching fields:');
    comparison.mismatches.forEach(m => {
      logger.warn(`  ✗ ${m.field}: PDF="${m.pdfValue}" vs App="${m.appValue}"`);
    });
  }

  return comparison;
}

/**
 * Normalize value for comparison
 * @param {string} value - Value to normalize
 * @returns {string} - Normalized value
 */
function normalizeValue(value) {
  if (!value) return '';

  return value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')           // Normalize whitespace
    .replace(/[^\w\s]/g, '')        // Remove special characters
    .replace(/\b(dr|doctor)\b/g, '') // Remove common titles
    .trim();
}
