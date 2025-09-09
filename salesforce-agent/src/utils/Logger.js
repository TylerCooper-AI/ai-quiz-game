const fs = require('fs-extra');
const path = require('path');

class Logger {
    constructor() {
        this.logsDir = path.join(process.cwd(), 'logs');
        this.initialize();
    }

    async initialize() {
        await fs.ensureDir(this.logsDir);
    }

    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
    }

    async writeToFile(level, message, meta = {}) {
        try {
            const logFile = path.join(this.logsDir, `${new Date().toISOString().split('T')[0]}.log`);
            const logEntry = this.formatMessage(level, message, meta) + '\n';
            await fs.appendFile(logFile, logEntry);
        } catch (error) {
            console.error('Failed to write to log file:', error);
        }
    }

    info(message, meta = {}) {
        const formatted = this.formatMessage('info', message, meta);
        console.log(formatted);
        this.writeToFile('info', message, meta);
    }

    warn(message, meta = {}) {
        const formatted = this.formatMessage('warn', message, meta);
        console.warn(formatted);
        this.writeToFile('warn', message, meta);
    }

    error(message, meta = {}) {
        const formatted = this.formatMessage('error', message, meta);
        console.error(formatted);
        this.writeToFile('error', message, meta);
    }

    debug(message, meta = {}) {
        if (process.env.NODE_ENV === 'development') {
            const formatted = this.formatMessage('debug', message, meta);
            console.debug(formatted);
            this.writeToFile('debug', message, meta);
        }
    }

    success(message, meta = {}) {
        const formatted = this.formatMessage('success', message, meta);
        console.log(`✅ ${formatted}`);
        this.writeToFile('success', message, meta);
    }
}

module.exports = { Logger };




