#!/usr/bin/env node

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const { AuthManager } = require('./auth/AuthManager');
const { SalesforceManager } = require('./salesforce/SalesforceManager');
const { GitHubManager } = require('./github/GitHubManager');
const { ProjectManager } = require('./project/ProjectManager');
const { DeploymentManager } = require('./deployment/DeploymentManager');
const { WebSocketManager } = require('./websocket/WebSocketManager');
const { Logger } = require('./utils/Logger');

class SalesforceAgent {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3000;
        this.logger = new Logger();
        
        // Initialize managers
        this.authManager = new AuthManager();
        this.sfManager = new SalesforceManager();
        this.githubManager = new GitHubManager();
        this.projectManager = new ProjectManager();
        this.deploymentManager = new DeploymentManager();
        this.wsManager = new WebSocketManager();
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    setupMiddleware() {
        this.app.use(helmet());
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(express.static(path.join(__dirname, '../frontend/dist')));
        
        // Request logging
        this.app.use((req, res, next) => {
            this.logger.info(`${req.method} ${req.path}`, {
                ip: req.ip,
                userAgent: req.get('User-Agent')
            });
            next();
        });
    }

    setupRoutes() {
        // Health check
        this.app.get('/api/health', (req, res) => {
            res.json({ 
                status: 'healthy', 
                timestamp: new Date().toISOString(),
                version: process.env.AGENT_VERSION || '1.0.0'
            });
        });

        // Authentication routes
        this.app.post('/api/auth/salesforce', async (req, res) => {
            try {
                const { username, password, securityToken, sandbox } = req.body;
                const result = await this.authManager.authenticateSalesforce({
                    username,
                    password,
                    securityToken,
                    sandbox: sandbox || false
                });
                res.json(result);
            } catch (error) {
                this.logger.error('Salesforce authentication failed', error);
                res.status(401).json({ error: error.message });
            }
        });

        this.app.post('/api/auth/github', async (req, res) => {
            try {
                const { token } = req.body;
                const result = await this.authManager.authenticateGitHub(token);
                res.json(result);
            } catch (error) {
                this.logger.error('GitHub authentication failed', error);
                res.status(401).json({ error: error.message });
            }
        });

        // Project routes
        this.app.get('/api/projects', async (req, res) => {
            try {
                const projects = await this.projectManager.listProjects();
                res.json(projects);
            } catch (error) {
                this.logger.error('Failed to list projects', error);
                res.status(500).json({ error: error.message });
            }
        });

        this.app.post('/api/projects', async (req, res) => {
            try {
                const { name, type, description } = req.body;
                const project = await this.projectManager.createProject({
                    name,
                    type,
                    description
                });
                res.json(project);
            } catch (error) {
                this.logger.error('Failed to create project', error);
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/projects/:id', async (req, res) => {
            try {
                const project = await this.projectManager.getProject(req.params.id);
                res.json(project);
            } catch (error) {
                this.logger.error('Failed to get project', error);
                res.status(404).json({ error: error.message });
            }
        });

        // Deployment routes
        this.app.post('/api/deploy', async (req, res) => {
            try {
                const { projectId, targetOrg, options } = req.body;
                const deployment = await this.deploymentManager.deploy({
                    projectId,
                    targetOrg,
                    options
                });
                res.json(deployment);
            } catch (error) {
                this.logger.error('Deployment failed', error);
                res.status(500).json({ error: error.message });
            }
        });

        this.app.get('/api/deployments', async (req, res) => {
            try {
                const deployments = await this.deploymentManager.listDeployments();
                res.json(deployments);
            } catch (error) {
                this.logger.error('Failed to list deployments', error);
                res.status(500).json({ error: error.message });
            }
        });

        // GitHub integration routes
        this.app.post('/api/github/sync', async (req, res) => {
            try {
                const { projectId, action } = req.body;
                const result = await this.githubManager.syncProject(projectId, action);
                res.json(result);
            } catch (error) {
                this.logger.error('GitHub sync failed', error);
                res.status(500).json({ error: error.message });
            }
        });

        // Serve frontend
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
        });
    }

    setupErrorHandling() {
        this.app.use((error, req, res, next) => {
            this.logger.error('Unhandled error', error);
            res.status(500).json({ 
                error: 'Internal server error',
                message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
            });
        });
    }

    async start() {
        try {
            // Initialize managers
            await this.authManager.initialize();
            await this.sfManager.initialize();
            await this.githubManager.initialize();
            await this.projectManager.initialize();
            await this.deploymentManager.initialize();

            // Start server
            const server = this.app.listen(this.port, () => {
                this.logger.info(`Salesforce Agent running on port ${this.port}`);
                console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    Salesforce Agent                          ║
║                                                              ║
║  🚀 Server running on http://localhost:${this.port}                    ║
║  📊 Dashboard: http://localhost:${this.port}/dashboard                 ║
║  🔧 API Docs: http://localhost:${this.port}/api/docs                  ║
║                                                              ║
║  Ready to build and deploy Salesforce solutions! 🎯         ║
╚══════════════════════════════════════════════════════════════╝
                `);
            });

            // Initialize WebSocket
            this.wsManager.initialize(server);

            // Graceful shutdown
            process.on('SIGTERM', () => this.shutdown(server));
            process.on('SIGINT', () => this.shutdown(server));

        } catch (error) {
            this.logger.error('Failed to start Salesforce Agent', error);
            process.exit(1);
        }
    }

    async shutdown(server) {
        this.logger.info('Shutting down Salesforce Agent...');
        
        server.close(() => {
            this.logger.info('Server closed');
            process.exit(0);
        });

        // Force close after 10 seconds
        setTimeout(() => {
            this.logger.error('Forced shutdown');
            process.exit(1);
        }, 10000);
    }
}

// Start the agent
if (require.main === module) {
    const agent = new SalesforceAgent();
    agent.start().catch(console.error);
}

module.exports = { SalesforceAgent };




