const simpleGit = require('simple-git');
const fs = require('fs-extra');
const path = require('path');
const { Logger } = require('../utils/Logger');

class GitHubManager {
    constructor() {
        this.logger = new Logger();
        this.git = simpleGit();
        this.authenticated = false;
        this.currentUser = null;
    }

    async initialize() {
        this.logger.info('Initializing GitHub Manager...');
        
        // Check if git is available
        try {
            await this.git.version();
            this.logger.info('Git is available');
        } catch (error) {
            this.logger.warn('Git not found. Please install Git for version control functionality.');
        }
    }

    async authenticate(token) {
        try {
            this.logger.info('Authenticating with GitHub...');
            
            // Test token by making API call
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
            
            this.authenticated = true;
            this.currentUser = userData;
            this.token = token;

            this.logger.info(`GitHub authentication successful: ${userData.login}`);
            return userData;

        } catch (error) {
            this.logger.error('GitHub authentication failed', error);
            throw new Error(`GitHub authentication failed: ${error.message}`);
        }
    }

    async createRepository(repoName, description = '', isPrivate = true) {
        try {
            this.logger.info(`Creating GitHub repository: ${repoName}`);
            
            if (!this.authenticated) {
                throw new Error('Not authenticated with GitHub');
            }

            const response = await fetch('https://api.github.com/user/repos', {
                method: 'POST',
                headers: {
                    'Authorization': `token ${this.token}`,
                    'User-Agent': 'Salesforce-Agent',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: repoName,
                    description,
                    private: isPrivate,
                    auto_init: true,
                    gitignore_template: 'Node'
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(`Failed to create repository: ${error.message}`);
            }

            const repo = await response.json();
            this.logger.info(`Repository created: ${repo.html_url}`);
            return repo;

        } catch (error) {
            this.logger.error('Failed to create repository', error);
            throw error;
        }
    }

    async initializeProject(projectPath, repoUrl) {
        try {
            this.logger.info(`Initializing Git repository in: ${projectPath}`);
            
            const git = simpleGit(projectPath);
            
            // Initialize git repository
            await git.init();
            
            // Add remote origin
            await git.addRemote('origin', repoUrl);
            
            // Create initial commit
            await git.add('.');
            await git.commit('Initial commit - Salesforce project created by agent');
            
            // Push to GitHub
            await git.push('origin', 'main');
            
            this.logger.info('Project initialized and pushed to GitHub');
            return true;

        } catch (error) {
            this.logger.error('Failed to initialize project', error);
            throw error;
        }
    }

    async syncProject(projectPath, action = 'push') {
        try {
            this.logger.info(`Syncing project: ${action}`);
            
            const git = simpleGit(projectPath);
            
            switch (action) {
                case 'push':
                    await this.pushChanges(git);
                    break;
                case 'pull':
                    await this.pullChanges(git);
                    break;
                case 'sync':
                    await this.pullChanges(git);
                    await this.pushChanges(git);
                    break;
                default:
                    throw new Error(`Unknown sync action: ${action}`);
            }

            this.logger.info(`Project sync completed: ${action}`);
            return { success: true, action };

        } catch (error) {
            this.logger.error('Project sync failed', error);
            throw error;
        }
    }

    async pushChanges(git) {
        try {
            // Check for changes
            const status = await git.status();
            
            if (status.files.length === 0) {
                this.logger.info('No changes to push');
                return;
            }

            // Add all changes
            await git.add('.');
            
            // Commit changes
            await git.commit(`Auto-commit: ${new Date().toISOString()}`);
            
            // Push to remote
            await git.push('origin', 'main');
            
            this.logger.info('Changes pushed successfully');

        } catch (error) {
            this.logger.error('Failed to push changes', error);
            throw error;
        }
    }

    async pullChanges(git) {
        try {
            // Pull latest changes
            await git.pull('origin', 'main');
            
            this.logger.info('Changes pulled successfully');

        } catch (error) {
            this.logger.error('Failed to pull changes', error);
            throw error;
        }
    }

    async createBranch(branchName, projectPath) {
        try {
            this.logger.info(`Creating branch: ${branchName}`);
            
            const git = simpleGit(projectPath);
            await git.checkoutLocalBranch(branchName);
            
            this.logger.info(`Branch created: ${branchName}`);
            return true;

        } catch (error) {
            this.logger.error('Failed to create branch', error);
            throw error;
        }
    }

    async mergeBranch(branchName, projectPath) {
        try {
            this.logger.info(`Merging branch: ${branchName}`);
            
            const git = simpleGit(projectPath);
            
            // Switch to main branch
            await git.checkout('main');
            
            // Merge the branch
            await git.merge([branchName]);
            
            // Delete the branch
            await git.deleteLocalBranch(branchName);
            
            this.logger.info(`Branch merged and deleted: ${branchName}`);
            return true;

        } catch (error) {
            this.logger.error('Failed to merge branch', error);
            throw error;
        }
    }

    async getRepositoryInfo(repoName) {
        try {
            if (!this.authenticated) {
                throw new Error('Not authenticated with GitHub');
            }

            const response = await fetch(`https://api.github.com/repos/${this.currentUser.login}/${repoName}`, {
                headers: {
                    'Authorization': `token ${this.token}`,
                    'User-Agent': 'Salesforce-Agent'
                }
            });

            if (!response.ok) {
                throw new Error('Repository not found');
            }

            return await response.json();

        } catch (error) {
            this.logger.error('Failed to get repository info', error);
            throw error;
        }
    }

    async listRepositories() {
        try {
            if (!this.authenticated) {
                return [];
            }

            const response = await fetch('https://api.github.com/user/repos', {
                headers: {
                    'Authorization': `token ${this.token}`,
                    'User-Agent': 'Salesforce-Agent'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch repositories');
            }

            const repos = await response.json();
            return repos.filter(repo => repo.name.startsWith('sf-agent-'));

        } catch (error) {
            this.logger.error('Failed to list repositories', error);
            return [];
        }
    }

    isAuthenticated() {
        return this.authenticated;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

module.exports = { GitHubManager };




