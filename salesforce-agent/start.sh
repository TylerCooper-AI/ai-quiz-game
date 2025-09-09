#!/bin/bash

# Salesforce Agent Startup Script
echo "🚀 Starting Salesforce Agent..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Please run this script from the salesforce-agent directory."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if .env exists, if not copy from example
if [ ! -f ".env" ]; then
    echo "⚙️  Setting up environment configuration..."
    cp env.example .env
    echo "✅ Created .env file. Please edit it with your settings."
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p projects deployments logs temp config frontend/dist src/templates

# Start the application
echo "🎯 Starting Salesforce Agent..."
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    Salesforce Agent                          ║"
echo "║                                                              ║"
echo "║  🌐 Dashboard: http://localhost:3000                        ║"
echo "║  📊 API: http://localhost:3000/api/health                   ║"
echo "║                                                              ║"
echo "║  Ready to build and deploy Salesforce solutions! 🎯         ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

npm start




