# SkyReferral Application - Playwright Test Automation Framework

A comprehensive Playwright test automation framework for the SkyReferral Application, built with JavaScript and following industry best practices.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [Writing Tests](#writing-tests)
- [Page Object Model](#page-object-model)
- [Fixtures](#fixtures)
- [Utilities](#utilities)
- [Reporting](#reporting)
- [CI/CD](#cicd)
- [Best Practices](#best-practices)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Acceptance Checklist](#acceptance-checklist)

## Features

- **Page Object Model (POM)** - Maintainable and reusable page classes
- **JavaScript ES Modules** - Modern JavaScript with ES6+ features
- **Parallel Execution** - Tests run in parallel across multiple browsers
- **Multi-Browser Support** - Chromium, Firefox, and WebKit
- **Fixtures** - Reusable authentication and setup logic
- **Custom Utilities** - Logger, wait utilities, retry logic
- **API Helpers** - API authentication and request helpers
- **Comprehensive Reporting** - HTML reports with screenshots and videos
- **CI/CD Ready** - GitHub Actions workflow included
- **Linting** - ESLint configuration for code quality
- **Security** - Environment variable support for credentials

## Prerequisites

- **Node.js** >= 16.0.0
- **npm** >= 7.0.0 (comes with Node.js)
- **Git** (for version control)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd skyReferralApplication
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Install Playwright Browsers

```bash
npm run install:browsers
```

### 4. Configure Environment Variables

Copy the example environment file and update with your credentials:

```bash
cp .env.example .env
```

Edit `.env` and update the values:

```env
BASE_URL=https://dev-referrals.skypoint.ai/
TEST_USER_EMAIL=automation@skypointcloud.com
TEST_USER_PASSWORD=Bangalore@1
LOG_LEVEL=INFO
```

**IMPORTANT**: Never commit the `.env` file to version control. It's already in `.gitignore`.

## Project Structure

```
skyReferralApplication/
├── .github/
│   └── workflows/
│       └── playwright.yml          # GitHub Actions CI/CD workflow
├── data/
│   └── users.json                  # Test user credentials
├── fixtures/
│   └── authFixture.js              # Custom Playwright fixtures
├── helpers/
│   ├── apiHelper.js                # API request helpers
│   └── customAssertions.js         # Custom assertion functions
├── pages/
│   └── LoginPage.js                # Login page object model
├── tests/
│   ├── login.spec.js               # Login test suite
│   └── example.spec.js             # Example tests with fixtures
├── utils/
│   ├── logger.js                   # Logging utility
│   └── waitUtils.js                # Wait and retry utilities
├── artifacts/                      # Test artifacts (auto-generated)
├── playwright-report/              # HTML test reports (auto-generated)
├── .env.example                    # Environment variables template
├── .eslintrc.json                  # ESLint configuration
├── .gitignore                      # Git ignore rules
├── package.json                    # Project dependencies
├── playwright.config.js            # Playwright configuration
└── README.md                       # This file
```

## Configuration

### Playwright Configuration

The main configuration is in [playwright.config.js](playwright.config.js):

- **Base URL**: `https://dev-referrals.skypoint.ai/`
- **Browsers**: Chromium, Firefox, WebKit
- **Parallel Execution**: Enabled
- **Retries**: 1 locally, 2 in CI
- **Screenshots**: On failure
- **Videos**: On failure
- **Traces**: On failure
- **Timeout**: 60 seconds per test

### Environment Variables

Configure in `.env` file:

| Variable | Description | Default |
|----------|-------------|---------|
| `BASE_URL` | Application base URL | `https://dev-referrals.skypoint.ai/` |
| `TEST_USER_EMAIL` | Test user email | `automation@skypointcloud.com` |
| `TEST_USER_PASSWORD` | Test user password | `Bangalore@1` |
| `LOG_LEVEL` | Logging level | `INFO` |

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headed Mode

```bash
npm run test:headed
```

### Run Tests in UI Mode (Interactive)

```bash
npm run test:ui
```

### Run Tests in Debug Mode

```bash
npm run test:debug
```

### Run Tests for Specific Browser

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Run Specific Test File

```bash
npx playwright test tests/login.spec.js
```

### Run Single Test by Name

```bash
npx playwright test --grep "should login successfully"
```

### Run Tests in CI Mode

```bash
npm run test:ci
```

### View Test Report

```bash
npm run report
```

## Writing Tests

### Basic Test Structure

Create a new test file in the `tests/` directory:

```javascript
// tests/myFeature.spec.js
import { test, expect } from '@playwright/test';
import { MyFeaturePage } from '../pages/MyFeaturePage.js';
import { logger } from '../utils/logger.js';

test.describe('My Feature Tests', () => {
  let myFeaturePage;

  test.beforeEach(async ({ page }) => {
    myFeaturePage = new MyFeaturePage(page);
    await myFeaturePage.goto();
  });

  test('should perform feature action', async ({ page }) => {
    logger.info('Running test: should perform feature action');

    await myFeaturePage.performAction();
    await myFeaturePage.verifyResult();

    logger.info('Test completed successfully');
  });
});
```

### Using Fixtures

Use custom fixtures for authenticated tests:

```javascript
import { test, expect } from '../fixtures/authFixture.js';

test('authenticated test', async ({ authenticatedPage }) => {
  // Page is already logged in
  // Your test code here
});
```

### Using API Helper

```javascript
test('API test', async ({ apiHelper }) => {
  const response = await apiHelper.get('/api/endpoint');
  expect(response.ok()).toBeTruthy();
});
```

## Page Object Model

### Creating a New Page Object

Create a new file in the `pages/` directory:

```javascript
// pages/MyFeaturePage.js
import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

export class MyFeaturePage {
  constructor(page) {
    this.page = page;
    this.featureButton = page.locator('[data-testid="feature-button"]');
    this.resultText = page.locator('.result-text');
  }

  async goto() {
    logger.info('Navigating to feature page');
    await this.page.goto('/feature');
  }

  async performAction() {
    logger.info('Performing feature action');
    await this.featureButton.click();
  }

  async verifyResult() {
    logger.info('Verifying result');
    await expect(this.resultText).toBeVisible();
  }
}
```

### Page Object Naming Convention

- File name: `<FeatureName>Page.js` (e.g., `LoginPage.js`, `DashboardPage.js`)
- Class name: `<FeatureName>Page` (e.g., `LoginPage`, `DashboardPage`)
- Place in `pages/` directory

## Fixtures

Fixtures provide reusable setup and teardown logic.

### Available Fixtures

1. **authenticatedPage** - Pre-authenticated page context
2. **apiHelper** - API request helper
3. **authenticatedAPI** - Authenticated API context
4. **testUsers** - Test user data
5. **loginPage** - Login page instance

### Creating Custom Fixtures

Add to [fixtures/authFixture.js](fixtures/authFixture.js):

```javascript
export const test = base.extend({
  myCustomFixture: async ({ page }, use) => {
    // Setup
    const myObject = new MyObject(page);
    await myObject.setup();

    await use(myObject);

    // Teardown
    await myObject.cleanup();
  },
});
```

## Utilities

### Logger

```javascript
import { logger } from '../utils/logger.js';

logger.debug('Debug message');
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message');
logger.step('Test step description');
```

### Wait Utilities

```javascript
import { wait, waitForCondition, retry, poll } from '../utils/waitUtils.js';

// Simple wait
await wait(1000);

// Wait for condition
await waitForCondition(
  async () => await page.locator('.element').isVisible(),
  { timeout: 10000, interval: 500 }
);

// Retry with backoff
await retry(
  async () => await performAction(),
  { maxRetries: 3, delay: 1000 }
);
```

### Custom Assertions

```javascript
import {
  assertUrlContains,
  assertElementContainsText,
  assertElementsVisible
} from '../helpers/customAssertions.js';

await assertUrlContains(page, '/dashboard');
await assertElementContainsText(element, 'Expected Text');
await assertElementsVisible([element1, element2, element3]);
```

## Reporting

### HTML Report

After test execution, view the HTML report:

```bash
npm run report
```

The report includes:
- Test results with pass/fail status
- Screenshots on failure
- Videos on failure
- Test traces on failure

### Allure Report (Optional)

Uncomment Allure configuration in [playwright.config.js](playwright.config.js#L35):

```javascript
['allure-playwright', {
  outputFolder: 'allure-results',
  detail: true,
  suiteTitle: true
}]
```

Generate and view Allure report:

```bash
npm run allure:generate
npm run allure:open
```

## CI/CD

### GitHub Actions

The framework includes a GitHub Actions workflow at [.github/workflows/playwright.yml](.github/workflows/playwright.yml).

#### Features:
- Runs on push/pull request
- Tests across Chromium, Firefox, WebKit
- Uploads artifacts (screenshots, videos, reports)
- Optional Allure reporting
- Scheduled daily runs

#### Setup:

1. **Configure Secrets** in GitHub repository settings:
   - `TEST_USER_EMAIL`
   - `TEST_USER_PASSWORD`
   - `BASE_URL` (optional)

2. **Push to repository** - workflow runs automatically

#### Manual Trigger:

Go to Actions tab → Select "Playwright Tests" → Click "Run workflow"

## Best Practices

### 1. Use Page Object Model
- Keep test logic separate from page interactions
- One page class per application page
- Use descriptive method names

### 2. Use Fixtures
- Don't repeat setup/teardown code
- Use fixtures for common scenarios
- Keep tests clean and focused

### 3. Use Proper Waits
- Avoid `page.waitForTimeout()` - use smart waits
- Use `waitForLoadState()`, `waitForSelector()`
- Leverage Playwright's auto-waiting

### 4. Write Independent Tests
- Each test should be able to run independently
- Don't rely on test execution order
- Clean up test data after tests

### 5. Use Descriptive Test Names
- Use clear, descriptive test names
- Follow pattern: "should [expected behavior] when [condition]"
- Group related tests in describe blocks

### 6. Log Important Steps
- Use logger for important test steps
- Log before and after key actions
- Helps with debugging failures

### 7. Handle Flaky Tests
- Use retry logic for known flaky operations
- Investigate and fix root cause
- Add explicit waits if needed

## Security

### Credential Management

**IMPORTANT**: Never commit real credentials to version control.

#### Local Development:
- Use `.env` file (already in `.gitignore`)
- Copy from `.env.example` and fill in values
- Never share `.env` file

#### CI/CD:
- Store credentials in CI secrets (GitHub Secrets)
- Reference via environment variables
- Never log sensitive data

#### Demo Data:
- [data/users.json](data/users.json) contains sample credentials for demo purposes only
- Override with environment variables in production
- Rotate credentials regularly

### Best Practices:
1. Use environment variables for all credentials
2. Store secrets in CI/CD secret management
3. Don't log passwords or tokens
4. Use API keys with minimal required permissions
5. Rotate credentials regularly

## Troubleshooting

### Tests Fail Locally

1. **Check environment variables** in `.env`
2. **Update Playwright browsers**: `npm run install:browsers`
3. **Check application is accessible**: Visit base URL in browser
4. **Review test logs** in terminal output
5. **Check screenshots** in `artifacts/` directory

### Tests Pass Locally but Fail in CI

1. **Check CI environment variables** are set correctly
2. **Review CI logs** for specific errors
3. **Check timeout settings** - CI may be slower
4. **Verify browser versions** match

### Selector Not Found

1. **Inspect element** in browser DevTools
2. **Update selector** in page object
3. **Add explicit wait** before interaction
4. **Check if element is in iframe**

### Flaky Tests

1. **Add retry logic** using utility functions
2. **Increase timeouts** if needed
3. **Add explicit waits** for dynamic content
4. **Check for race conditions**

### Permission Issues

1. **Check file permissions** on artifacts directory
2. **Run with proper permissions** (avoid running as root)
3. **Clear artifacts directory**: `npm run clean`

## Linting

Run ESLint to check code quality:

```bash
npm run lint
```

Fix auto-fixable issues:

```bash
npm run lint:fix
```

## Adding New Tests

### Step 1: Create Page Object (if needed)

```bash
# Create new page object
touch pages/NewFeaturePage.js
```

Follow the Page Object Model pattern (see [LoginPage.js](pages/LoginPage.js) example).

### Step 2: Create Test File

```bash
# Create new test file
touch tests/newFeature.spec.js
```

Follow the test structure pattern (see [login.spec.js](tests/login.spec.js) example).

### Step 3: Write Tests

Use fixtures, page objects, and utilities as needed.

### Step 4: Run Tests

```bash
npx playwright test tests/newFeature.spec.js
```

## Acceptance Checklist

After generating the framework, verify the following:

### Installation & Setup
- [ ] Node.js version >= 16 installed
- [ ] Dependencies installed successfully (`npm install`)
- [ ] Playwright browsers installed (`npm run install:browsers`)
- [ ] `.env` file created from `.env.example`
- [ ] Environment variables configured

### Configuration
- [ ] `playwright.config.js` has correct base URL
- [ ] All browsers (chromium, firefox, webkit) configured
- [ ] Artifacts directory configured (`artifacts/`)
- [ ] Screenshot/video/trace settings correct
- [ ] Retry settings configured

### File Structure
- [ ] `pages/` directory exists with `LoginPage.js`
- [ ] `tests/` directory exists with test files
- [ ] `data/` directory exists with `users.json`
- [ ] `utils/` directory exists with utilities
- [ ] `helpers/` directory exists with helpers
- [ ] `fixtures/` directory exists with fixtures
- [ ] `.github/workflows/` directory exists with CI workflow

### Tests
- [ ] Login tests run successfully
- [ ] Tests pass in headed mode
- [ ] Tests pass in all browsers
- [ ] Parallel execution works
- [ ] Fixtures work correctly
- [ ] Page objects work correctly

### Utilities
- [ ] Logger works and outputs correctly
- [ ] Wait utilities function properly
- [ ] Retry logic works
- [ ] API helper works (if API available)
- [ ] Custom assertions work

### Reporting
- [ ] HTML report generates after test run
- [ ] Screenshots captured on failure
- [ ] Videos recorded on failure
- [ ] Traces captured on failure
- [ ] Report can be viewed with `npm run report`

### CI/CD
- [ ] GitHub Actions workflow exists
- [ ] Workflow syntax is valid
- [ ] Secrets placeholders documented
- [ ] Artifacts upload configured

### Code Quality
- [ ] ESLint configuration exists
- [ ] Linting passes (`npm run lint`)
- [ ] Code follows naming conventions
- [ ] Comments and documentation present

### Security
- [ ] `.env` file in `.gitignore`
- [ ] `.env.example` provided
- [ ] Security notes in README
- [ ] No real credentials in code

### Documentation
- [ ] README.md is comprehensive
- [ ] Installation instructions clear
- [ ] Running tests documented
- [ ] Writing tests documented
- [ ] Troubleshooting section present

## Contributing

When contributing to this framework:

1. Follow the existing code structure
2. Use the established naming conventions
3. Add tests for new features
4. Update documentation as needed
5. Run linting before committing
6. Ensure all tests pass

## Support

For issues or questions:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review [Playwright Documentation](https://playwright.dev)
3. Check existing issues in the repository
4. Create a new issue with detailed description

## License

ISC

---

**Happy Testing!** 🚀
