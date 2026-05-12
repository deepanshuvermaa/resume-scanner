<div align="center">
<img width="1200" height="475" alt="Resume Analyzer" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Resume Analyzer - AI-Powered Resume Evaluation

An intelligent resume scanning tool that uses AI to analyze resumes against job requirements and provide actionable feedback.

## Features

- 📄 **Multiple Format Support**: PDF and TXT resume uploads
- 🤖 **Dual AI Provider Support**: OpenAI (high quality) or Groq (cost-efficient)
- 📊 **Comprehensive Analysis**: ATS scoring, keyword detection, formatting issues
- ⚡ **Smart Fallback**: Automatically uses Groq if available, falls back to OpenAI
- 🔒 **Secure**: API keys managed via environment variables
- 🚀 **Production Ready**: Optimized build configuration for cPanel deployment

## Quick Start

### Prerequisites
- Node.js 18+ 
- Either OpenAI API key OR Groq API key (or both)

### Installation

```bash
# Clone and install
npm install

# Configure API keys
cp .env.example .env
# Edit .env with your API keys

# Verify setup
npm run lint

# Build for production
npm run build

# Run in development
npm run dev

# Run in production
npm run serve-prod
```

## API Keys Setup

### Option 1: Groq (Recommended - Cheaper & Faster)

1. Create account: https://console.groq.com
2. Get API key: https://console.groq.com/keys
3. Add to `.env`:
   ```env
   GROQ_API_KEY=your_groq_key_here
   ```

**Benefits:**
- Cost: ~$0.0005 per 1K tokens (97% cheaper than OpenAI)
- Speed: Extremely fast inference
- Quality: Good enough for resume analysis

### Option 2: OpenAI (Fallback Provider)

1. Create account: https://platform.openai.com
2. Get API key: https://platform.openai.com/api-keys
3. Add to `.env`:
   ```env
   OPENAI_API_KEY=your_openai_key_here
   ```

**Benefits:**
- Model: GPT-4o (highest quality)
- Strict JSON schema validation
- Best for critical decisions

### Hybrid Setup (Recommended)
```env
GROQ_API_KEY=your_groq_key_here        # Primary (saves 97% in costs)
OPENAI_API_KEY=your_openai_key_here    # Fallback (if Groq unavailable)
PORT=3000
NODE_ENV=development
```

The system will use Groq as primary and automatically fallback to OpenAI if needed.

## Deployment

### Automated Setup
```bash
chmod +x setup.sh
./setup.sh
```

### Manual Deployment to cPanel

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive cPanel deployment instructions including:
- File upload methods (FTP, Git, SSH)
- Node.js application setup
- Environment variable configuration
- Security best practices
- Troubleshooting guide

**Quick Summary:**
1. Run `npm run build` locally
2. Upload `dist/` folder to cPanel public_html
3. Configure Node.js application in cPanel
4. Set environment variables (API keys, NODE_ENV=production)
5. Restart application

## Usage

### API Endpoint

```bash
POST /api/scan
Content-Type: multipart/form-data

file: <PDF or TXT resume>
role: <Target job position, e.g., "Senior React Developer">
```

### Example Request

```bash
curl -X POST http://localhost:3000/api/scan \
  -F "file=@resume.pdf" \
  -F "role=Senior Software Engineer"
```

### Response Example

```json
{
  "atsScore": 78,
  "missingKeywords": ["Kubernetes", "Docker", "GraphQL"],
  "weakActionVerbs": ["Responsible for", "Worked with"],
  "formattingIssues": ["Inconsistent date formatting"],
  "sectionBreakdown": {
    "Summary": "Generic, lacks metrics",
    "Experience": "Good structure but missing quantifiable results",
    "Skills": "Missing modern tech stack",
    "Education": "Well documented"
  },
  "prioritizedFixes": [
    "Add quantifiable metrics to all achievements",
    "Include containerization and orchestration experience",
    "Update skill section with current frameworks"
  ]
}
```

## Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build optimized production bundle
npm run serve-prod   # Test production build locally
npm run preview      # Preview production build
npm run clean        # Remove dist folder
npm run lint         # Type checking
npm run deploy       # Full build and serve (cPanel ready)
```

## Project Structure

```
├── src/
│   ├── App.tsx           # Main React component
│   ├── main.tsx          # React entry point
│   └── index.css         # Global styles
├── server.ts             # Express server with API routes
├── vite.config.ts        # Vite build configuration
├── tsconfig.json         # TypeScript configuration
├── package.json          # Dependencies and scripts
├── .env.example          # Environment variables template
├── DEPLOYMENT.md         # cPanel deployment guide
└── dist/                 # Production build (after build)
```

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Vite
- **Backend**: Express, Node.js
- **AI**: OpenAI (GPT-4o) + Groq (Mixtral-8x7b)
- **File Processing**: pdf-parse for PDF extraction
- **Development**: TSX, Vite for hot reload

## Cost Estimation

### Groq (Primary)
- ~500 tokens per analysis
- Cost: $0.0005 per 1K tokens
- **100 scans = ~$0.025**

### OpenAI (Fallback)
- ~500 tokens per analysis
- Cost: $0.015 per 1K tokens
- **100 scans = ~$0.75**

**Using Groq saves ~97% in token costs!**

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| OPENAI_API_KEY | No* | - | OpenAI API key |
| GROQ_API_KEY | No* | - | Groq API key |
| PORT | No | 3000 | Server port |
| NODE_ENV | No | development | Environment mode |

*At least one API key is required. Groq is used if both are provided.

## Security

- ✅ API keys stored in `.env` (never committed)
- ✅ `.gitignore` prevents accidental key exposure
- ✅ Production build removes console logs
- ✅ Environment variables for key management
- ✅ HTTPS recommended for production

## Troubleshooting

### "API key is not configured" Error
- Check `.env` file exists
- Verify API keys are not placeholder values
- Ensure cPanel environment variables match `.env`

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port Already in Use
```bash
# Use different port
PORT=3001 npm run serve-prod
```

### Module Not Found
- Run `npm install`
- Check all dependencies in package.json are installed
- Try `npm run lint` to identify issues

## Support & Documentation

- 📖 [Full Deployment Guide](./DEPLOYMENT.md)
- 🔧 [Troubleshooting Guide](./DEPLOYMENT.md#troubleshooting)
- 🚀 [API Usage Information](./DEPLOYMENT.md#api-usage-information)

## License

MIT