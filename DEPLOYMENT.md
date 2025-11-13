# Deployment Guide

This guide explains how to deploy the Management Portal to Firebase Hosting.

## Prerequisites

1. A Firebase project (create one at [Firebase Console](https://console.firebase.google.com/))
2. GitHub repository with GitHub Actions enabled
3. Firebase CLI installed locally (optional, for manual deployment)

## Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the **Web icon** (`</>`) or go to **Project Settings** → **General** → **Your apps**
4. If you haven't registered a web app, click **Add app** → **Web**
5. Copy your Firebase configuration values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

## Step 2: Configure GitHub Secrets

The deployment workflow requires these secrets to be configured in your GitHub repository.

**⚠️ Important**: Each variable must be a **separate secret**. You'll create 7 individual secrets.

**Quick Reference**: See [GITHUB_SECRETS_SETUP.md](./GITHUB_SECRETS_SETUP.md) for a step-by-step checklist.

### How to Add GitHub Secrets:

1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret** (you'll do this 7 times - once for each secret below)
4. Add each of the following secrets (each as a separate secret):

| Secret Name | Description | Example Value |
|------------|-------------|---------------|
| `VITE_FIREBASE_API_KEY` | Your Firebase API key | `AIzaSy...` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Your Firebase auth domain | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Your Firebase project ID | `your-project-id` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Your Firebase storage bucket | `your-project.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Your messaging sender ID | `123456789` |
| `VITE_FIREBASE_APP_ID` | Your Firebase app ID | `1:123456789:web:abcdef` |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase service account JSON (see below) | `{...}` |

### Getting Firebase Service Account Key:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Project Settings** → **Service accounts**
4. Click **Generate new private key**
5. Download the JSON file
6. Copy the entire JSON content
7. Paste it as the value for the `FIREBASE_SERVICE_ACCOUNT` secret in GitHub

**⚠️ Important**: Keep this JSON file secure and never commit it to your repository!

## Step 3: Verify Your Secrets

After adding all secrets, verify they're set:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. You should see all 7 secrets listed

## Step 4: Deploy

### Automatic Deployment (Recommended)

The app will automatically deploy when you push to the `main` branch:

```bash
git push origin main
```

You can also trigger a manual deployment:

1. Go to your GitHub repository
2. Click **Actions** tab
3. Select **Deploy to Firebase Hosting** workflow
4. Click **Run workflow** → **Run workflow**

### Manual Deployment (Alternative)

If you prefer to deploy manually:

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Set your Firebase project:
   ```bash
   firebase use your-project-id
   ```

4. Create a `.env` file in the project root:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

5. Build and deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

## Troubleshooting

### Error: "auth/api-key-not-valid"

**Cause**: The Firebase API key is missing or invalid in the deployed build.

**Solution**:
1. Verify all GitHub secrets are set correctly
2. Check that secret names match exactly (case-sensitive)
3. Ensure the API key is valid in Firebase Console
4. Re-run the deployment workflow

### Error: "Firebase: Error (auth/api-key-not-valid.-please-pass-a-valid-api-key.)"

**Cause**: The build is using placeholder values because environment variables weren't set during build.

**Solution**:
1. Check GitHub Actions logs to see if secrets are being read
2. Verify all secrets are configured in GitHub
3. Make sure the workflow file is using the correct secret names
4. Re-deploy after fixing secrets

### Build Fails with "Missing environment variables"

**Cause**: The build process detected missing or invalid Firebase configuration.

**Solution**:
1. Check the error message to see which variables are missing
2. Add the missing secrets to GitHub
3. Verify the values are correct (no placeholder text like "your-api-key")
4. Re-run the deployment

### Deployment Succeeds but App Shows Errors

**Cause**: The build was created with invalid configuration, or secrets weren't available during build.

**Solution**:
1. Check the GitHub Actions build logs
2. Verify secrets were available during the build step
3. Re-deploy after ensuring all secrets are set

## Verifying Deployment

After deployment:

1. Visit your Firebase Hosting URL (shown in GitHub Actions logs or Firebase Console)
2. Open browser console (F12)
3. Check for any Firebase errors
4. Try using authentication features to verify Firebase is working

## Security Notes

- ✅ Never commit `.env` files or Firebase service account keys
- ✅ Use GitHub Secrets for sensitive data
- ✅ Restrict Firebase API key usage in Firebase Console (API restrictions)
- ✅ Review Firebase security rules before production deployment
- ✅ Regularly rotate service account keys

## Next Steps

- Set up custom domain in Firebase Hosting
- Configure Firebase security rules for production
- Set up CI/CD for automated testing before deployment
- Configure Firebase Hosting environment variables (if needed)

