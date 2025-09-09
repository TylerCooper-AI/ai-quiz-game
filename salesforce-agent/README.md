# Salesforce Agent

An AI-powered Salesforce development agent that helps you build, deploy, and manage Salesforce solutions with GitHub integration and persistent authentication.

## 🚀 Features

- **🤖 AI-Powered Development**: Intelligent assistance for Salesforce development
- **🚀 Automated Deployment**: Deploy to Salesforce orgs with one click
- **📦 Project Templates**: Pre-built templates for LWC, Aura, Flows, and more
- **🔐 Secure Authentication**: Persistent credential storage with encryption
- **🌐 GitHub Integration**: Automatic version control and collaboration
- **📊 Real-time Monitoring**: Live deployment status and progress tracking
- **🎯 Web Dashboard**: Beautiful, responsive web interface
- **⚡ Fast Setup**: Get started in minutes with automated setup

## 🏗️ Architecture

```
salesforce-agent/
├── src/                    # Core application
│   ├── auth/              # Authentication & credential management
│   ├── salesforce/        # Salesforce CLI integration
│   ├── github/            # GitHub API integration
│   ├── project/           # Project management & templates
│   ├── deployment/        # Deployment orchestration
│   ├── websocket/         # Real-time communication
│   └── utils/             # Utilities & logging
├── frontend/              # Web interface
├── projects/              # Generated projects
├── deployments/           # Deployment history
├── logs/                  # Application logs
└── config/                # Configuration files
```

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)
- **Salesforce CLI** - [Install](https://developer.salesforce.com/tools/sfdxcli) (optional but recommended)
- **GitHub Account** - For version control integration

### Installation

1. **Clone and Setup**
   ```bash
   git clone <your-repo-url>
   cd salesforce-agent
   npm run setup
   ```

2. **Configure Environment**
   ```bash
   cp env.example .env
   # Edit .env with your settings
   ```

3. **Start the Agent**
   ```bash
   npm start
   ```

4. **Open Dashboard**
   Open http://localhost:3000 in your browser

## 📖 Usage

### Creating a Project

1. Open the dashboard at http://localhost:3000
2. Click "New Project" or navigate to Projects
3. Select project type:
   - **Standard**: Basic Salesforce project
   - **LWC**: Lightning Web Component
   - **Aura**: Aura Component
   - **Flow**: Salesforce Flow
   - **Custom Object**: Custom Object with fields
4. Enter project details and click "Create Project"

### Deploying to Salesforce

1. **Authenticate** with Salesforce in Settings
2. **Select a project** from the Projects page
3. **Click "Deploy"** and choose target org
4. **Configure options** (test level, etc.)
5. **Monitor progress** in real-time

### GitHub Integration

1. **Connect GitHub** in Settings with a Personal Access Token
2. **Projects are automatically synced** to GitHub repositories
3. **Version control** is handled automatically
4. **Collaborate** with team members through GitHub

## 🔧 Configuration

### Environment Variables

Edit `.env` file to configure:

```bash
# Salesforce Configuration
SF_LOGIN_URL=https://login.salesforce.com
SF_SANDBOX_URL=https://test.salesforce.com

# GitHub Configuration
GITHUB_TOKEN=your_github_token_here
GITHUB_USERNAME=your_username_here

# Agent Configuration
AGENT_NAME=Salesforce Agent
DEFAULT_SANDBOX_NAME=dev-sandbox
MAX_CONCURRENT_DEPLOYMENTS=3

# Security
JWT_SECRET=your_jwt_secret_here
ENCRYPTION_KEY=your_encryption_key_here

# Features
ENABLE_AI_SUGGESTIONS=true
ENABLE_AUTO_DEPLOYMENT=false
ENABLE_GITHUB_INTEGRATION=true
```

### GitHub Token Setup

1. Go to [GitHub Settings > Personal Access Tokens](https://github.com/settings/tokens)
2. Click "Generate new token"
3. Select scopes: `repo`, `workflow`, `write:packages`
4. Copy the token and add to `.env` file

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start with auto-reload
npm start           # Start production server
npm run build       # Build for production

# Setup & Maintenance
npm run setup       # Initial setup
npm run deploy      # Deploy to production

# Quality
npm test            # Run tests
npm run lint        # Lint code
```

### Project Structure

- **Authentication**: Secure credential storage using keytar and encryption
- **Salesforce Integration**: Full SF CLI integration with org management
- **GitHub Integration**: Automatic repository creation and syncing
- **Project Management**: Template-based project generation
- **Deployment**: Orchestrated deployment with real-time monitoring
- **Web Interface**: Modern, responsive dashboard

## 🔐 Security

- **Encrypted Storage**: All credentials encrypted at rest
- **Keychain Integration**: Uses system keychain for secure storage
- **JWT Authentication**: Secure API authentication
- **Environment Variables**: Sensitive data in environment variables
- **HTTPS Ready**: Production-ready with SSL support

## 📊 Monitoring

- **Real-time Updates**: WebSocket-based live updates
- **Deployment Tracking**: Complete deployment history
- **Error Logging**: Comprehensive error tracking
- **Performance Metrics**: Built-in performance monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open an issue on GitHub for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions and ideas

## 🎯 Roadmap

- [ ] **AI Code Generation**: GPT-powered code suggestions
- [ ] **Advanced Templates**: More project templates and scaffolding
- [ ] **Team Collaboration**: Multi-user support and permissions
- [ ] **CI/CD Integration**: GitHub Actions and deployment pipelines
- [ ] **Advanced Monitoring**: Detailed analytics and reporting
- [ ] **Plugin System**: Extensible architecture for custom features

## 🙏 Acknowledgments

- **Salesforce CLI** - For the amazing developer tools
- **GitHub API** - For seamless version control integration
- **Node.js Community** - For the excellent ecosystem
- **Open Source Contributors** - For the libraries that make this possible

---

**Built with ❤️ for the Salesforce developer community**




