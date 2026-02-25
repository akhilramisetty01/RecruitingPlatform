# RecruitingPlatform

A comprehensive management portal built with React.js and Firebase, providing a centralized hub for operations, HR, compliance, training, and more.

## Features

- **Modern UI**: Beautiful, responsive design with mobile compatibility
- **Clean Navigation**: Intuitive sidebar navigation with mobile hamburger menu
- **Main Sections**:
  - Home: Welcome page with quick links and executive contacts
  - Operations: Marketing/event calendars, forms, system logins
  - HR & Payroll: Payroll portal, time-off requests, new hire approvals
  - Compliance & Licensing: Inspection tracker, fire tag log, emergency drills
  - Training & Development: Training plans, calendars, manuals, certificates
  - Marketing & Community: Marketing calendar, templates, campaigns
  - Finance & Reporting: Income trackers, AR uploads, rate sheets
  - Admin Resources: Executive contacts, Teams channels, password log (restricted)
  - Facilities & Maintenance: Work orders, supply requests, bus inspections

## Tech Stack

- **Frontend**: React 18 with React Router
- **Backend**: Firebase (Firestore, Authentication)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Firebase:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Copy your Firebase configuration
   - Create a `.env` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
managementportal/
├── src/
│   ├── components/
│   │   ├── Layout.jsx                    # Main layout with navigation
│   │   └── forms/
│   │       ├── NewHireApprovalForm.jsx   # New hire approval form
│   │       └── TimeOffRequestForm.jsx     # Time-off request form
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Operations.jsx
│   │   ├── HRPayroll.jsx
│   │   ├── ComplianceLicensing.jsx
│   │   ├── TrainingDevelopment.jsx
│   │   ├── MarketingCommunity.jsx
│   │   ├── FinanceReporting.jsx
│   │   ├── AdminResources.jsx
│   │   └── FacilitiesMaintenance.jsx
│   ├── services/
│   │   └── formService.js                # Firebase form submission services
│   ├── firebase/
│   │   └── config.js                     # Firebase configuration
│   ├── App.jsx                           # Main app component with routing
│   ├── main.jsx                          # Entry point
│   └── index.css                         # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
├── DEPLOYMENT.md                         # Deployment guide
├── GITHUB_SECRETS_SETUP.md              # GitHub secrets setup guide
└── AUTHENTICATION_GUIDE.md              # Authentication system guide
```

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment

**Deployment Guide:** See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on deploying to Firebase Hosting.

**Quick Fix for "API key not valid" Error:**
If you're seeing `auth/api-key-not-valid` errors after deployment, you need to configure GitHub Secrets. See [DEPLOYMENT.md](./DEPLOYMENT.md#step-2-configure-github-secrets) for step-by-step instructions.

## Firebase Setup

For Firebase setup instructions, see the [Authentication Guide](./AUTHENTICATION_GUIDE.md) for authentication setup, or refer to Firebase Console documentation.

### Forms Implemented

✅ **New Hire Approval Request Form** - Fully functional with Firebase integration
✅ **Time-Off Request Form** - Fully functional with Firebase integration

Both forms are accessible from the HR & Payroll page and save submissions to Firestore.

## Next Steps

- Set up Firebase project and configure environment variables (see guides above)
- Add authentication and role-based access control
- Create approval workflow dashboards for executives
- Add email notifications for form submissions
- Implement form data viewing/editing interfaces
- Set up production security rules

## License

Private project - All rights reserved
