const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// Load .env locally if present (Vercel injects env vars directly into process.env)
const envPath = path.join(rootDir, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

const API_BASE_URL = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'https://callondemand-backend.onrender.com'
).replace(/\/+$/, '');

const DEMO_MODE = String(process.env.DEMO_MODE ?? process.env.NEXT_PUBLIC_DEMO_MODE ?? 'true').toLowerCase() !== 'false';

const PUBLIC_CONFIG = {
  DEMO_MODE,
  API_BASE_URL,
  BACKEND_URL: API_BASE_URL,
  FIREBASE: {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  },
  CLOUDINARY: {
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '',
    uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '',
  },
  PAYSTACK_PUBLIC_KEY: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
};

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// Clean & rebuild dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

copyRecursive(path.join(rootDir, 'index.html'), path.join(distDir, 'index.html'));
copyRecursive(path.join(rootDir, 'styles.css'), path.join(distDir, 'styles.css'));
copyRecursive(path.join(rootDir, 'js'), path.join(distDir, 'js'));
copyRecursive(path.join(rootDir, 'assets'), path.join(distDir, 'assets'));

// Generate static config.js from Vercel / local env vars
fs.writeFileSync(
  path.join(distDir, 'config.js'),
  `window.COD_CONFIG = ${JSON.stringify(PUBLIC_CONFIG, null, 2)};\n`,
  'utf8'
);

console.log('✅ Built callondemand-web → dist/');
console.log(`🔗 API_BASE_URL: ${PUBLIC_CONFIG.API_BASE_URL}`);
console.log(`🔥 Firebase Project: ${PUBLIC_CONFIG.FIREBASE.projectId || 'not set'}`);
