const fs = require('fs-extra');
const path = require('path');
const { Logger } = require('../utils/Logger');

class ProjectManager {
    constructor() {
        this.logger = new Logger();
        this.projectsDir = path.join(process.cwd(), 'projects');
        this.templatesDir = path.join(__dirname, '../templates');
    }

    async initialize() {
        this.logger.info('Initializing Project Manager...');
        
        // Ensure projects directory exists
        await fs.ensureDir(this.projectsDir);
        await fs.ensureDir(this.templatesDir);
        
        this.logger.info('Project Manager initialized');
    }

    async createProject({ name, type, description }) {
        try {
            this.logger.info(`Creating project: ${name} (${type})`);
            
            const projectPath = path.join(this.projectsDir, name);
            
            // Check if project already exists
            if (await fs.pathExists(projectPath)) {
                throw new Error(`Project '${name}' already exists`);
            }

            // Create project directory
            await fs.ensureDir(projectPath);

            // Load template
            const template = await this.loadTemplate(type);
            
            // Create project structure
            await this.createProjectStructure(projectPath, template);

            // Create project metadata
            const project = {
                id: this.generateProjectId(),
                name,
                type,
                description,
                path: projectPath,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: 'created',
                version: '1.0.0'
            };

            // Save project metadata
            await this.saveProjectMetadata(project);

            this.logger.info(`Project created successfully: ${projectPath}`);
            return project;

        } catch (error) {
            this.logger.error('Failed to create project', error);
            throw error;
        }
    }

    async loadTemplate(templateType) {
        const templatePath = path.join(this.templatesDir, `${templateType}.json`);
        
        if (await fs.pathExists(templatePath)) {
            return await fs.readJson(templatePath);
        }

        // Return default template
        return this.getDefaultTemplate(templateType);
    }

    getDefaultTemplate(templateType) {
        const baseTemplate = {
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

        // Add type-specific files
        switch (templateType) {
            case 'lwc':
                baseTemplate.files['force-app/main/default/lwc/exampleComponent/exampleComponent.js'] = this.getLwcComponentJs();
                baseTemplate.files['force-app/main/default/lwc/exampleComponent/exampleComponent.html'] = this.getLwcComponentHtml();
                baseTemplate.files['force-app/main/default/lwc/exampleComponent/exampleComponent.js-meta.xml'] = this.getLwcComponentMeta();
                break;
            case 'aura':
                baseTemplate.files['force-app/main/default/aura/exampleApp/exampleApp.app'] = this.getAuraApp();
                baseTemplate.files['force-app/main/default/aura/exampleApp/exampleApp.cmp'] = this.getAuraComponent();
                baseTemplate.files['force-app/main/default/aura/exampleApp/exampleApp.cmp-meta.xml'] = this.getAuraComponentMeta();
                break;
            case 'flow':
                baseTemplate.files['force-app/main/default/flows/exampleFlow.flow-meta.xml'] = this.getFlowMeta();
                break;
            case 'custom-object':
                baseTemplate.files['force-app/main/default/objects/CustomObject__c/CustomObject__c.object-meta.xml'] = this.getCustomObjectMeta();
                break;
        }

        return baseTemplate;
    }

    async createProjectStructure(projectPath, template) {
        // Create directories
        for (const [dirPath, files] of Object.entries(template.structure)) {
            const fullPath = path.join(projectPath, dirPath);
            await fs.ensureDir(fullPath);
            
            if (Array.isArray(files)) {
                for (const subDir of files) {
                    await fs.ensureDir(path.join(fullPath, subDir));
                }
            }
        }

        // Create files
        for (const [filePath, content] of Object.entries(template.files)) {
            const fullPath = path.join(projectPath, filePath);
            await fs.ensureDir(path.dirname(fullPath));
            await fs.writeFile(fullPath, content);
        }
    }

    async listProjects() {
        try {
            const projects = [];
            const entries = await fs.readdir(this.projectsDir, { withFileTypes: true });
            
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const projectPath = path.join(this.projectsDir, entry.name);
                    const metadataPath = path.join(projectPath, '.project.json');
                    
                    if (await fs.pathExists(metadataPath)) {
                        const metadata = await fs.readJson(metadataPath);
                        projects.push(metadata);
                    }
                }
            }
            
            return projects.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            
        } catch (error) {
            this.logger.error('Failed to list projects', error);
            return [];
        }
    }

    async getProject(projectId) {
        try {
            const projects = await this.listProjects();
            return projects.find(p => p.id === projectId);
        } catch (error) {
            this.logger.error('Failed to get project', error);
            throw error;
        }
    }

    async saveProjectMetadata(project) {
        const metadataPath = path.join(project.path, '.project.json');
        await fs.writeJson(metadataPath, project, { spaces: 2 });
    }

    generateProjectId() {
        return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Template file generators
    getLwcComponentJs() {
        return `import { LightningElement, track } from 'lwc';

export default class ExampleComponent extends LightningElement {
    @track message = 'Hello from LWC!';
    
    handleClick() {
        this.message = 'Button clicked!';
    }
}`;
    }

    getLwcComponentHtml() {
        return `<template>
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
</template>`;
    }

    getLwcComponentMeta() {
        return `<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <isExposed>true</isExposed>
    <targets>
        <target>lightning__AppPage</target>
        <target>lightning__RecordPage</target>
        <target>lightning__HomePage</target>
    </targets>
</LightningComponentBundle>`;
    }

    getAuraApp() {
        return `<aura:application>
    <c:exampleComponent />
</aura:application>`;
    }

    getAuraComponent() {
        return `<aura:component>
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
</aura:component>`;
    }

    getAuraComponentMeta() {
        return `<?xml version="1.0" encoding="UTF-8"?>
<AuraDefinitionBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>58.0</apiVersion>
    <description>Example Aura Component</description>
</AuraDefinitionBundle>`;
    }

    getFlowMeta() {
        return `<?xml version="1.0" encoding="UTF-8"?>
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
</Flow>`;
    }

    getCustomObjectMeta() {
        return `<?xml version="1.0" encoding="UTF-8"?>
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
</CustomObject>`;
    }
}

module.exports = { ProjectManager };




