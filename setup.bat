@echo off
REM Resume Analyzer - Setup and Deployment Script for Windows
REM This script automates the build and deployment process

setlocal enabledelayedexpansion

echo.
echo ================================
echo Resume Analyzer - Setup Script
echo ================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js first.
    echo Visit: https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo [SUCCESS] Node.js version: %NODE_VERSION%
echo [SUCCESS] npm version: %NPM_VERSION%

REM Step 1: Install dependencies
echo.
echo [STEP 1] Installing dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed
    exit /b 1
)

REM Step 2: Check for .env file
echo.
echo [STEP 2] Checking environment configuration...
if not exist .env (
    echo [WARNING] .env file not found
    echo [INFO] Creating .env from .env.example...
    copy .env.example .env
    echo.
    echo [ERROR] Please edit .env with your API keys before running the application
    echo.
    echo Edit the .env file with:
    echo   - OPENAI_API_KEY: Your OpenAI API key
    echo   - GROQ_API_KEY: Your Groq API key (recommended as primary)
    echo.
    echo You can edit .env with: notepad .env
    exit /b 1
) else (
    echo [SUCCESS] .env file found
    
    REM Check if placeholder values exist
    findstr /I "YOUR_OPENAI_API_KEY YOUR_GROQ_API_KEY" .env >nul
    if not errorlevel 1 (
        echo [ERROR] API keys in .env are not configured (still using placeholder values)
        echo [INFO] Please update .env with your actual API keys
        echo Edit with: notepad .env
        exit /b 1
    )
    echo [SUCCESS] API keys appear to be configured
)

REM Step 3: Lint TypeScript
echo.
echo [STEP 3] Type checking...
call npm run lint
if errorlevel 1 (
    echo [ERROR] Type checking failed
    exit /b 1
)

REM Step 4: Build the project
echo.
echo [STEP 4] Building production bundle...
call npm run build
if errorlevel 1 (
    echo [ERROR] Build failed
    exit /b 1
)

if not exist dist (
    echo [ERROR] Build failed - dist folder not created
    exit /b 1
)

echo [SUCCESS] Build completed successfully

REM Step 5: Summary
echo.
echo ================================
echo [SUCCESS] Setup Completed!
echo ================================
echo.
echo Next steps:
echo.
echo 1. Development Mode:
echo    npm run dev
echo.
echo 2. Production Mode (Local Testing):
echo    npm run serve-prod
echo.
echo 3. Deployment to cPanel:
echo    - Upload dist\ folder to your hosting
echo    - Configure Node.js in cPanel
echo    - Set environment variables (.env)
echo    - See DEPLOYMENT.md for detailed instructions
echo.
echo API Configuration:
echo    - Primary: Groq (cheaper, ~$0.0005 per 1K tokens)
echo    - Fallback: OpenAI (higher quality, ~$0.015 per 1K tokens)
echo.
echo Documentation:
echo    - DEPLOYMENT.md: Full cPanel deployment guide
echo    - README.md: Project documentation
echo.
pause
