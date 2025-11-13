# Authentication & Role-Based Access Guide

## Overview

The Management Portal now includes a complete authentication system with three user roles, each with different access levels and capabilities.

## User Roles

### 1. **Admin** (`admin`)
- **Full Access**: Complete control over all portal data and settings
- **Dashboard**: Admin Dashboard with comprehensive statistics and data management
- **Capabilities**:
  - View all submissions (new hire approvals, time-off requests)
  - Access all portal sections
  - Manage users and permissions
  - View detailed analytics and reports
  - Access Admin Resources section

### 2. **Executive** (`executive`)
- **Approval Access**: Dashboard view and approval capabilities
- **Dashboard**: Executive Dashboard for reviewing and approving requests
- **Capabilities**:
  - View and approve/deny new hire approval requests
  - View and approve/deny time-off requests
  - Add executive comments to approvals
  - Access Admin Resources section
  - View all portal sections

### 3. **Director** (`director`) - General User
- **Employee Access**: Update employee information and submit requests
- **Dashboard**: Personal dashboard to view own submissions
- **Capabilities**:
  - Submit new hire approval requests
  - Submit time-off requests
  - View own submission history and status
  - Update personal profile information
  - Access all portal sections (except Admin Resources)

## Authentication Flow

### Sign Up Process

1. Navigate to `/signup`
2. Fill in the form:
   - Full Name
   - Email Address
   - Password (minimum 6 characters)
   - Confirm Password
   - **Role Selection**: Choose from Admin, Executive, or Director
   - **Campus** (required for Director role)
3. Account is created in Firebase Authentication
4. User data (including role) is stored in Firestore `users` collection
5. User is automatically signed in and redirected to their dashboard

### Sign In Process

1. Navigate to `/signin`
2. Enter email and password
3. User is authenticated and redirected based on role:
   - Admin → `/admin-dashboard`
   - Executive → `/executive-dashboard`
   - Director → `/director-view`

### Protected Routes

All portal pages require authentication. Unauthenticated users are redirected to `/signin`.

Role-specific routes:
- `/admin-dashboard` - Admin only
- `/executive-dashboard` - Executive only
- `/director-view` - Director only
- `/admin-resources` - Admin and Executive only

## User Interface Features

### Navigation
- **Role-based menu**: Each role sees different navigation items
- **Dashboard link**: Each role has their own dashboard in the sidebar
- **User menu**: Click on user avatar in header to:
  - View profile information
  - Navigate to dashboard
  - Sign out

### Forms
- **Auto-filled user info**: Forms automatically populate "Submitted By" field with authenticated user's name/email
- **Role-based access**: All users can submit forms, but only executives can approve

## Data Structure

### Firestore Collections

#### `users` Collection
```javascript
{
  email: string,
  fullName: string,
  role: 'admin' | 'executive' | 'director',
  campus: string (for directors),
  createdAt: timestamp
}
```

#### `newHireApprovals` Collection
- Contains new hire approval requests
- All users can create
- Executives can read and update (approve/deny)
- Includes approval status, executive comments, reviewer info

#### `timeOffRequests` Collection
- Contains time-off requests
- All users can create
- Executives can read and update (approve/deny)
- Includes approval status, executive comments, reviewer info

## Setting Up Authentication

### 1. Enable Firebase Authentication

1. Go to Firebase Console → **Authentication**
2. Click **"Get started"**
3. Go to **Sign-in method** tab
4. Enable **Email/Password** provider
5. Click **Save**

### 2. Create Your First Admin User

1. Navigate to `/signup` in your application
2. Fill in the form:
   - Full Name: Your name
   - Email: Your email
   - Password: Secure password
   - Role: **Admin**
3. Click "Create Account"
4. You now have admin access!

### 3. Create Additional Users

- **Executives**: Sign up with role "Executive"
- **Directors**: Sign up with role "Director" (campus required)

## Security Rules (Recommended)

Update your Firestore security rules to enforce role-based access:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to get user role
    function getUserRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    
    // Users collection - users can read their own data, admins can read all
    match /users/{userId} {
      allow read: if request.auth != null && 
        (request.auth.uid == userId || getUserRole() == 'admin');
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // New Hire Approvals
    match /newHireApprovals/{document=**} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if request.auth != null && 
        (getUserRole() == 'executive' || getUserRole() == 'admin');
      allow delete: if getUserRole() == 'admin';
    }
    
    // Time-Off Requests
    match /timeOffRequests/{document=**} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if request.auth != null && 
        (getUserRole() == 'executive' || getUserRole() == 'admin');
      allow delete: if getUserRole() == 'admin';
    }
  }
}
```

## Testing the System

### Test Admin Access
1. Sign up as Admin
2. Navigate to Admin Dashboard
3. View all submissions and statistics
4. Access Admin Resources section

### Test Executive Access
1. Sign up as Executive
2. Navigate to Executive Dashboard
3. View pending approvals
4. Approve/deny requests with comments

### Test Director Access
1. Sign up as Director (with campus)
2. Navigate to My Dashboard
3. Submit a new hire approval request
4. Submit a time-off request
5. View your submission history

## Troubleshooting

### "User not found" error
- Make sure Firebase Authentication is enabled
- Check that Email/Password provider is enabled

### "Permission denied" error
- Check Firestore security rules
- Ensure user role is properly set in Firestore `users` collection

### Role not working
- Check that user document exists in `users` collection
- Verify role field is set correctly: 'admin', 'executive', or 'director'
- Sign out and sign back in to refresh user data

### Forms not auto-filling user info
- Ensure user is authenticated
- Check that `userData` is loaded in AuthContext
- Verify Firestore `users` collection has user document

## Next Steps

- [ ] Set up email verification
- [ ] Add password reset functionality
- [ ] Implement user profile editing
- [ ] Add role management for admins
- [ ] Set up email notifications for approvals
- [ ] Add activity logging
- [ ] Implement session timeout

