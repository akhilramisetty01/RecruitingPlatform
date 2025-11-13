# Quick Start Guide - Firebase Integration

## 1. Create Firebase Project (5 minutes)

1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Enter project name → Continue → Create project
4. Wait for setup → Continue

## 2. Get Firebase Config (2 minutes)

1. In Firebase Console, click the **Web icon** (`</>`)
2. Register app: "Management Portal Web"
3. **Copy the config object** (looks like this):

```javascript
{
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
}
```

## 3. Create .env File (1 minute)

In your project root, create `.env`:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

**Replace with your actual values from Step 2!**

## 4. Enable Firestore (2 minutes)

1. Firebase Console → **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (for development)
4. Select location → **Enable**

## 5. Test It! (1 minute)

1. Restart your dev server: `npm run dev`
2. Go to HR & Payroll page
3. Click "New Hire Approval Form" or "Time-Off Request Form"
4. Fill out and submit
5. Check Firebase Console → Firestore Database to see your data!

## That's It! 🎉

Your forms are now connected to Firebase. All submissions will be saved in Firestore.

## Next Steps

- See `FIREBASE_SETUP.md` for detailed setup instructions
- Set up authentication for user management
- Configure security rules for production
- Set up email notifications

