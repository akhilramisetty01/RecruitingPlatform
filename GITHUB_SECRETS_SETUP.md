# Quick Guide: Setting Up GitHub Secrets

## Yes, Each Variable is a Separate Secret

You need to create **7 separate secrets** in GitHub. Here's exactly what to do:

## Step-by-Step Instructions

1. **Go to your GitHub repository**
2. **Click**: Settings → Secrets and variables → Actions
3. **Click**: "New repository secret" button
4. **Repeat for each secret below** (create 7 total secrets)

## The 7 Secrets You Need

### Secret 1: `VITE_FIREBASE_API_KEY`
- **Value**: Your Firebase API key (starts with `AIzaSy...`)
- **Where to find**: Firebase Console → Project Settings → General → Your apps → Web app config

### Secret 2: `VITE_FIREBASE_AUTH_DOMAIN`
- **Value**: Your auth domain (e.g., `your-project.firebaseapp.com`)
- **Where to find**: Same as above

### Secret 3: `VITE_FIREBASE_PROJECT_ID`
- **Value**: Your project ID (e.g., `your-project-id`)
- **Where to find**: Same as above, or in Firebase Console URL

### Secret 4: `VITE_FIREBASE_STORAGE_BUCKET`
- **Value**: Your storage bucket (e.g., `your-project.appspot.com`)
- **Where to find**: Same as above

### Secret 5: `VITE_FIREBASE_MESSAGING_SENDER_ID`
- **Value**: Your messaging sender ID (e.g., `123456789`)
- **Where to find**: Same as above

### Secret 6: `VITE_FIREBASE_APP_ID`
- **Value**: Your app ID (e.g., `1:123456789:web:abcdef`)
- **Where to find**: Same as above

### Secret 7: `FIREBASE_SERVICE_ACCOUNT`
- **Value**: The entire JSON content from your service account key file
- **Where to find**: 
  1. Firebase Console → Project Settings → Service accounts
  2. Click "Generate new private key"
  3. Download the JSON file
  4. Open the file and copy the **entire JSON content** (everything between `{` and `}`)
  5. Paste the entire JSON as the secret value

## Quick Copy-Paste Checklist

When you click "New repository secret" for each one:

```
Secret Name: VITE_FIREBASE_API_KEY
Secret Value: [paste your API key]

Secret Name: VITE_FIREBASE_AUTH_DOMAIN
Secret Value: [paste your auth domain]

Secret Name: VITE_FIREBASE_PROJECT_ID
Secret Name: [paste your project ID]

Secret Name: VITE_FIREBASE_STORAGE_BUCKET
Secret Value: [paste your storage bucket]

Secret Name: VITE_FIREBASE_MESSAGING_SENDER_ID
Secret Value: [paste your messaging sender ID]

Secret Name: VITE_FIREBASE_APP_ID
Secret Value: [paste your app ID]

Secret Name: FIREBASE_SERVICE_ACCOUNT
Secret Value: [paste entire JSON content]
```

## Verify You Have All 7

After creating all secrets, you should see this list in GitHub:
- ✅ VITE_FIREBASE_API_KEY
- ✅ VITE_FIREBASE_AUTH_DOMAIN
- ✅ VITE_FIREBASE_PROJECT_ID
- ✅ VITE_FIREBASE_STORAGE_BUCKET
- ✅ VITE_FIREBASE_MESSAGING_SENDER_ID
- ✅ VITE_FIREBASE_APP_ID
- ✅ FIREBASE_SERVICE_ACCOUNT

## Why Separate Secrets?

- **Security**: Each secret can have different access controls
- **Flexibility**: Easy to update individual values
- **Clarity**: Clear what each value represents
- **Best Practice**: Standard approach for CI/CD pipelines

## After Setting Up Secrets

1. Go to the **Actions** tab in your GitHub repository
2. Find the failed deployment workflow
3. Click **Re-run all jobs** (or push a new commit to trigger a new deployment)
4. The deployment should now work! ✅

## Troubleshooting

**"Secret not found" error?**
- Double-check the secret name matches exactly (case-sensitive!)
- Make sure you're in the right repository
- Verify the secret was created (Settings → Secrets and variables → Actions)

**Still getting API key errors?**
- Verify the API key value doesn't have extra spaces
- Make sure you copied the entire value
- Check that the secret name is exactly `VITE_FIREBASE_API_KEY` (with underscores, not hyphens)

