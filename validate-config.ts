#!/usr/bin/env node

/**
 * Configuration Validator
 * Checks if .env is properly configured before running the app
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';

const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
};

function log(type: 'error' | 'success' | 'warning' | 'info', message: string) {
  const color = {
    error: colors.red,
    success: colors.green,
    warning: colors.yellow,
    info: colors.blue,
  }[type];

  const icon = {
    error: '✗',
    success: '✓',
    warning: '⚠',
    info: 'ℹ',
  }[type];

  console.log(`${color}${icon} ${message}${colors.reset}`);
}

function validateConfig() {
  console.log('\n' + '='.repeat(50));
  console.log('Resume Analyzer - Configuration Check');
  console.log('='.repeat(50) + '\n');

  let hasErrors = false;

  // Check .env file exists
  if (!fs.existsSync('.env')) {
    log('warning', '.env file not found - using environment variables');
    if (!fs.existsSync('.env.example')) {
      log('warning', 'Create .env file from .env.example or .env.template');
    }
  } else {
    log('success', '.env file found');
  }

  // Check API Keys
  const openaiKey = (globalThis as any).process.env.OPENAI_API_KEY;
  const groqKey = (globalThis as any).process.env.GROQ_API_KEY;

  const hasValidOpenAI = openaiKey && openaiKey !== 'YOUR_OPENAI_API_KEY';
  const hasValidGroq = groqKey && groqKey !== 'YOUR_GROQ_API_KEY';

  if (!hasValidOpenAI && !hasValidGroq) {
    log('error', 'No valid API keys configured!');
    log('error', 'You must set either OPENAI_API_KEY or GROQ_API_KEY in .env');
    hasErrors = true;
  }

  if (hasValidOpenAI) {
    log('success', `OpenAI API key configured (${openaiKey?.substring(0, 10)}...)`);
  } else {
    log('warning', 'OpenAI API key not configured');
  }

  if (hasValidGroq) {
    log('success', `Groq API key configured (${groqKey?.substring(0, 10)}...)`);
  } else {
    log('warning', 'Groq API key not configured');
  }

  // Determine which provider will be used
  if (hasValidGroq && hasValidOpenAI) {
    log('info', 'Both providers configured - using Groq (primary), OpenAI (fallback)');
  } else if (hasValidGroq) {
    log('info', 'Using Groq provider (cheaper, ~$0.0005 per 1K tokens)');
  } else if (hasValidOpenAI) {
    log('info', 'Using OpenAI provider (~$0.015 per 1K tokens)');
  }

  // Check other configuration
  const port = (globalThis as any).process.env.PORT || 3000;
  const nodeEnv = (globalThis as any).process.env.NODE_ENV || 'development';

  log('success', `Port: ${port}`);
  log('success', `Environment: ${nodeEnv}`);

  if (nodeEnv === 'production') {
    log('success', 'Production mode enabled');
  } else {
    log('info', 'Development mode - enable production mode for cPanel deployment');
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  if (hasErrors) {
    log('error', 'Configuration check FAILED');
    console.log('\nTo fix:');
    console.log('1. Create or edit .env file');
    console.log('2. Add GROQ_API_KEY or OPENAI_API_KEY');
    console.log('3. Get keys from:');
    console.log('   - Groq: https://console.groq.com/keys');
    console.log('   - OpenAI: https://platform.openai.com/api-keys');
    (globalThis as any).process.exit(1);
  } else {
    log('success', 'Configuration check PASSED');
    console.log('\nApplication is ready to start!');
    console.log('Run: npm run dev (development) or npm run serve-prod (production)');
  }
  console.log('='.repeat(50) + '\n');
}

validateConfig();
