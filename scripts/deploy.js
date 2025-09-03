#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function execCommand(command, description) {
  log(`\n${description}...`, 'cyan');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed successfully`, 'green');
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    process.exit(1);
  }
}

function checkEnvironmentVariables() {
  log('\nChecking environment variables...', 'cyan');
  
  const requiredVars = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
    'ADMIN_EMAILS',
    'NEXTAUTH_SECRET',
  ];
  
  const missing = requiredVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    log(`❌ Missing required environment variables: ${missing.join(', ')}`, 'red');
    log('Please set these variables before deploying.', 'yellow');
    process.exit(1);
  }
  
  log('✅ All required environment variables are set', 'green');
}

function checkFiles() {
  log('\nChecking required files...', 'cyan');
  
  const requiredFiles = [
    'vercel.json',
    'firebase.json',
    'firestore.rules',
    'storage.rules',
    'next.config.ts',
  ];
  
  const missing = requiredFiles.filter(file => !fs.existsSync(file));
  
  if (missing.length > 0) {
    log(`❌ Missing required files: ${missing.join(', ')}`, 'red');
    process.exit(1);
  }
  
  log('✅ All required files are present', 'green');
}

function runTests() {
  log('\nRunning tests...', 'cyan');
  try {
    execSync('npm run test:ci', { stdio: 'inherit' });
    log('✅ All tests passed', 'green');
  } catch (error) {
    log('❌ Tests failed', 'red');
    log('Please fix failing tests before deploying.', 'yellow');
    process.exit(1);
  }
}

function buildProject() {
  execCommand('npm run build', 'Building project');
}

function deployToVercel() {
  const environment = process.argv[2] || 'preview';
  
  if (environment === 'production') {
    log('\n🚀 Deploying to production...', 'magenta');
    execCommand('vercel --prod', 'Production deployment');
  } else {
    log('\n🚀 Deploying preview...', 'magenta');
    execCommand('vercel', 'Preview deployment');
  }
}

function deployFirebaseRules() {
  log('\nDeploying Firebase security rules...', 'cyan');
  try {
    execSync('firebase deploy --only firestore:rules,storage:rules', { stdio: 'inherit' });
    log('✅ Firebase rules deployed successfully', 'green');
  } catch (error) {
    log('⚠️  Firebase rules deployment failed (this is optional)', 'yellow');
    log('You may need to deploy rules manually from Firebase console', 'yellow');
  }
}

function main() {
  log('🚀 Starting deployment process for IAME Series Perú website', 'bright');
  
  // Pre-deployment checks
  checkFiles();
  checkEnvironmentVariables();
  
  // Run tests
  runTests();
  
  // Build project
  buildProject();
  
  // Deploy to Vercel
  deployToVercel();
  
  // Deploy Firebase rules (optional)
  deployFirebaseRules();
  
  log('\n🎉 Deployment completed successfully!', 'green');
  log('\nNext steps:', 'cyan');
  log('1. Verify the deployment in Vercel dashboard', 'reset');
  log('2. Test the live website functionality', 'reset');
  log('3. Check Firebase console for any issues', 'reset');
  log('4. Monitor performance and error logs', 'reset');
}

// Handle command line arguments
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  log('IAME Series Perú Deployment Script', 'bright');
  log('\nUsage:', 'cyan');
  log('  node scripts/deploy.js [environment]', 'reset');
  log('\nEnvironments:', 'cyan');
  log('  preview    Deploy to Vercel preview (default)', 'reset');
  log('  production Deploy to Vercel production', 'reset');
  log('\nOptions:', 'cyan');
  log('  --help, -h Show this help message', 'reset');
  process.exit(0);
}

// Run the deployment
main();