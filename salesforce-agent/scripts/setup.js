#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const { execa } = require('execa');
const chalk = require('chalk');
const ora = require('ora');
const boxen = require('boxen');

class SetupManager {
    constructor() {
        this.rootDir = process.cwd();
        this.spinner = null;
    }

    async run() {
        console.log(boxen(
            chalk.bold.blue('Salesforce Agent Setup'),
            {
                padding: 1,
                margin: 1,
                borderStyle: 'round',
                borderColor: 'blue'
            }
        ));

        try {
            await this.checkPrerequisites();
            await this.createDirectories();
            await this.createTemplates();
            await this.setupEnvironment();
            await this.installDependencies();
            await this.createConfigFiles();
            
            console.log(chalk.green('\n✅ Setup completed successfully!'));
            console.log(chalk.yellow('\nNext steps:'));
            console.log('1. Copy env.example to .env and configure your settings');
            console.log('2. Run: npm start');
            console.log('3. Open http://localhost:3000 in your browser');
            
        } catch (error) {
            console.error(chalk.red('\n❌ Setup failed:'), error.message);
            process.exit(1);
        }
    }

    async checkPrerequisites() {
        this.spinner = ora('Checking prerequisites...').start();
        
        // Check Node.js version
        const nodeVersion = process.version;
        const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
        
        if (majorVersion < 18) {
            throw new Error('Node.js 18 or higher is required');
        }
        
        // Check if Git is available
        try {
            await execa('git', ['--version']);
        } catch (error) {
            this.spinner.warn('Git not found. Please install Git for version control functionality.');
        }
        
        // Check if Salesforce CLI is available
        try {
            await execa('sf', ['--version']);
        } catch (error) {
            try {
                await execa('sfdx', ['--version']);
            } catch (error2) {
                this.spinner.warn('Salesforce CLI not found. Please install it for full functionality.');
                this.spinner.info('Installation: https://developer.salesforce.com/tools/sfdxcli');
            }
        }
        
        this.spinner.succeed('Prerequisites checked');
    }

    async createDirectories() {
        this.spinner = ora('Creating directories...').start();
        
        const directories = [
            'projects',
            'deployments',
            'logs',
            'temp',
            'config',
            'frontend/dist',
            'src/templates'
        ];
        
        for (const dir of directories) {
            await fs.ensureDir(path.join(this.rootDir, dir));
        }
        
        this.spinner.succeed('Directories created');
    }

    async createTemplates() {
        this.spinner = ora('Creating project templates...').start();
        
        const templatesDir = path.join(this.rootDir, 'src/templates');
        
        // LWC Template
        const lwcTemplate = {
            name: 'Lightning Web Component',
            description: 'Template for creating Lightning Web Components',
            structure: {
                'force-app/main/default/lwc': ['exampleComponent'],
                'force-app/main/default/classes': [],
                'force-app/main/default/triggers': [],
                'force-app/main/default/aura': [],
                'force-app/main/default/objects': [],
                'force-app/main/default/flows': [],
                'force-app/main/default/permissionsets': [],
                'force-app/main/default/profiles': [],
                'force-app/main/default/layouts': [],
                'force-app/main/default/tabs': [],
                'force-app/main/default/customMetadata': [],
                'manifest/package.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n</Package>',
                'sfdx-project.json': JSON.stringify({
                    packageDirectories: [{
                        path: 'force-app/main/default',
                        default: true,
                        package: 'default',
                        versionName: 'ver 0.1',
                        versionNumber: '0.1.0.NEXT'
                    }],
                    name: 'default',
                    namespace: '',
                    sfdcLoginUrl: 'https://login.salesforce.com',
                    sourceApiVersion: '58.0',
                    packageAliases: {}
                }, null, 2)
            },
            files: {
                'force-app/main/default/lwc/exampleComponent/exampleComponent.js': `import { LightningElement, track } from 'lwc';

export default class ExampleComponent extends LightningElement {
    @track message = 'Hello from LWC!';
    
    handleClick() {
        this.message = 'Button clicked!';
    }
}`,
                'force-app/main/default/lwc/exampleComponent/exampleComponent.html': `<template>
    <div class="slds-p-around_medium">
        <h2 class="slds-text-heading_medium slds-m-bottom_medium">
            {message}
        </h2>
        <lightning-button 
            label="Click Me" 
            onclick={handleClick}
            variant="brand">
        </lightning-button>
    </div>
</template>`,
                'force-app/main/default/lwc/exampleComponent/exampleComponent.js-meta.xml': `<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <isExposed>true</isExposed>
    <targets>
        <target>lightning__AppPage</target>
        <target>lightning__RecordPage</target>
        <target>lightning__HomePage</target>
    </targets>
</LightningComponentBundle>`
            }
        };
        
        await fs.writeJson(path.join(templatesDir, 'lwc.json'), lwcTemplate, { spaces: 2 });
        
        // Aura Template
        const auraTemplate = {
            name: 'Aura Component',
            description: 'Template for creating Aura Components',
            structure: {
                'force-app/main/default/aura': ['exampleApp'],
                'force-app/main/default/classes': [],
                'force-app/main/default/triggers': [],
                'force-app/main/default/lwc': [],
                'force-app/main/default/objects': [],
                'force-app/main/default/flows': [],
                'force-app/main/default/permissionsets': [],
                'force-app/main/default/profiles': [],
                'force-app/main/default/layouts': [],
                'force-app/main/default/tabs': [],
                'force-app/main/default/customMetadata': [],
                'manifest/package.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n</Package>',
                'sfdx-project.json': JSON.stringify({
                    packageDirectories: [{
                        path: 'force-app/main/default',
                        default: true,
                        package: 'default',
                        versionName: 'ver 0.1',
                        versionNumber: '0.1.0.NEXT'
                    }],
                    name: 'default',
                    namespace: '',
                    sfdcLoginUrl: 'https://login.salesforce.com',
                    sourceApiVersion: '58.0',
                    packageAliases: {}
                }, null, 2)
            },
            files: {
                'force-app/main/default/aura/exampleApp/exampleApp.app': `<aura:application>
    <c:exampleComponent />
</aura:application>`,
                'force-app/main/default/aura/exampleApp/exampleApp.cmp': `<aura:component>
    <aura:attribute name="message" type="String" default="Hello from Aura!" />
    
    <div class="slds-p-around_medium">
        <h2 class="slds-text-heading_medium slds-m-bottom_medium">
            {!v.message}
        </h2>
        <lightning:button 
            label="Click Me" 
            onclick="{!c.handleClick}"
            variant="brand" />
    </div>
</aura:component>`,
                'force-app/main/default/aura/exampleApp/exampleApp.cmp-meta.xml': `<?xml version="1.0" encoding="UTF-8"?>
<AuraDefinitionBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <description>Example Aura Component</description>
</AuraDefinitionBundle>`
            }
        };
        
        await fs.writeJson(path.join(templatesDir, 'aura.json'), auraTemplate, { spaces: 2 });
        
        // Flow Template
        const flowTemplate = {
            name: 'Flow',
            description: 'Template for creating Salesforce Flows',
            structure: {
                'force-app/main/default/flows': ['exampleFlow'],
                'force-app/main/default/classes': [],
                'force-app/main/default/triggers': [],
                'force-app/main/default/lwc': [],
                'force-app/main/default/aura': [],
                'force-app/main/default/objects': [],
                'force-app/main/default/permissionsets': [],
                'force-app/main/default/profiles': [],
                'force-app/main/default/layouts': [],
                'force-app/main/default/tabs': [],
                'force-app/main/default/customMetadata': [],
                'manifest/package.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n</Package>',
                'sfdx-project.json': JSON.stringify({
                    packageDirectories: [{
                        path: 'force-app/main/default',
                        default: true,
                        package: 'default',
                        versionName: 'ver 0.1',
                        versionNumber: '0.1.0.NEXT'
                    }],
                    name: 'default',
                    namespace: '',
                    sfdcLoginUrl: 'https://login.salesforce.com',
                    sourceApiVersion: '58.0',
                    packageAliases: {}
                }, null, 2)
            },
            files: {
                'force-app/main/default/flows/exampleFlow.flow-meta.xml': `<?xml version="1.0" encoding="UTF-8"?>
<Flow xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <label>Example Flow</label>
    <processType>Flow</processType>
    <start>
        <locationX>50</locationX>
        <locationY>0</locationY>
        <connector>
            <targetReference>myRule_1</targetReference>
        </connector>
    </start>
    <rules>
        <name>myRule_1</name>
        <label>My Rule 1</label>
        <locationX>50</locationX>
        <locationY>100</locationY>
        <connector>
            <targetReference>myDecision_1</targetReference>
        </connector>
    </rules>
    <decisions>
        <name>myDecision_1</name>
        <label>My Decision 1</label>
        <locationX>50</locationX>
        <locationY>200</locationY>
    </decisions>
</Flow>`
            }
        };
        
        await fs.writeJson(path.join(templatesDir, 'flow.json'), flowTemplate, { spaces: 2 });
        
        // Custom Object Template
        const customObjectTemplate = {
            name: 'Custom Object',
            description: 'Template for creating Custom Objects',
            structure: {
                'force-app/main/default/objects': ['CustomObject__c'],
                'force-app/main/default/classes': [],
                'force-app/main/default/triggers': [],
                'force-app/main/default/lwc': [],
                'force-app/main/default/aura': [],
                'force-app/main/default/flows': [],
                'force-app/main/default/permissionsets': [],
                'force-app/main/default/profiles': [],
                'force-app/main/default/layouts': [],
                'force-app/main/default/tabs': [],
                'force-app/main/default/customMetadata': [],
                'manifest/package.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n</Package>',
                'sfdx-project.json': JSON.stringify({
                    packageDirectories: [{
                        path: 'force-app/main/default',
                        default: true,
                        package: 'default',
                        versionName: 'ver 0.1',
                        versionNumber: '0.1.0.NEXT'
                    }],
                    name: 'default',
                    namespace: '',
                    sfdcLoginUrl: 'https://login.salesforce.com',
                    sourceApiVersion: '58.0',
                    packageAliases: {}
                }, null, 2)
            },
            files: {
                'force-app/main/default/objects/CustomObject__c/CustomObject__c.object-meta.xml': `<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <label>Custom Object</label>
    <pluralLabel>Custom Objects</label>
    <nameField>
        <displayFormat>CO-{0000}</displayFormat>
        <label>Custom Object Name</label>
        <type>AutoNumber</type>
    </nameField>
    <deploymentStatus>Deployed</deploymentStatus>
    <sharingModel>ReadWrite</sharingModel>
    <visibility>Public</visibility>
</CustomObject>`
            }
        };
        
        await fs.writeJson(path.join(templatesDir, 'custom-object.json'), customObjectTemplate, { spaces: 2 });
        
        // Standard Template
        const standardTemplate = {
            name: 'Standard',
            description: 'Standard Salesforce project template',
            structure: {
                'force-app/main/default/classes': [],
                'force-app/main/default/triggers': [],
                'force-app/main/default/lwc': [],
                'force-app/main/default/aura': [],
                'force-app/main/default/objects': [],
                'force-app/main/default/flows': [],
                'force-app/main/default/permissionsets': [],
                'force-app/main/default/profiles': [],
                'force-app/main/default/layouts': [],
                'force-app/main/default/tabs': [],
                'force-app/main/default/customMetadata': [],
                'manifest/package.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n</Package>',
                'sfdx-project.json': JSON.stringify({
                    packageDirectories: [{
                        path: 'force-app/main/default',
                        default: true,
                        package: 'default',
                        versionName: 'ver 0.1',
                        versionNumber: '0.1.0.NEXT'
                    }],
                    name: 'default',
                    namespace: '',
                    sfdcLoginUrl: 'https://login.salesforce.com',
                    sourceApiVersion: '58.0',
                    packageAliases: {}
                }, null, 2)
            },
            files: {}
        };
        
        await fs.writeJson(path.join(templatesDir, 'standard.json'), standardTemplate, { spaces: 2 });
        
        this.spinner.succeed('Project templates created');
    }

    async setupEnvironment() {
        this.spinner = ora('Setting up environment...').start();
        
        const envExample = `# Salesforce Agent Configuration
NODE_ENV=development
PORT=3000

# Salesforce Configuration
SF_LOGIN_URL=https://login.salesforce.com
SF_SANDBOX_URL=https://test.salesforce.com

# GitHub Configuration
GITHUB_TOKEN=your_github_token_here
GITHUB_USERNAME=your_username_here
GITHUB_REPO_PREFIX=sf-agent-projects

# Agent Configuration
AGENT_NAME=Salesforce Agent
AGENT_VERSION=1.0.0
MAX_CONCURRENT_DEPLOYMENTS=3
DEFAULT_SANDBOX_NAME=dev-sandbox

# Security
JWT_SECRET=your_jwt_secret_here
ENCRYPTION_KEY=your_encryption_key_here

# Storage
CONFIG_DIR=./config
PROJECTS_DIR=./projects
TEMP_DIR=./temp
LOGS_DIR=./logs

# Features
ENABLE_AI_SUGGESTIONS=true
ENABLE_AUTO_DEPLOYMENT=false
ENABLE_GITHUB_INTEGRATION=true
ENABLE_NOTIFICATIONS=true`;
        
        await fs.writeFile(path.join(this.rootDir, 'env.example'), envExample);
        
        this.spinner.succeed('Environment setup completed');
    }

    async installDependencies() {
        this.spinner = ora('Installing dependencies...').start();
        
        try {
            await execa('npm', ['install'], { cwd: this.rootDir });
            this.spinner.succeed('Dependencies installed');
        } catch (error) {
            this.spinner.warn('Failed to install dependencies. Please run: npm install');
        }
    }

    async createConfigFiles() {
        this.spinner = ora('Creating configuration files...').start();
        
        // Create README
        const readme = `# Salesforce Agent

An AI-powered Salesforce development agent that helps you build, deploy, and manage Salesforce solutions with GitHub integration.

## Features

- 🤖 AI-powered development assistance
- 🚀 Automated deployment to Salesforce orgs
- 📦 Project templates and scaffolding
- 🔐 Secure credential management
- 🌐 GitHub integration for version control
- 📊 Real-time deployment monitoring
- 🎯 Web-based dashboard

## Quick Start

1. **Setup**
   \`\`\`bash
   npm run setup
   \`\`\`

2. **Configure**
   \`\`\`bash
   cp env.example .env
   # Edit .env with your settings
   \`\`\`

3. **Start**
   \`\`\`bash
   npm start
   \`\`\`

4. **Open Dashboard**
   Open http://localhost:3000 in your browser

## Prerequisites

- Node.js 18+
- Git
- Salesforce CLI (optional but recommended)
- GitHub account (for version control)

## Project Structure

\`\`\`
salesforce-agent/
├── src/                    # Source code
│   ├── auth/              # Authentication management
│   ├── salesforce/        # Salesforce CLI integration
│   ├── github/            # GitHub integration
│   ├── project/           # Project management
│   ├── deployment/        # Deployment management
│   ├── websocket/         # Real-time communication
│   └── utils/             # Utilities
├── frontend/              # Web interface
├── projects/              # Generated projects
├── deployments/           # Deployment history
├── logs/                  # Application logs
└── config/                # Configuration files
\`\`\`

## Usage

### Creating a Project

1. Open the dashboard
2. Click "New Project"
3. Select project type (LWC, Aura, Flow, etc.)
4. Enter project details
5. Click "Create Project"

### Deploying to Salesforce

1. Select a project
2. Click "Deploy"
3. Choose target org
4. Configure deployment options
5. Click "Deploy"

### GitHub Integration

1. Connect your GitHub account
2. Projects are automatically synced
3. Version control is handled automatically

## Configuration

Edit the \`.env\` file to configure:

- Salesforce credentials
- GitHub token
- Default settings
- Feature flags

## Development

\`\`\`bash
# Install dependencies
npm install

# Start in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Lint code
npm run lint
\`\`\`

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open an issue on GitHub.
`;
        
        await fs.writeFile(path.join(this.rootDir, 'README.md'), readme);
        
        // Create .gitignore
        const gitignore = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs/
*.log

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
node_modules/
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env

# parcel-bundler cache (https://parceljs.org/)
.cache
.parcel-cache

# next.js build output
.next

# nuxt.js build output
.nuxt

# vuepress build output
.vuepress/dist

# Serverless directories
.serverless

# FuseBox cache
.fusebox/

# DynamoDB Local files
.dynamodb/

# TernJS port file
.tern-port

# Salesforce
.sfdx/
.sf/
force-app/main/default/classes/*.cls-meta.xml
force-app/main/default/triggers/*.trigger-meta.xml
force-app/main/default/lwc/*/lwc.config.js
force-app/main/default/aura/*/aura.app-meta.xml

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Temporary files
temp/
tmp/
*.tmp
*.temp

# Deployment files
deployments/*.json
!deployments/.gitkeep

# Project files
projects/*/
!projects/.gitkeep
`;
        
        await fs.writeFile(path.join(this.rootDir, '.gitignore'), gitignore);
        
        this.spinner.succeed('Configuration files created');
    }
}

// Run setup if called directly
if (require.main === module) {
    const setup = new SetupManager();
    setup.run().catch(console.error);
}

module.exports = { SetupManager };




