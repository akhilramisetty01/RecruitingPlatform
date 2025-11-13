# Firebase Setup Guide

This guide will walk you through setting up Firebase for the Management Portal project.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter your project name (e.g., "management-portal")
4. Click **Continue**
5. (Optional) Enable Google Analytics - you can skip this or enable it
6. Click **Create project**
7. Wait for the project to be created, then click **Continue**

## Step 2: Register Your Web App

1. In your Firebase project dashboard, click the **Web icon** (`</>`) or **"Add app"** → **Web**
2. Register your app:
   - App nickname: "Management Portal Web"
   - (Optional) Check "Also set up Firebase Hosting"
   - Click **Register app**
3. **Copy the Firebase configuration object** - you'll need this in the next step

The config will look like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

## Step 3: Set Up Environment Variables

1. In your project root directory, create a `.env` file (if it doesn't exist)
2. Add your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

**Important**: 
- Replace the values with your actual Firebase config values
- Never commit `.env` to git (it's already in `.gitignore`)
- The `VITE_` prefix is required for Vite to expose these variables

## Step 4: Set Up Firestore Database

1. In Firebase Console, go to **Firestore Database** (in the left sidebar)
2. Click **"Create database"**
3. Choose **"Start in test mode"** (for development) or **"Start in production mode"** (for production)
   - **Test mode**: Allows read/write for 30 days, then you'll need security rules
   - **Production mode**: Requires security rules from the start
4. Select a location for your database (choose the closest to your users)
5. Click **Enable**

### Firestore Security Rules (Required)

After creating the database, go to **Rules** tab and update with these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - allow users to create and read their own document
    match /users/{userId} {
      allow create: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
    }
    
    // New Hire Approvals - authenticated users can create, execs can read/update
    match /newHireApprovals/{document=**} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null;
      allow delete: if false;
    }
    
    // Time-Off Requests - authenticated users can create, execs can read/update
    match /timeOffRequests/{document=**} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null;
      allow delete: if false;
    }
    
    // For development: allow all authenticated reads/writes
    // TODO: Update with proper role-based rules for production
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Important**: These rules allow any authenticated user to read/write. Update them for production with proper role-based access control.

**Note**: For initial development, you can use test mode. Update security rules before going to production.

## Step 5: Set Up Firebase Authentication (Optional but Recommended)

1. In Firebase Console, go to **Authentication**
2. Click **"Get started"**
3. Go to **Sign-in method** tab
4. Enable authentication providers you want to use:
   - **Email/Password**: Click → Enable → Save
   - **Google**: Click → Enable → Add project support email → Save
   - Add others as needed

## Step 6: Set Up Firebase Storage (For File Uploads)

1. In Firebase Console, go to **Storage**
2. Click **"Get started"**
3. Start in **test mode** (for development) or set up security rules
4. Choose a location (same as Firestore is recommended)
5. Click **Done**

### Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /resumes/{userId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Step 7: Verify Your Setup

1. Make sure your `.env` file is in the project root
2. Restart your development server:
   ```bash
   npm run dev
   ```
3. Check the browser console for any Firebase errors
4. Try submitting a test form to verify Firestore connection

## Step 8: View Your Data

1. Go to Firebase Console → **Firestore Database**
2. You should see collections created when forms are submitted:
   - `newHireApprovals`
   - `timeOffRequests`
3. Click on a collection to view submitted documents

## Troubleshooting

### "Firebase: Error (auth/api-key-not-valid)"
- Check that your `.env` file has the correct API key
- Make sure environment variables start with `VITE_`
- Restart your dev server after changing `.env`

### "Firebase: Error (permission-denied)"
- Check Firestore security rules
- Make sure you're authenticated (if rules require auth)
- For development, you can temporarily use test mode rules

### "Module not found" errors
- Run `npm install` to ensure Firebase packages are installed
- Check that `firebase` is in your `package.json` dependencies

## Next Steps

- Set up proper authentication for users
- Configure email notifications (using Cloud Functions or a service like SendGrid)
- Set up role-based access control
- Configure production security rules
- Set up Firebase Hosting for deployment

## Production Checklist

Before deploying to production:

- [ ] Update Firestore security rules
- [ ] Update Storage security rules
- [ ] Set up proper authentication
- [ ] Configure environment variables in your hosting platform
- [ ] Set up Firebase Hosting or configure your deployment platform
- [ ] Enable Firebase App Check for additional security
- [ ] Set up monitoring and alerts

