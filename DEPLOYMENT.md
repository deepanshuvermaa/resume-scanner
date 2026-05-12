# Deployment — ResumeInsight

## Deploy to Railway (Recommended)

1. Push code to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub repo
3. Add environment variables:
   - `GROQ_API_KEY` (free at https://console.groq.com) OR `OPENAI_API_KEY`
   - `NODE_ENV=production`
   - `PORT=3000`
4. Railway auto-detects Node.js, runs `npm install` + `npm run build` + `npm start`
5. Get your `.railway.app` URL

## Local Development
```bash
cp .env.example .env
# Add GROQ_API_KEY to .env
npm install
npm run dev
# Open http://localhost:3000
```

## Why Not GitHub Pages?
This project has a Node.js/Express backend (API route for PDF parsing + AI). GitHub Pages only serves static files.

## Why Not cPanel?
cPanel shared hosting doesn't support persistent Node.js processes.
