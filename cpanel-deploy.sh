#!/bin/bash

# Resume Analyzer - cPanel Deployment Helper
# This script prepares the application for deployment on cPanel

echo "================================"
echo "cPanel Deployment Preparation"
echo "================================"
echo ""

# Ensure dist exists
if [ ! -d "dist" ]; then
    echo "Building production bundle..."
    npm run build
    if [ ! -d "dist" ]; then
        echo "ERROR: Build failed"
        exit 1
    fi
fi

echo "✓ Production bundle ready"
echo ""

# Create deployment package
echo "Creating deployment package..."

# Create a temporary directory for the package
DEPLOY_DIR="resume-analyzer-deploy-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DEPLOY_DIR"

# Copy necessary files
echo "  - Copying dist folder..."
cp -r dist "$DEPLOY_DIR/"

echo "  - Copying server configuration..."
cp server.ts "$DEPLOY_DIR/"
cp package.json "$DEPLOY_DIR/"
cp package-lock.json "$DEPLOY_DIR/" 2>/dev/null || true

echo "  - Copying configuration files..."
cp .env.example "$DEPLOY_DIR/"
cp .env.template "$DEPLOY_DIR/" 2>/dev/null || true
cp tsconfig.json "$DEPLOY_DIR/" 2>/dev/null || true

echo "  - Copying documentation..."
cp README.md "$DEPLOY_DIR/" 2>/dev/null || true
cp DEPLOYMENT.md "$DEPLOY_DIR/" 2>/dev/null || true

# Create a .cPanel_helper file with instructions
cat > "$DEPLOY_DIR/.CPANEL_SETUP.txt" << 'EOF'
RESUME ANALYZER - cPANEL SETUP INSTRUCTIONS
============================================

Step 1: Upload Files
- Upload all files from this folder to: public_html/resume-analyzer/

Step 2: Configure .env
- Copy .env.example or .env.template to .env
- Edit .env with your actual API keys:
  - GROQ_API_KEY (recommended, primary)
  - OPENAI_API_KEY (optional, fallback)

Step 3: Install Dependencies
Via cPanel Terminal:
  cd ~/public_html/resume-analyzer
  npm install --production

Step 4: Create Node.js App in cPanel
1. Go to: cPanel > Node.js Manager
2. Create New Application
   - Node.js Version: 18.x or higher
   - Application Root: resume-analyzer
   - Application Startup File: server.ts
   - Application URL: Your domain

Step 5: Set Environment Variables
In Node.js Manager > Actions > Edit:
- PORT: 3000
- NODE_ENV: production
- GROQ_API_KEY: [your key]
- OPENAI_API_KEY: [your key]

Step 6: Start Application
Click "Start App" in cPanel Node.js Manager

Step 7: Test
curl https://yourdomain.com/api/scan -F "file=@resume.pdf" -F "role=Developer"

For detailed instructions, see DEPLOYMENT.md
EOF

# Create a setup script for cPanel
cat > "$DEPLOY_DIR/cpanel-setup.sh" << 'EOF'
#!/bin/bash
# Run this on cPanel after uploading files

echo "Installing dependencies..."
npm install --production

echo ""
echo "Setup complete!"
echo ""
echo "NEXT STEPS:"
echo "1. Edit .env with your API keys"
echo "2. Go to cPanel Node.js Manager"
echo "3. Create new Node.js application"
echo "4. Set environment variables from .env"
echo "5. Start the application"
EOF

chmod +x "$DEPLOY_DIR/cpanel-setup.sh"

# Create tar.gz package
echo ""
echo "Creating compressed package..."
tar -czf "${DEPLOY_DIR}.tar.gz" "$DEPLOY_DIR"

echo "✓ Deployment package created: ${DEPLOY_DIR}.tar.gz"
echo ""
echo "Package contents:"
du -sh "$DEPLOY_DIR"/*
echo ""

echo "================================"
echo "Ready for cPanel Deployment"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Download or upload ${DEPLOY_DIR}.tar.gz to cPanel"
echo "2. Extract the archive in public_html"
echo "3. Follow instructions in .CPANEL_SETUP.txt"
echo "4. See DEPLOYMENT.md for detailed guide"
echo ""
echo "Quick Summary:"
echo "  - Primary AI Provider: Groq (costs $0.0005 per 1K tokens)"
echo "  - Fallback Provider: OpenAI (costs $0.015 per 1K tokens)"
echo "  - Make sure .env has at least one API key"
echo "  - Use NODE_ENV=production for best performance"
echo ""
