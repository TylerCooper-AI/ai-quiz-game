#!/usr/bin/env node

const { execa } = require('execa');
const chalk = require('chalk');
const ora = require('ora');
const boxen = require('boxen');

class DeploymentScript {
    constructor() {
        this.spinner = null;
    }

    async run() {
        console.log(boxen(
            chalk.bold.blue('Salesforce Agent Deployment'),
            {
                padding: 1,
                margin: 1,
                borderStyle: 'round',
                borderColor: 'blue'
            }
        ));

        try {
            await this.checkEnvironment();
            await this.buildApplication();
            await this.deployToProduction();
            
            console.log(chalk.green('\n✅ Deployment completed successfully!'));
            
        } catch (error) {
            console.error(chalk.red('\n❌ Deployment failed:'), error.message);
            process.exit(1);
        }
    }

    async checkEnvironment() {
        this.spinner = ora('Checking environment...').start();
        
        // Check if we're in production mode
        if (process.env.NODE_ENV !== 'production') {
            this.spinner.warn('Not in production mode. Set NODE_ENV=production for production deployment.');
        }
        
        // Check required environment variables
        const requiredVars = [
            'GITHUB_TOKEN',
            'SF_LOGIN_URL',
            'JWT_SECRET',
            'ENCRYPTION_KEY'
        ];
        
        const missingVars = requiredVars.filter(varName => !process.env[varName]);
        
        if (missingVars.length > 0) {
            throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
        }
        
        this.spinner.succeed('Environment check passed');
    }

    async buildApplication() {
        this.spinner = ora('Building application...').start();
        
        try {
            // Build frontend
            await execa('npm', ['run', 'build:frontend']);
            
            // Build backend
            await execa('npm', ['run', 'build:backend']);
            
            this.spinner.succeed('Application built successfully');
        } catch (error) {
            this.spinner.fail('Build failed');
            throw error;
        }
    }

    async deployToProduction() {
        this.spinner = ora('Deploying to production...').start();
        
        try {
            // In a real deployment, you would:
            // 1. Deploy to your hosting platform (Heroku, AWS, etc.)
            // 2. Update DNS records
            // 3. Run database migrations
            // 4. Restart services
            
            // For demo purposes, we'll just simulate the deployment
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            this.spinner.succeed('Deployed to production successfully');
        } catch (error) {
            this.spinner.fail('Production deployment failed');
            throw error;
        }
    }
}

// Run deployment if called directly
if (require.main === module) {
    const deploy = new DeploymentScript();
    deploy.run().catch(console.error);
}

module.exports = { DeploymentScript };




