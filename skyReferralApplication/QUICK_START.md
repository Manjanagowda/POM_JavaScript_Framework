# Quick Start Guide

Get up and running with the SkyReferral test automation framework in 5 minutes!

## Prerequisites Check

Ensure you have Node.js installed:

```bash
node --version
# Should show v16.0.0 or higher
```

## Installation (3 steps)

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Browsers

```bash
npm run install:browsers
```

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your credentials (optional - defaults are provided)
```

## Run Your First Test

### Run all tests (default: headless)

```bash
npm test
```

### Run tests in headed mode (see browser)

```bash
npm run test:headed
```

### Run tests with UI mode (interactive)

```bash
npm run test:ui
```

## View Test Results

After tests complete, view the HTML report:

```bash
npm run report
```

This will open the report in your default browser showing:
- Test results
- Screenshots (on failure)
- Videos (on failure)
- Test traces

## Project Structure Overview

```
skyReferralApplication/
├── pages/          # Page Object Models
├── tests/          # Test files (*.spec.js)
├── data/           # Test data (users, etc.)
├── utils/          # Utilities (logger, waits, etc.)
├── helpers/        # Helpers (API, assertions, etc.)
├── fixtures/       # Custom Playwright fixtures
└── artifacts/      # Test outputs (auto-generated)
```

## Writing Your First Test

### 1. Create a Page Object

Create `pages/MyPage.js`:

```javascript
import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

export class MyPage {
  constructor(page) {
    this.page = page;
    this.myButton = page.locator('[data-testid="my-button"]');
  }

  async goto() {
    await this.page.goto('/my-page');
  }

  async clickButton() {
    logger.info('Clicking button');
    await this.myButton.click();
  }
}
```

### 2. Create a Test File

Create `tests/myTest.spec.js`:

```javascript
import { test, expect } from '@playwright/test';
import { MyPage } from '../pages/MyPage.js';
import { logger } from '../utils/logger.js';

test.describe('My Tests', () => {
  test('should do something', async ({ page }) => {
    logger.info('Starting test');

    const myPage = new MyPage(page);
    await myPage.goto();
    await myPage.clickButton();

    logger.info('Test completed');
  });
});
```

### 3. Run Your Test

```bash
npx playwright test tests/myTest.spec.js
```

## Common Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm run test:headed` | Run with visible browser |
| `npm run test:ui` | Interactive UI mode |
| `npm run test:debug` | Debug mode |
| `npm run test:chromium` | Run in Chromium only |
| `npm run report` | View HTML report |
| `npm run lint` | Check code quality |

## Run Specific Tests

### By file:
```bash
npx playwright test tests/login.spec.js
```

### By test name:
```bash
npx playwright test --grep "should login"
```

### By browser:
```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

## Debugging Tests

### Debug Mode (opens inspector):
```bash
npm run test:debug
```

### UI Mode (interactive):
```bash
npm run test:ui
```

### Add debugging in test:
```javascript
await page.pause(); // Pauses test execution
```

## Tips for Success

### 1. Use the Logger
```javascript
import { logger } from '../utils/logger.js';

logger.info('Important step');
logger.error('Something failed');
```

### 2. Use Page Objects
- Keep test logic separate from page interactions
- One page class per application page
- Reusable and maintainable

### 3. Use Fixtures for Auth
```javascript
import { test } from '../fixtures/authFixture.js';

test('authenticated test', async ({ authenticatedPage }) => {
  // Already logged in!
});
```

### 4. Check Test Results
Always review:
- Console output
- HTML report
- Screenshots (on failure)
- Videos (on failure)

## Troubleshooting

### Tests won't run?
```bash
# Reinstall dependencies
npm clean-install

# Reinstall browsers
npm run install:browsers
```

### Can't see browser?
```bash
# Run in headed mode
npm run test:headed
```

### Test failing?
1. Check console output for errors
2. View screenshot in `artifacts/`
3. Run in debug mode: `npm run test:debug`
4. Check [README.md](README.md) Troubleshooting section

## Next Steps

1. Read the full [README.md](README.md)
2. Explore example tests in `tests/`
3. Review page objects in `pages/`
4. Customize `playwright.config.js`
5. Add your own tests!

## Need Help?

- Check [README.md](README.md) for detailed documentation
- Review existing test examples
- Check [Playwright docs](https://playwright.dev)

## Security Reminder

**NEVER commit credentials to Git!**

- Use `.env` file for local credentials (already in `.gitignore`)
- Use CI secrets for GitHub Actions
- The `data/users.json` file contains demo credentials - override with environment variables in production

---

Happy Testing! 🚀
