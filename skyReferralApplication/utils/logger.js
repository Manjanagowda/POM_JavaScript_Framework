/**
 * Logger Utility
 * Provides consistent logging across the test framework
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

class Logger {
  constructor() {
    this.currentLevel = LOG_LEVELS.INFO;
    this.enableTimestamp = true;
    this.enableColors = true;

    // Set log level from environment variable
    const envLogLevel = process.env.LOG_LEVEL?.toUpperCase();
    if (envLogLevel && LOG_LEVELS[envLogLevel] !== undefined) {
      this.currentLevel = LOG_LEVELS[envLogLevel];
    }
  }

  /**
   * Get timestamp string
   * @returns {string}
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Format log message
   * @param {string} level
   * @param {string} message
   * @returns {string}
   */
  formatMessage(level, message) {
    const timestamp = this.enableTimestamp ? `[${this.getTimestamp()}]` : '';
    return `${timestamp} [${level}] ${message}`;
  }

  /**
   * Get color code for log level
   * @param {string} level
   * @returns {string}
   */
  getColorCode(level) {
    if (!this.enableColors) return '';

    const colors = {
      DEBUG: '\x1b[36m', // Cyan
      INFO: '\x1b[32m',  // Green
      WARN: '\x1b[33m',  // Yellow
      ERROR: '\x1b[31m', // Red
    };
    return colors[level] || '';
  }

  /**
   * Reset color
   * @returns {string}
   */
  resetColor() {
    return this.enableColors ? '\x1b[0m' : '';
  }

  /**
   * Log a message
   * @param {string} level
   * @param {string} message
   * @param {any} [data]
   */
  log(level, message, data) {
    if (LOG_LEVELS[level] < this.currentLevel) return;

    const formattedMessage = this.formatMessage(level, message);
    const colorCode = this.getColorCode(level);
    const resetColor = this.resetColor();

    console.log(`${colorCode}${formattedMessage}${resetColor}`);

    if (data !== undefined) {
      console.log(data);
    }
  }

  /**
   * Log debug message
   * @param {string} message
   * @param {any} [data]
   */
  debug(message, data) {
    this.log('DEBUG', message, data);
  }

  /**
   * Log info message
   * @param {string} message
   * @param {any} [data]
   */
  info(message, data) {
    this.log('INFO', message, data);
  }

  /**
   * Log warning message
   * @param {string} message
   * @param {any} [data]
   */
  warn(message, data) {
    this.log('WARN', message, data);
  }

  /**
   * Log error message
   * @param {string} message
   * @param {any} [data]
   */
  error(message, data) {
    this.log('ERROR', message, data);
  }

  /**
   * Set log level
   * @param {string} level - DEBUG, INFO, WARN, or ERROR
   */
  setLevel(level) {
    const upperLevel = level.toUpperCase();
    if (LOG_LEVELS[upperLevel] !== undefined) {
      this.currentLevel = LOG_LEVELS[upperLevel];
    }
  }

  /**
   * Enable or disable timestamps
   * @param {boolean} enable
   */
  setTimestamp(enable) {
    this.enableTimestamp = enable;
  }

  /**
   * Enable or disable colors
   * @param {boolean} enable
   */
  setColors(enable) {
    this.enableColors = enable;
  }

  /**
   * Log test step
   * @param {string} stepDescription
   */
  step(stepDescription) {
    this.info(`STEP: ${stepDescription}`);
  }

  /**
   * Log assertion
   * @param {string} assertion
   */
  assert(assertion) {
    this.info(`ASSERT: ${assertion}`);
  }

  /**
   * Create a section separator in logs
   * @param {string} [title]
   */
  separator(title) {
    const line = '='.repeat(80);
    console.log(line);
    if (title) {
      console.log(`  ${title}`);
      console.log(line);
    }
  }
}

// Export singleton instance
export const logger = new Logger();

// Export class for testing or custom instances
export { Logger };
