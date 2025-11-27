# Project Structure

Complete file structure of the SkyReferral Playwright Test Automation Framework.

```
skyReferralApplication/
│
├── .github/
│   └── workflows/
│       └── playwright.yml              # GitHub Actions CI/CD workflow
│
├── data/
│   └── users.json                      # Test user credentials and data
│
├── fixtures/
│   └── authFixture.js                  # Custom Playwright fixtures for auth
│
├── helpers/
│   ├── apiHelper.js                    # API request helper utilities
│   └── customAssertions.js             # Custom assertion functions
│
├── pages/                              # Page Object Model classes
│   ├── LoginPage.js                    # Login page object
│   └── DashboardPage.js                # Dashboard page object
│
├── tests/                              # Test specification files
│   ├── login.spec.js                   # Login functionality tests
│   └── example.spec.js                 # Example tests with fixtures
│
├── utils/                              # Utility functions
│   ├── logger.js                       # Logging utility
│   ├── waitUtils.js                    # Wait and retry utilities
│   ├── constants.js                    # Application constants
│   └── testDataFactory.js              # Test data generation utilities
│
├── artifacts/                          # Test output (auto-generated)
│   ├── screenshots/                    # Failure screenshots
│   ├── videos/                         # Test execution videos
│   └── traces/                         # Playwright traces
│
├── playwright-report/                  # HTML test reports (auto-generated)
│
├── test-results/                       # Test results JSON (auto-generated)
│
├── allure-results/                     # Allure report data (optional)
│
├── allure-report/                      # Allure HTML report (optional)
│
├── node_modules/                       # Dependencies (auto-generated)
│
├── .env                                # Environment variables (DO NOT COMMIT)
├── .env.example                        # Environment variables template
├── .eslintrc.json                      # ESLint configuration
├── .gitignore                          # Git ignore rules
├── global-setup.js                     # Global setup script (optional)
├── global-teardown.js                  # Global teardown script (optional)
├── package.json                        # Project dependencies and scripts
├── playwright.config.js                # Playwright configuration
├── README.md                           # Main documentation
├── QUICK_START.md                      # Quick start guide
└── PROJECT_STRUCTURE.md                # This file
```

## Directory Descriptions

### `.github/workflows/`
Contains CI/CD workflow configurations for GitHub Actions.
- **playwright.yml**: Automated test execution pipeline

### `data/`
Test data storage in JSON or JavaScript format.
- **users.json**: User credentials for different test scenarios

### `fixtures/`
Custom Playwright test fixtures for reusable setup/teardown.
- **authFixture.js**: Authentication fixtures and helpers

### `helpers/`
Helper utilities for API calls and custom assertions.
- **apiHelper.js**: API request utilities and authentication
- **customAssertions.js**: Reusable assertion functions

### `pages/`
Page Object Model classes representing application pages.
- **LoginPage.js**: Login page interactions and elements
- **DashboardPage.js**: Dashboard page interactions

### `tests/`
Test specification files containing actual test cases.
- **login.spec.js**: Login functionality test suite
- **example.spec.js**: Example tests demonstrating fixtures

### `utils/`
General utility functions used across the framework.
- **logger.js**: Consistent logging across tests
- **waitUtils.js**: Wait, retry, and polling utilities
- **constants.js**: Centralized constant values
- **testDataFactory.js**: Test data generation functions

### `artifacts/` (auto-generated)
Output directory for test artifacts.
- **screenshots/**: Captured on test failures
- **videos/**: Recorded for failed tests
- **traces/**: Playwright traces for debugging

## File Naming Conventions

### Page Objects
- **Format**: `<PageName>Page.js`
- **Examples**: `LoginPage.js`, `DashboardPage.js`
- **Class Name**: Same as file name (e.g., `LoginPage`)

### Test Files
- **Format**: `<feature>.spec.js`
- **Examples**: `login.spec.js`, `dashboard.spec.js`
- **Location**: `tests/` directory

### Utilities
- **Format**: `<utilityName>.js`
- **Examples**: `logger.js`, `waitUtils.js`
- **Location**: `utils/` directory

### Helpers
- **Format**: `<helperName>.js`
- **Examples**: `apiHelper.js`, `customAssertions.js`
- **Location**: `helpers/` directory

## Configuration Files

| File | Purpose |
|------|---------|
| `playwright.config.js` | Main Playwright configuration |
| `.eslintrc.json` | Code linting rules |
| `.env` | Environment variables (local) |
| `.env.example` | Environment template |
| `.gitignore` | Git ignore patterns |
| `package.json` | Dependencies and scripts |

## Auto-Generated Directories

These directories are created automatically during test execution:

- `node_modules/` - Created by `npm install`
- `artifacts/` - Created during test runs
- `playwright-report/` - Created after test execution
- `test-results/` - Created during test runs
- `allure-results/` - Created if Allure is enabled
- `allure-report/` - Created by Allure generation

**Note**: These directories are in `.gitignore` and should not be committed.

## Key Files Reference

### Essential Configuration
1. [playwright.config.js](playwright.config.js) - Playwright settings
2. [package.json](package.json) - Dependencies and scripts
3. [.env.example](.env.example) - Environment variables template

### Core Pages
1. [pages/LoginPage.js](pages/LoginPage.js) - Login page object
2. [pages/DashboardPage.js](pages/DashboardPage.js) - Dashboard page object

### Core Tests
1. [tests/login.spec.js](tests/login.spec.js) - Login tests
2. [tests/example.spec.js](tests/example.spec.js) - Example tests

### Core Utilities
1. [utils/logger.js](utils/logger.js) - Logging
2. [utils/waitUtils.js](utils/waitUtils.js) - Wait utilities
3. [utils/constants.js](utils/constants.js) - Constants
4. [utils/testDataFactory.js](utils/testDataFactory.js) - Data generation

### Core Helpers
1. [helpers/apiHelper.js](helpers/apiHelper.js) - API utilities
2. [helpers/customAssertions.js](helpers/customAssertions.js) - Assertions

### Documentation
1. [README.md](README.md) - Full documentation
2. [QUICK_START.md](QUICK_START.md) - Quick start guide
3. [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - This file

## Adding New Files

### Adding a New Page Object
1. Create file in `pages/` directory
2. Name it `<PageName>Page.js`
3. Export a class with the same name
4. Follow the pattern in `LoginPage.js`

### Adding a New Test
1. Create file in `tests/` directory
2. Name it `<feature>.spec.js`
3. Import required fixtures and page objects
4. Follow the pattern in `login.spec.js`

### Adding a New Utility
1. Create file in `utils/` directory
2. Name it descriptively (e.g., `dateUtils.js`)
3. Export functions or classes
4. Document with JSDoc comments

### Adding a New Helper
1. Create file in `helpers/` directory
2. Name it descriptively (e.g., `dbHelper.js`)
3. Export functions or classes
4. Follow the pattern in `apiHelper.js`

## File Size Guidelines

- Keep test files focused (< 500 lines)
- Split large page objects into multiple classes
- Extract reusable logic to utilities
- Use fixtures for common setup/teardown

## Import Patterns

### Using ES Modules
```javascript
// Named imports
import { test, expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

// Default imports
import users from '../data/users.json' assert { type: 'json' };

// Class imports
import { LoginPage } from '../pages/LoginPage.js';
```

### Relative Paths
- From tests: `../pages/`, `../utils/`, `../data/`
- From pages: `../utils/`, `../helpers/`
- From utils: `./` (same directory)

## Best Practices

1. **Keep structure organized**: Follow the established directory structure
2. **One class per file**: Each page object in its own file
3. **Descriptive names**: Use clear, descriptive file and class names
4. **Consistent naming**: Follow the naming conventions
5. **Group related files**: Keep related tests and pages together
6. **Document your code**: Add JSDoc comments
7. **Don't commit artifacts**: All output directories are gitignored

---

For more information, see [README.md](README.md)
