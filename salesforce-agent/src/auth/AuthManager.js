const Conf = require('conf');
const keytar = require('keytar');
const crypto = require('crypto');
const { Logger } = require('../utils/Logger');

class AuthManager {
    constructor() {
        this.logger = new Logger();
        this.config = new Conf({
            projectName: 'salesforce-agent',
            schema: {
                salesforce: {
                    type: 'object',
                    properties: {
                        username: { type: 'string' },
                        instanceUrl: { type: 'string' },
                        accessToken: { type: 'string' },
                        refreshToken: { type: 'string' },
                        isSandbox: { type: 'boolean' },
                        lastLogin: { type: 'string' }
                    }
                },
                github: {
                    type: 'object',
                    properties: {
                        username: { type: 'string' },
                        token: { type: 'string' },
                        lastLogin: { type: 'string' }
                    }
                },
                settings: {
                    type: 'object',
                    properties: {
                        defaultSandbox: { type: 'string' },
                        autoLogin: { type: 'boolean' },
                        rememberCredentials: { type: 'boolean' }
                    }
                }
            }
        });
        
        this.encryptionKey = process.env.ENCRYPTION_KEY || this.generateEncryptionKey();
    }

    generateEncryptionKey() {
        const key = crypto.randomBytes(32).toString('hex');
        this.logger.warn('Generated new encryption key. Set ENCRYPTION_KEY environment variable for persistence.');
        return key;
    }

    encrypt(text) {
        const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return encrypted;
    }

    decrypt(encryptedText) {
        const decipher = crypto.createDecipher('aes-256-cbc', this.encryptionKey);
        let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }

    async initialize() {
        this.logger.info('Initializing AuthManager...');
        
        // Check if we have stored credentials
        const sfConfig = this.config.get('salesforce');
        const githubConfig = this.config.get('github');
        
        if (sfConfig && sfConfig.username) {
            this.logger.info(`Found stored Salesforce credentials for: ${sfConfig.username}`);
        }
        
        if (githubConfig && githubConfig.username) {
            this.logger.info(`Found stored GitHub credentials for: ${githubConfig.username}`);
        }
    }

    async authenticateSalesforce({ username, password, securityToken, sandbox = false }) {
        try {
            this.logger.info(`Authenticating with Salesforce: ${username}`);
            
            // For demo purposes, we'll simulate authentication
            // In production, you'd use the Salesforce OAuth flow or JWT
            const instanceUrl = sandbox ? 
                process.env.SF_SANDBOX_URL : 
                process.env.SF_LOGIN_URL;
            
            // Simulate successful authentication
            const authResult = {
                success: true,
                username,
                instanceUrl,
                accessToken: this.generateMockToken(),
                refreshToken: this.generateMockToken(),
                isSandbox: sandbox,
                lastLogin: new Date().toISOString()
            };

            // Store credentials securely
            await this.storeSalesforceCredentials(authResult);
            
            this.logger.info('Salesforce authentication successful');
            return authResult;

        } catch (error) {
            this.logger.error('Salesforce authentication failed', error);
            throw new Error(`Authentication failed: ${error.message}`);
        }
    }

    async authenticateGitHub(token) {
        try {
            this.logger.info('Authenticating with GitHub...');
            
            // Validate GitHub token by making a test API call
            const response = await fetch('https://api.github.com/user', {
                headers: {
                    'Authorization': `token ${token}`,
                    'User-Agent': 'Salesforce-Agent'
                }
            });

            if (!response.ok) {
                throw new Error('Invalid GitHub token');
            }

            const userData = await response.json();
            
            const authResult = {
                success: true,
                username: userData.login,
                token: token,
                lastLogin: new Date().toISOString()
            };

            // Store credentials securely
            await this.storeGitHubCredentials(authResult);
            
            this.logger.info(`GitHub authentication successful: ${userData.login}`);
            return authResult;

        } catch (error) {
            this.logger.error('GitHub authentication failed', error);
            throw new Error(`GitHub authentication failed: ${error.message}`);
        }
    }

    async storeSalesforceCredentials(authResult) {
        try {
            // Store non-sensitive data in config
            this.config.set('salesforce', {
                username: authResult.username,
                instanceUrl: authResult.instanceUrl,
                isSandbox: authResult.isSandbox,
                lastLogin: authResult.lastLogin
            });

            // Store sensitive data in keychain
            await keytar.setPassword(
                'salesforce-agent-sf-token',
                authResult.username,
                this.encrypt(authResult.accessToken)
            );

            await keytar.setPassword(
                'salesforce-agent-sf-refresh',
                authResult.username,
                this.encrypt(authResult.refreshToken)
            );

            this.logger.info('Salesforce credentials stored securely');
        } catch (error) {
            this.logger.error('Failed to store Salesforce credentials', error);
            throw error;
        }
    }

    async storeGitHubCredentials(authResult) {
        try {
            // Store non-sensitive data in config
            this.config.set('github', {
                username: authResult.username,
                lastLogin: authResult.lastLogin
            });

            // Store sensitive data in keychain
            await keytar.setPassword(
                'salesforce-agent-github-token',
                authResult.username,
                this.encrypt(authResult.token)
            );

            this.logger.info('GitHub credentials stored securely');
        } catch (error) {
            this.logger.error('Failed to store GitHub credentials', error);
            throw error;
        }
    }

    async getSalesforceCredentials() {
        try {
            const sfConfig = this.config.get('salesforce');
            if (!sfConfig || !sfConfig.username) {
                return null;
            }

            const accessToken = await keytar.getPassword(
                'salesforce-agent-sf-token',
                sfConfig.username
            );
            const refreshToken = await keytar.getPassword(
                'salesforce-agent-sf-refresh',
                sfConfig.username
            );

            if (!accessToken) {
                return null;
            }

            return {
                ...sfConfig,
                accessToken: this.decrypt(accessToken),
                refreshToken: refreshToken ? this.decrypt(refreshToken) : null
            };
        } catch (error) {
            this.logger.error('Failed to retrieve Salesforce credentials', error);
            return null;
        }
    }

    async getGitHubCredentials() {
        try {
            const githubConfig = this.config.get('github');
            if (!githubConfig || !githubConfig.username) {
                return null;
            }

            const token = await keytar.getPassword(
                'salesforce-agent-github-token',
                githubConfig.username
            );

            if (!token) {
                return null;
            }

            return {
                ...githubConfig,
                token: this.decrypt(token)
            };
        } catch (error) {
            this.logger.error('Failed to retrieve GitHub credentials', error);
            return null;
        }
    }

    async clearCredentials() {
        try {
            const sfConfig = this.config.get('salesforce');
            const githubConfig = this.config.get('github');

            if (sfConfig && sfConfig.username) {
                await keytar.deletePassword('salesforce-agent-sf-token', sfConfig.username);
                await keytar.deletePassword('salesforce-agent-sf-refresh', sfConfig.username);
            }

            if (githubConfig && githubConfig.username) {
                await keytar.deletePassword('salesforce-agent-github-token', githubConfig.username);
            }

            this.config.clear();
            this.logger.info('All credentials cleared');
        } catch (error) {
            this.logger.error('Failed to clear credentials', error);
            throw error;
        }
    }

    async isAuthenticated() {
        const sfCreds = await this.getSalesforceCredentials();
        const githubCreds = await this.getGitHubCredentials();
        
        return {
            salesforce: !!sfCreds,
            github: !!githubCreds,
            salesforceUser: sfCreds?.username,
            githubUser: githubCreds?.username
        };
    }

    generateMockToken() {
        return crypto.randomBytes(32).toString('hex');
    }

    getSettings() {
        return this.config.get('settings') || {
            defaultSandbox: 'dev-sandbox',
            autoLogin: false,
            rememberCredentials: true
        };
    }

    updateSettings(newSettings) {
        const currentSettings = this.getSettings();
        this.config.set('settings', { ...currentSettings, ...newSettings });
        this.logger.info('Settings updated');
    }
}

module.exports = { AuthManager };




