const fs = require('fs-extra');
const path = require('path');
const { Logger } = require('../utils/Logger');

class DeploymentManager {
    constructor() {
        this.logger = new Logger();
        this.deployments = new Map();
        this.deploymentsDir = path.join(process.cwd(), 'deployments');
    }

    async initialize() {
        this.logger.info('Initializing Deployment Manager...');
        
        // Ensure deployments directory exists
        await fs.ensureDir(this.deploymentsDir);
        
        // Load existing deployments
        await this.loadDeployments();
        
        this.logger.info('Deployment Manager initialized');
    }

    async deploy({ projectId, targetOrg, options = {} }) {
        try {
            this.logger.info(`Starting deployment: ${projectId} to ${targetOrg}`);
            
            const deploymentId = this.generateDeploymentId();
            const deployment = {
                id: deploymentId,
                projectId,
                targetOrg,
                status: 'in_progress',
                startedAt: new Date().toISOString(),
                options,
                steps: [],
                logs: []
            };

            this.deployments.set(deploymentId, deployment);
            await this.saveDeployment(deployment);

            // Simulate deployment steps
            await this.executeDeploymentSteps(deployment);

            this.logger.info(`Deployment completed: ${deploymentId}`);
            return deployment;

        } catch (error) {
            this.logger.error('Deployment failed', error);
            throw error;
        }
    }

    async executeDeploymentSteps(deployment) {
        const steps = [
            { name: 'Validate Project', duration: 1000 },
            { name: 'Check Dependencies', duration: 800 },
            { name: 'Prepare Metadata', duration: 1200 },
            { name: 'Deploy to Org', duration: 2000 },
            { name: 'Run Tests', duration: 1500 },
            { name: 'Verify Deployment', duration: 500 }
        ];

        for (const step of steps) {
            await this.executeStep(deployment, step);
        }

        // Mark deployment as completed
        deployment.status = 'completed';
        deployment.completedAt = new Date().toISOString();
        await this.saveDeployment(deployment);
    }

    async executeStep(deployment, step) {
        this.logger.info(`Executing step: ${step.name}`);
        
        deployment.steps.push({
            name: step.name,
            status: 'running',
            startedAt: new Date().toISOString()
        });

        // Simulate step execution
        await new Promise(resolve => setTimeout(resolve, step.duration));

        // Mark step as completed
        const stepIndex = deployment.steps.length - 1;
        deployment.steps[stepIndex].status = 'completed';
        deployment.steps[stepIndex].completedAt = new Date().toISOString();

        // Add log entry
        deployment.logs.push({
            timestamp: new Date().toISOString(),
            level: 'info',
            message: `Step completed: ${step.name}`
        });

        await this.saveDeployment(deployment);
    }

    async listDeployments() {
        return Array.from(this.deployments.values())
            .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
    }

    async getDeployment(deploymentId) {
        return this.deployments.get(deploymentId);
    }

    async cancelDeployment(deploymentId) {
        const deployment = this.deployments.get(deploymentId);
        if (deployment && deployment.status === 'in_progress') {
            deployment.status = 'cancelled';
            deployment.cancelledAt = new Date().toISOString();
            await this.saveDeployment(deployment);
            this.logger.info(`Deployment cancelled: ${deploymentId}`);
            return true;
        }
        return false;
    }

    async validateDeployment(projectId, targetOrg) {
        try {
            this.logger.info(`Validating deployment: ${projectId} to ${targetOrg}`);
            
            // Simulate validation
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const validation = {
                id: this.generateDeploymentId(),
                projectId,
                targetOrg,
                status: 'valid',
                validatedAt: new Date().toISOString(),
                issues: [],
                warnings: []
            };

            this.logger.info('Deployment validation completed');
            return validation;

        } catch (error) {
            this.logger.error('Deployment validation failed', error);
            throw error;
        }
    }

    async getDeploymentHistory(projectId) {
        const allDeployments = await this.listDeployments();
        return allDeployments.filter(d => d.projectId === projectId);
    }

    async getDeploymentStats() {
        const allDeployments = await this.listDeployments();
        
        const stats = {
            total: allDeployments.length,
            completed: allDeployments.filter(d => d.status === 'completed').length,
            inProgress: allDeployments.filter(d => d.status === 'in_progress').length,
            failed: allDeployments.filter(d => d.status === 'failed').length,
            cancelled: allDeployments.filter(d => d.status === 'cancelled').length
        };

        return stats;
    }

    async saveDeployment(deployment) {
        const filePath = path.join(this.deploymentsDir, `${deployment.id}.json`);
        await fs.writeJson(filePath, deployment, { spaces: 2 });
    }

    async loadDeployments() {
        try {
            const files = await fs.readdir(this.deploymentsDir);
            
            for (const file of files) {
                if (file.endsWith('.json')) {
                    const filePath = path.join(this.deploymentsDir, file);
                    const deployment = await fs.readJson(filePath);
                    this.deployments.set(deployment.id, deployment);
                }
            }
            
            this.logger.info(`Loaded ${this.deployments.size} deployments`);
            
        } catch (error) {
            this.logger.error('Failed to load deployments', error);
        }
    }

    generateDeploymentId() {
        return `deploy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    async cleanupOldDeployments(daysToKeep = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        const oldDeployments = Array.from(this.deployments.values())
            .filter(d => new Date(d.startedAt) < cutoffDate);
        
        for (const deployment of oldDeployments) {
            this.deployments.delete(deployment.id);
            const filePath = path.join(this.deploymentsDir, `${deployment.id}.json`);
            await fs.remove(filePath);
        }
        
        this.logger.info(`Cleaned up ${oldDeployments.length} old deployments`);
    }
}

module.exports = { DeploymentManager };




