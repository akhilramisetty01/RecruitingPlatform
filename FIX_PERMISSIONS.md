# Quick Fix: Firebase Permission Errors

## Problem
You're seeing errors like:
- "Missing or insufficient permissions" when signing up
- "Missing or insufficient permissions" when getting user data

## Solution: Update Firestore Security Rules

### Step 1: Open Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project

### Step 2: Navigate to Firestore Rules
1. Click **Firestore Database** in the left sidebar
2. Click on the **Rules** tab (at the top)

### Step 3: Replace the Rules
Copy and paste these rules into the editor:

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
    
    // New Hire Approvals - authenticated users can create
    match /newHireApprovals/{document=**} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null;
      allow delete: if false;
    }
    
    // Time-Off Requests - authenticated users can create
    match /timeOffRequests/{document=**} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null;
      allow delete: if false;
    }
    
    // For development: allow all authenticated reads/writes
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 4: Publish the Rules
1. Click **Publish** button
2. Wait for confirmation that rules are published

### Step 5: Test
1. Refresh your browser
2. Try signing up or signing in again
3. The permission errors should be resolved!

## What These Rules Do

- **Users collection**: Allows users to create their own user document during signup and read/update it
- **Forms collections**: Allows authenticated users to create and read form submissions
- **Catch-all**: Allows authenticated users to read/write to other collections (for development)

## Important Notes

⚠️ **For Development Only**: These rules allow any authenticated user to read/write. Before going to production, you should:
- Add role-based access control
- Restrict read/write permissions based on user roles
- See `FIREBASE_SETUP.md` for production-ready rules

