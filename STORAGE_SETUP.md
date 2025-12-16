# Firebase Storage Setup Guide

## Issue: CORS Error When Uploading Files

If you're seeing a CORS error when trying to upload files, you need to configure Firebase Storage security rules.

## Quick Fix

### Step 1: Deploy Storage Rules

The `storage.rules` file has been created in your project root. Deploy it using Firebase CLI:

```bash
firebase deploy --only storage
```

If you don't have Firebase CLI installed:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only storage
```

### Step 2: Alternative - Set Rules in Firebase Console

If you prefer using the Firebase Console:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Storage** → **Rules** tab
4. Copy and paste the following rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Handbooks - authenticated users can read, only authenticated users can write
    match /handbooks/{fileName} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
      allow delete: if isAuthenticated();
    }
    
    // Templates - authenticated users can read, only authenticated users can write
    match /templates/{fileName} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
      allow delete: if isAuthenticated();
    }
    
    // Default: deny all other access
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

5. Click **Publish**

## File Name Sanitization

The upload function now automatically sanitizes file names to remove special characters (like `&`, `<`, `>`, etc.) that can cause issues. The original file name is preserved in Firestore for display purposes.

## Testing

After deploying the rules:

1. Make sure you're logged in
2. Try uploading a handbook document again
3. The CORS error should be resolved

## Troubleshooting

### Still seeing CORS errors?

1. **Check authentication**: Make sure you're logged in
2. **Verify rules deployed**: Check Firebase Console → Storage → Rules to confirm rules are published
3. **Check browser console**: Look for more detailed error messages
4. **Clear browser cache**: Sometimes cached rules can cause issues

### Want stricter admin-only access?

The current rules allow any authenticated user to upload. To restrict to admins only, you have two options:

**Option 1**: Check admin status in your app code (already implemented - the UI only shows upload for admins)

**Option 2**: Use Firestore-based rules (more complex, requires additional setup):

```javascript
function getUserRole() {
  return firestore.get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
}

match /handbooks/{fileName} {
  allow read: if isAuthenticated();
  allow write: if isAuthenticated() && getUserRole() == 'admin';
}
```

Note: Option 2 requires that your Firestore security rules allow reading the users collection.

