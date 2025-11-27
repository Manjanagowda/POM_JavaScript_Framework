# Contributing Guide

Thank you for contributing to the SkyReferral Test Automation Framework!

## Getting Started

1. **Fork the repository** (if applicable)
2. **Clone your fork** or the main repository
3. **Install dependencies**: `npm install`
4. **Install browsers**: `npm run install:browsers`
5. **Set up environment**: Copy `.env.example` to `.env`

## Development Workflow

### 1. Create a Branch (if using Git)

```bash
git checkout -b feature/my-new-feature
# or
git checkout -b bugfix/fix-something
```

### 2. Make Your Changes

Follow the coding standards and best practices outlined below.

### 3. Test Your Changes

```bash
# Run all tests
npm test

# Run specific tests
npx playwright test tests/your-test.spec.js

# Run linting
npm run lint
```

### 4. Commit Your Changes

```bash
git add .
git commit -m "Description of changes"
```

Use clear, descriptive commit messages:
- `feat: Add user profile page object`
- `fix: Correct login retry logic`
- `docs: Update README with new examples`
- `test: Add dashboard tests`

### 5. Push and Create Pull Request (if applicable)

```bash
git push origin feature/my-new-feature
```

## Coding Standards

### JavaScript Style

- Use **ES6+ syntax**
- Use **ES modules** (import/export)
- Follow **ESLint rules** (`.eslintrc.json`)
- Use **2 spaces** for indentation
- Use **single quotes** for strings
- Add **semicolons** at end of statements

### Naming Conventions

#### Files
- Page Objects: `<PageName>Page.js` (e.g., `LoginPage.js`)
- Tests: `<feature>.spec.js` (e.g., `login.spec.js`)
- Utilities: `<utilityName>.js` (e.g., `waitUtils.js`)
- Lower camelCase for utility files
- PascalCase for class/page files

#### Classes and Functions
- Classes: **PascalCase** (e.g., `LoginPage`)
- Functions: **camelCase** (e.g., `performLogin()`)
- Constants: **UPPER_SNAKE_CASE** (e.g., `MAX_RETRIES`)
- Private methods: prefix with `_` (e.g., `_validateInput()`)

#### Variables
- Use **camelCase** for variables
- Use **descriptive names** (avoid single letters except in loops)
- Use **const** by default, **let** when reassignment needed
- Avoid **var**

### Code Structure

#### Page Objects

```javascript
import { expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

export class MyPage {
  constructor(page) {
    this.page = page;
    // Define locators
    this.element = page.locator('selector');
  }

  async myMethod() {
    logger.info('Doing something');
    // Implementation
  }
}
```

#### Test Files

```javascript
import { test, expect } from '@playwright/test';
import { MyPage } from '../pages/MyPage.js';
import { logger } from '../utils/logger.js';

test.describe('Feature Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Setup
  });

  test('should do something', async ({ page }) => {
    logger.info('Test description');
    // Test implementation
  });

  test.afterEach(async ({ page }) => {
    // Cleanup
  });
});
```

### Documentation

#### JSDoc Comments

Add JSDoc comments for all public functions:

```javascript
/**
 * Performs user login
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {number} [maxRetries=3] - Maximum retry attempts
 * @returns {Promise<void>}
 */
async function login(email, password, maxRetries = 3) {
  // Implementation
}
```

#### Inline Comments

- Use comments to explain **why**, not **what**
- Add comments for complex logic
- Keep comments up to date with code changes

```javascript
// Retry login on network errors (external service can be flaky)
await retry(async () => {
  await loginPage.login(email, password);
});
```

## Testing Guidelines

### Writing Tests

1. **One assertion per test** (when possible)
2. **Use descriptive test names**: "should [expected behavior] when [condition]"
3. **Keep tests independent**: Each test should run standalone
4. **Use Page Objects**: Don't interact with selectors directly in tests
5. **Use fixtures**: For common setup/teardown
6. **Add logging**: Use logger for important steps

### Test Organization

```javascript
test.describe('Feature Category', () => {
  // Group related tests

  test.describe('Subcategory', () => {
    // Further grouping if needed
  });
});
```

### Assertions

- Use **Playwright assertions**: `expect(locator).toBeVisible()`
- Use **custom assertions** when appropriate
- Add **meaningful error messages**

```javascript
// Good
await expect(loginButton).toBeVisible({ timeout: 5000 });

// Better with custom assertion
await assertElementsVisible([emailInput, passwordInput, loginButton]);
```

## Page Object Guidelines

### Locator Strategy

1. **Prefer data-testid**: `page.locator('[data-testid="my-element"]')`
2. **Use semantic selectors**: `page.locator('button:has-text("Login")')`
3. **Avoid XPath**: Unless absolutely necessary
4. **Avoid CSS with deep nesting**: Keep selectors simple

### Methods

- **One action per method**: Keep methods focused
- **Return values when needed**: For getters
- **Use async/await**: For all async operations
- **Add logging**: Log important actions

```javascript
async clickLoginButton() {
  logger.info('Clicking login button');
  await this.loginButton.click();
}
```

### Organization

```javascript
export class MyPage {
  constructor(page) {
    // 1. Page instance
    this.page = page;

    // 2. Locators
    this.myButton = page.locator('...');
  }

  // 3. Navigation methods
  async goto() { }

  // 4. Action methods
  async performAction() { }

  // 5. Assertion methods
  async verifyResult() { }

  // 6. Helper methods (private)
  async _helperMethod() { }
}
```

## Utility Guidelines

### Creating Utilities

1. **Single responsibility**: One purpose per utility
2. **Reusable**: Should work in multiple contexts
3. **Well-documented**: Add JSDoc comments
4. **Tested**: Test utility functions

### Export Pattern

```javascript
// Named exports for multiple functions
export function utilityOne() { }
export function utilityTwo() { }

// Default export for single primary function
export default function mainUtility() { }

// Or export object with all utilities
export default {
  utilityOne,
  utilityTwo,
};
```

## Git Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks

### Examples

```
feat(login): Add password visibility toggle

Added eye icon button to toggle password field visibility.
Improves user experience by allowing users to verify their password.

Closes #123
```

```
fix(api-helper): Correct authentication token handling

Fixed issue where token was not properly included in headers.
Added retry logic for token refresh.
```

## Code Review Checklist

Before submitting changes, ensure:

- [ ] Code follows style guidelines
- [ ] Tests are passing (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] New tests added for new features
- [ ] Documentation updated (if needed)
- [ ] No sensitive data in code
- [ ] Commit messages are clear
- [ ] JSDoc comments added for new functions
- [ ] Console.log statements removed (use logger)

## Testing Your Changes

### Run Full Test Suite

```bash
npm test
```

### Run Specific Browser

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Run in Headed Mode

```bash
npm run test:headed
```

### Debug Tests

```bash
npm run test:debug
```

### Lint Code

```bash
npm run lint
npm run lint:fix  # Auto-fix issues
```

## Common Issues

### Import Errors

- Always use `.js` extension in imports
- Use relative paths correctly
- Check file exists at the path

### Selector Issues

- Verify element exists in the page
- Check if element is in iframe
- Add explicit waits if needed

### Flaky Tests

- Add retry logic
- Increase timeouts
- Wait for elements properly
- Check for race conditions

## Need Help?

- Check [README.md](README.md) for full documentation
- Review existing code for examples
- Check [Playwright documentation](https://playwright.dev)
- Ask questions in issues or discussions

## Recognition

Contributors will be recognized in:
- README.md (Contributors section)
- Release notes
- Project documentation

Thank you for contributing! 🎉
