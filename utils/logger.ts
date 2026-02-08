// Logging utility for the application

interface LogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Limit number of stored logs
  private enabled = process.env.NODE_ENV !== 'production'; // Disable in production by default

  log(level: 'info' | 'warn' | 'error' | 'debug', message: string, data?: any) {
    if (!this.enabled) return;

    const logEntry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      data,
    };

    // Add to console if available
    if (typeof window !== 'undefined') {
      switch (level) {
        case 'error':
          console.error(`[${logEntry.timestamp.toISOString()}] ERROR:`, message, data);
          break;
        case 'warn':
          console.warn(`[${logEntry.timestamp.toISOString()}] WARN:`, message, data);
          break;
        case 'info':
          console.info(`[${logEntry.timestamp.toISOString()}] INFO:`, message, data);
          break;
        case 'debug':
          console.debug(`[${logEntry.timestamp.toISOString()}] DEBUG:`, message, data);
          break;
      }
    }

    // Store the log entry
    this.logs.push(logEntry);

    // Maintain max log count
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
  }

  info(message: string, data?: any) {
    this.log('info', message, data);
  }

  warn(message: string, data?: any) {
    this.log('warn', message, data);
  }

  error(message: string, data?: any) {
    this.log('error', message, data);
  }

  debug(message: string, data?: any) {
    this.log('debug', message, data);
  }

  getLogs(): LogEntry[] {
    return [...this.logs]; // Return a copy to prevent external modification
  }

  clearLogs() {
    this.logs = [];
  }

  // Enable or disable logging
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }
}

// Create a singleton logger instance
export const logger = new Logger();

// Export the Logger class as well if needed elsewhere
export default Logger;