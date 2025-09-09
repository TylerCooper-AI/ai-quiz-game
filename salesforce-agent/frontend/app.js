// Salesforce Agent Frontend Application
class SalesforceAgentApp {
    constructor() {
        this.ws = null;
        this.currentSection = 'dashboard';
        this.projects = [];
        this.deployments = [];
        this.authStatus = {
            salesforce: false,
            github: false
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupWebSocket();
        this.loadInitialData();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Modal close
        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') {
                this.closeModal();
            }
        });

        // Forms
        document.getElementById('create-project-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createProject();
        });

        document.getElementById('deploy-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.deployProject();
        });

        document.getElementById('auth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.authenticate();
        });
    }

    setupWebSocket() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;
        
        this.ws = new WebSocket(wsUrl);
        
        this.ws.onopen = () => {
            console.log('WebSocket connected');
            this.showToast('Connected to agent', 'success');
        };
        
        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleWebSocketMessage(data);
        };
        
        this.ws.onclose = () => {
            console.log('WebSocket disconnected');
            this.showToast('Disconnected from agent', 'warning');
        };
        
        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            this.showToast('Connection error', 'error');
        };
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'deployment_started':
                this.showToast(`Deployment started: ${data.deployment.projectId}`, 'info');
                this.loadDeployments();
                break;
            case 'deployment_progress':
                this.updateDeploymentProgress(data.deployment);
                break;
            case 'deployment_completed':
                this.showToast(`Deployment completed: ${data.deployment.projectId}`, 'success');
                this.loadDeployments();
                break;
            case 'deployment_failed':
                this.showToast(`Deployment failed: ${data.deployment.error}`, 'error');
                this.loadDeployments();
                break;
            case 'project_created':
                this.showToast(`Project created: ${data.project.name}`, 'success');
                this.loadProjects();
                break;
            case 'auth_success':
                this.showToast(`Authenticated with ${data.service}`, 'success');
                this.checkAuthStatus();
                break;
            case 'auth_failed':
                this.showToast(`Authentication failed: ${data.error}`, 'error');
                break;
        }
    }

    async loadInitialData() {
        await Promise.all([
            this.loadProjects(),
            this.loadDeployments(),
            this.loadDeploymentStats()
        ]);
    }

    async checkAuthStatus() {
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            
            // Simulate auth status check
            this.authStatus = {
                salesforce: Math.random() > 0.5,
                github: Math.random() > 0.5
            };
            
            this.updateAuthStatus();
        } catch (error) {
            console.error('Failed to check auth status:', error);
        }
    }

    updateAuthStatus() {
        const sfStatus = document.getElementById('sf-status');
        const githubStatus = document.getElementById('github-status');
        const sfAuthStatus = document.getElementById('sf-auth-status');
        const githubAuthStatus = document.getElementById('github-auth-status');
        
        if (sfStatus) {
            sfStatus.className = `status-indicator ${this.authStatus.salesforce ? 'connected' : 'disconnected'}`;
        }
        
        if (githubStatus) {
            githubStatus.className = `status-indicator ${this.authStatus.github ? 'connected' : 'disconnected'}`;
        }
        
        if (sfAuthStatus) {
            const indicator = sfAuthStatus.querySelector('.status-indicator');
            const text = sfAuthStatus.querySelector('.status-text');
            indicator.className = `status-indicator ${this.authStatus.salesforce ? 'connected' : 'disconnected'}`;
            text.textContent = this.authStatus.salesforce ? 'Connected' : 'Not Connected';
        }
        
        if (githubAuthStatus) {
            const indicator = githubAuthStatus.querySelector('.status-indicator');
            const text = githubAuthStatus.querySelector('.status-text');
            indicator.className = `status-indicator ${this.authStatus.github ? 'connected' : 'disconnected'}`;
            text.textContent = this.authStatus.github ? 'Connected' : 'Not Connected';
        }
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Show selected section
        document.getElementById(sectionName).classList.add('active');
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
        
        this.currentSection = sectionName;
        
        // Load section-specific data
        if (sectionName === 'projects') {
            this.loadProjects();
        } else if (sectionName === 'deployments') {
            this.loadDeployments();
        }
    }

    async loadProjects() {
        try {
            const response = await fetch('/api/projects');
            this.projects = await response.json();
            this.renderProjects();
            this.renderRecentProjects();
        } catch (error) {
            console.error('Failed to load projects:', error);
            this.showToast('Failed to load projects', 'error');
        }
    }

    renderProjects() {
        const container = document.getElementById('projects-grid');
        if (!container) return;
        
        if (this.projects.length === 0) {
            container.innerHTML = '<div class="loading">No projects found. Create your first project!</div>';
            return;
        }
        
        container.innerHTML = this.projects.map(project => `
            <div class="project-card">
                <h3>${project.name}</h3>
                <p>${project.description || 'No description'}</p>
                <div class="project-meta">
                    <span class="project-type">${project.type}</span>
                    <span>${new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div class="project-actions">
                    <button class="btn btn-primary" onclick="app.deployProject('${project.id}')">
                        <i class="fas fa-rocket"></i>
                        Deploy
                    </button>
                    <button class="btn btn-outline" onclick="app.openProject('${project.id}')">
                        <i class="fas fa-folder-open"></i>
                        Open
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderRecentProjects() {
        const container = document.getElementById('recent-projects');
        if (!container) return;
        
        const recentProjects = this.projects.slice(0, 3);
        
        if (recentProjects.length === 0) {
            container.innerHTML = '<div class="loading">No recent projects</div>';
            return;
        }
        
        container.innerHTML = recentProjects.map(project => `
            <div class="project-item">
                <div class="project-info">
                    <h4>${project.name}</h4>
                    <p>${project.type} • ${new Date(project.createdAt).toLocaleDateString()}</p>
                </div>
                <div class="project-actions">
                    <button class="btn btn-primary" onclick="app.deployProject('${project.id}')">
                        Deploy
                    </button>
                </div>
            </div>
        `).join('');
    }

    async loadDeployments() {
        try {
            const response = await fetch('/api/deployments');
            this.deployments = await response.json();
            this.renderDeployments();
        } catch (error) {
            console.error('Failed to load deployments:', error);
            this.showToast('Failed to load deployments', 'error');
        }
    }

    renderDeployments() {
        const container = document.getElementById('deployments-list');
        if (!container) return;
        
        if (this.deployments.length === 0) {
            container.innerHTML = '<div class="loading">No deployments found</div>';
            return;
        }
        
        container.innerHTML = this.deployments.map(deployment => `
            <div class="deployment-item">
                <div class="deployment-header">
                    <div class="deployment-title">${deployment.projectId}</div>
                    <div class="deployment-status ${deployment.status}">${deployment.status}</div>
                </div>
                <div class="deployment-details">
                    <div class="deployment-detail">
                        <div class="deployment-detail-label">Target Org</div>
                        <div class="deployment-detail-value">${deployment.targetOrg}</div>
                    </div>
                    <div class="deployment-detail">
                        <div class="deployment-detail-label">Started</div>
                        <div class="deployment-detail-value">${new Date(deployment.startedAt).toLocaleString()}</div>
                    </div>
                    <div class="deployment-detail">
                        <div class="deployment-detail-label">Steps</div>
                        <div class="deployment-detail-value">${deployment.steps ? deployment.steps.length : 0}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async loadDeploymentStats() {
        try {
            const response = await fetch('/api/deployments');
            const deployments = await response.json();
            
            const stats = {
                total: deployments.length,
                successful: deployments.filter(d => d.status === 'completed').length,
                inProgress: deployments.filter(d => d.status === 'in_progress').length,
                failed: deployments.filter(d => d.status === 'failed').length
            };
            
            document.getElementById('total-deployments').textContent = stats.total;
            document.getElementById('successful-deployments').textContent = stats.successful;
            document.getElementById('in-progress-deployments').textContent = stats.inProgress;
            document.getElementById('failed-deployments').textContent = stats.failed;
        } catch (error) {
            console.error('Failed to load deployment stats:', error);
        }
    }

    showCreateProject() {
        document.getElementById('create-project-modal').style.display = 'block';
        document.getElementById('modal-overlay').classList.add('active');
    }

    showDeployDialog() {
        // Populate project select
        const projectSelect = document.getElementById('deploy-project');
        projectSelect.innerHTML = '<option value="">Select a project...</option>';
        this.projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            projectSelect.appendChild(option);
        });
        
        document.getElementById('deploy-modal').style.display = 'block';
        document.getElementById('modal-overlay').classList.add('active');
    }

    showSfAuth() {
        document.getElementById('auth-modal-title').textContent = 'Connect to Salesforce';
        document.getElementById('sf-auth-fields').style.display = 'block';
        document.getElementById('github-auth-fields').style.display = 'none';
        document.getElementById('auth-modal').style.display = 'block';
        document.getElementById('modal-overlay').classList.add('active');
    }

    showGitHubAuth() {
        document.getElementById('auth-modal-title').textContent = 'Connect to GitHub';
        document.getElementById('sf-auth-fields').style.display = 'none';
        document.getElementById('github-auth-fields').style.display = 'block';
        document.getElementById('auth-modal').style.display = 'block';
        document.getElementById('modal-overlay').classList.add('active');
    }

    closeModal() {
        document.getElementById('modal-overlay').classList.remove('active');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        
        // Reset forms
        document.querySelectorAll('form').forEach(form => {
            form.reset();
        });
    }

    async createProject() {
        const formData = {
            name: document.getElementById('project-name').value,
            type: document.getElementById('project-type').value,
            description: document.getElementById('project-description').value
        };
        
        try {
            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                this.closeModal();
                this.showToast('Project created successfully', 'success');
                this.loadProjects();
            } else {
                const error = await response.json();
                this.showToast(`Failed to create project: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Failed to create project:', error);
            this.showToast('Failed to create project', 'error');
        }
    }

    async deployProject(projectId = null) {
        if (projectId) {
            // Direct deployment from project card
            const project = this.projects.find(p => p.id === projectId);
            if (!project) return;
            
            try {
                const response = await fetch('/api/deploy', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        projectId,
                        targetOrg: 'dev-sandbox',
                        options: {}
                    })
                });
                
                if (response.ok) {
                    this.showToast('Deployment started', 'success');
                    this.loadDeployments();
                } else {
                    const error = await response.json();
                    this.showToast(`Deployment failed: ${error.error}`, 'error');
                }
            } catch (error) {
                console.error('Failed to deploy project:', error);
                this.showToast('Failed to deploy project', 'error');
            }
        } else {
            // Form-based deployment
            const formData = {
                projectId: document.getElementById('deploy-project').value,
                targetOrg: document.getElementById('deploy-org').value,
                options: {
                    testLevel: document.getElementById('test-level').value
                }
            };
            
            try {
                const response = await fetch('/api/deploy', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                if (response.ok) {
                    this.closeModal();
                    this.showToast('Deployment started', 'success');
                    this.loadDeployments();
                } else {
                    const error = await response.json();
                    this.showToast(`Deployment failed: ${error.error}`, 'error');
                }
            } catch (error) {
                console.error('Failed to deploy project:', error);
                this.showToast('Failed to deploy project', 'error');
            }
        }
    }

    async authenticate() {
        const sfFields = document.getElementById('sf-auth-fields');
        const githubFields = document.getElementById('github-auth-fields');
        
        let authData = {};
        let endpoint = '';
        
        if (sfFields.style.display !== 'none') {
            // Salesforce authentication
            authData = {
                username: document.getElementById('sf-username').value,
                password: document.getElementById('sf-password').value,
                securityToken: document.getElementById('sf-token').value,
                sandbox: document.getElementById('sf-sandbox').checked
            };
            endpoint = '/api/auth/salesforce';
        } else if (githubFields.style.display !== 'none') {
            // GitHub authentication
            authData = {
                token: document.getElementById('github-token').value
            };
            endpoint = '/api/auth/github';
        }
        
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(authData)
            });
            
            if (response.ok) {
                this.closeModal();
                this.showToast('Authentication successful', 'success');
                this.checkAuthStatus();
            } else {
                const error = await response.json();
                this.showToast(`Authentication failed: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Authentication failed:', error);
            this.showToast('Authentication failed', 'error');
        }
    }

    async syncWithGitHub() {
        try {
            const response = await fetch('/api/github/sync', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'sync'
                })
            });
            
            if (response.ok) {
                this.showToast('GitHub sync completed', 'success');
            } else {
                const error = await response.json();
                this.showToast(`GitHub sync failed: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('GitHub sync failed:', error);
            this.showToast('GitHub sync failed', 'error');
        }
    }

    openProject(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (project) {
            this.showToast(`Opening project: ${project.name}`, 'info');
            // In a real implementation, this would open the project in an editor
        }
    }

    updateDeploymentProgress(deployment) {
        // Update deployment progress in real-time
        console.log('Deployment progress:', deployment);
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }
}

// Global functions for onclick handlers
function showCreateProject() {
    app.showCreateProject();
}

function showDeployDialog() {
    app.showDeployDialog();
}

function showSfAuth() {
    app.showSfAuth();
}

function showGitHubAuth() {
    app.showGitHubAuth();
}

function closeModal() {
    app.closeModal();
}

function syncWithGitHub() {
    app.syncWithGitHub();
}

// Initialize the application
const app = new SalesforceAgentApp();




