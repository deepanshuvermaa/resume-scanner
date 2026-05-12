#!/bin/bash

# Resume Analyzer - Setup and Deployment Script
# This script automates the build and deployment process

set -e

echo "================================"
echo "Resume Analyzer - Setup Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js version: $(node --version)${NC}"
echo -e "${GREEN}✓ npm version: $(npm --version)${NC}"

# Step 1: Install dependencies
echo -e "\n${YELLOW}Step 1: Installing dependencies...${NC}"
npm install

# Step 2: Check for .env file
echo -e "\n${YELLOW}Step 2: Checking environment configuration...${NC}"
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ .env file not found${NC}"
    echo -e "${YELLOW}Creating .env from .env.example...${NC}"
    cp .env.example .env
    echo -e "${RED}⚠ Please edit .env with your API keys before running the application${NC}"
    echo ""
    echo "Edit the .env file with:"
    echo "  - OPENAI_API_KEY: Your OpenAI API key"
    echo "  - GROQ_API_KEY: Your Groq API key (recommended as primary)"
    echo ""
    exit 1
else
    echo -e "${GREEN}✓ .env file found${NC}"
    
    # Check if API keys are configured
    if grep -q "YOUR_OPENAI_API_KEY\|YOUR_GROQ_API_KEY" .env; then
        echo -e "${RED}✗ API keys in .env are not configured${NC}"
        echo -e "${YELLOW}Please update .env with your actual API keys${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ API keys appear to be configured${NC}"
fi

# Step 3: Lint TypeScript
echo -e "\n${YELLOW}Step 3: Type checking...${NC}"
npm run lint

# Step 4: Build the project
echo -e "\n${YELLOW}Step 4: Building production bundle...${NC}"
npm run build

if [ ! -d "dist" ]; then
    echo -e "${RED}✗ Build failed - dist folder not created${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build completed successfully${NC}"

# Step 5: Summary
echo -e "\n${GREEN}================================${NC}"
echo -e "${GREEN}Setup Completed Successfully!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "Next steps:"
echo ""
echo "1. Development Mode:"
echo "   npm run dev"
echo ""
echo "2. Production Mode (Local Testing):"
echo "   npm run serve-prod"
echo ""
echo "3. Deployment to cPanel:"
echo "   - Upload dist/ folder to your hosting"
echo "   - Configure Node.js in cPanel"
echo "   - Set environment variables (.env)"
echo "   - See DEPLOYMENT.md for detailed instructions"
echo ""
echo "API Configuration:"
echo "   - Primary: Groq (cheaper, ~$0.0005 per 1K tokens)"
echo "   - Fallback: OpenAI (higher quality, ~$0.015 per 1K tokens)"
echo ""
