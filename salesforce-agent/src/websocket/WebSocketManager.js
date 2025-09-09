const WebSocket = require('ws');
const { Logger } = require('../utils/Logger');

class WebSocketManager {
    constructor() {
        this.logger = new Logger();
        this.wss = null;
        this.clients = new Set();
    }

    initialize(server) {
        this.logger.info('Initializing WebSocket Manager...');
        
        this.wss = new WebSocket.Server({ server });
        
        this.wss.on('connection', (ws, req) => {
            this.logger.info('New WebSocket connection');
            this.clients.add(ws);
            
            // Send welcome message
            this.sendToClient(ws, {
                type: 'connected',
                message: 'Connected to Salesforce Agent',
                timestamp: new Date().toISOString()
            });
            
            ws.on('message', (message) => {
                try {
                    const data = JSON.parse(message);
                    this.handleMessage(ws, data);
                } catch (error) {
                    this.logger.error('Invalid WebSocket message', error);
                }
            });
            
            ws.on('close', () => {
                this.logger.info('WebSocket connection closed');
                this.clients.delete(ws);
            });
            
            ws.on('error', (error) => {
                this.logger.error('WebSocket error', error);
                this.clients.delete(ws);
            });
        });
        
        this.logger.info('WebSocket Manager initialized');
    }

    handleMessage(ws, data) {
        switch (data.type) {
            case 'ping':
                this.sendToClient(ws, { type: 'pong', timestamp: new Date().toISOString() });
                break;
            case 'subscribe':
                this.handleSubscription(ws, data);
                break;
            case 'unsubscribe':
                this.handleUnsubscription(ws, data);
                break;
            default:
                this.logger.warn(`Unknown message type: ${data.type}`);
        }
    }

    handleSubscription(ws, data) {
        // Store subscription info on the WebSocket connection
        ws.subscriptions = ws.subscriptions || new Set();
        ws.subscriptions.add(data.topic);
        
        this.sendToClient(ws, {
            type: 'subscribed',
            topic: data.topic,
            timestamp: new Date().toISOString()
        });
    }

    handleUnsubscription(ws, data) {
        if (ws.subscriptions) {
            ws.subscriptions.delete(data.topic);
        }
        
        this.sendToClient(ws, {
            type: 'unsubscribed',
            topic: data.topic,
            timestamp: new Date().toISOString()
        });
    }

    sendToClient(ws, data) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        }
    }

    broadcast(data, topic = null) {
        const message = {
            ...data,
            timestamp: new Date().toISOString()
        };
        
        this.clients.forEach(ws => {
            if (ws.readyState === WebSocket.OPEN) {
                // If topic is specified, only send to subscribed clients
                if (topic && ws.subscriptions && !ws.subscriptions.has(topic)) {
                    return;
                }
                
                this.sendToClient(ws, message);
            }
        });
    }

    // Deployment events
    broadcastDeploymentStarted(deployment) {
        this.broadcast({
            type: 'deployment_started',
            deployment: {
                id: deployment.id,
                projectId: deployment.projectId,
                targetOrg: deployment.targetOrg,
                status: deployment.status
            }
        }, 'deployments');
    }

    broadcastDeploymentProgress(deployment) {
        this.broadcast({
            type: 'deployment_progress',
            deployment: {
                id: deployment.id,
                status: deployment.status,
                steps: deployment.steps,
                currentStep: deployment.steps[deployment.steps.length - 1]
            }
        }, 'deployments');
    }

    broadcastDeploymentCompleted(deployment) {
        this.broadcast({
            type: 'deployment_completed',
            deployment: {
                id: deployment.id,
                projectId: deployment.projectId,
                targetOrg: deployment.targetOrg,
                status: deployment.status,
                completedAt: deployment.completedAt
            }
        }, 'deployments');
    }

    broadcastDeploymentFailed(deployment, error) {
        this.broadcast({
            type: 'deployment_failed',
            deployment: {
                id: deployment.id,
                projectId: deployment.projectId,
                targetOrg: deployment.targetOrg,
                status: deployment.status,
                error: error.message
            }
        }, 'deployments');
    }

    // Project events
    broadcastProjectCreated(project) {
        this.broadcast({
            type: 'project_created',
            project: {
                id: project.id,
                name: project.name,
                type: project.type,
                status: project.status
            }
        }, 'projects');
    }

    broadcastProjectUpdated(project) {
        this.broadcast({
            type: 'project_updated',
            project: {
                id: project.id,
                name: project.name,
                type: project.type,
                status: project.status,
                updatedAt: project.updatedAt
            }
        }, 'projects');
    }

    // Authentication events
    broadcastAuthenticationSuccess(service, user) {
        this.broadcast({
            type: 'auth_success',
            service,
            user,
            message: `Successfully authenticated with ${service}`
        }, 'auth');
    }

    broadcastAuthenticationFailed(service, error) {
        this.broadcast({
            type: 'auth_failed',
            service,
            error: error.message,
            message: `Failed to authenticate with ${service}`
        }, 'auth');
    }

    // System events
    broadcastSystemMessage(message, level = 'info') {
        this.broadcast({
            type: 'system_message',
            level,
            message,
            timestamp: new Date().toISOString()
        });
    }

    getConnectedClients() {
        return this.clients.size;
    }

    isConnected() {
        return this.wss !== null;
    }
}

module.exports = { WebSocketManager };




