import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Firebase configuration
// Validate that all required environment variables are set
const requiredEnvVars = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check for missing or placeholder values
const missingVars = [];
const envVarMap = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID'
};

Object.entries(requiredEnvVars).forEach(([key, value]) => {
  if (!value || value.includes('your-') || value === 'your-api-key') {
    missingVars.push(envVarMap[key]);
  }
});

if (missingVars.length > 0) {
  const errorMessage = `
❌ Firebase Configuration Error

Missing or invalid Firebase environment variables:
${missingVars.map(v => `  - ${v}`).join('\n')}

Please set these environment variables:
1. For local development: Create a .env file in the project root
2. For deployment: Configure GitHub Secrets (see DEPLOYMENT.md)

Example .env file:
VITE_FIREBASE_API_KEY=your-actual-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

Get your Firebase config from: https://console.firebase.google.com/
  `.trim();
  
  throw new Error(errorMessage);
}

const firebaseConfig = {
  apiKey: requiredEnvVars.apiKey,
  authDomain: requiredEnvVars.authDomain,
  projectId: requiredEnvVars.projectId,
  storageBucket: requiredEnvVars.storageBucket,
  messagingSenderId: requiredEnvVars.messagingSenderId,
  appId: requiredEnvVars.appId
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
// Initialize storage with explicit bucket URL to ensure proper configuration
// Handle both formats: with or without gs:// prefix
const bucketUrl = requiredEnvVars.storageBucket.startsWith('gs://') 
  ? requiredEnvVars.storageBucket 
  : `gs://${requiredEnvVars.storageBucket}`;
export const storage = getStorage(app, bucketUrl);

export default app;

