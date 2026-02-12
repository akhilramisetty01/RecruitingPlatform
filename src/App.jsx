import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Home from './pages/Home';
import Operations from './pages/Operations';
import HRPayroll from './pages/HRPayroll';
import ComplianceLicensing from './pages/ComplianceLicensing';
import TrainingDevelopment from './pages/TrainingDevelopment';
import LeadershipResources from './pages/LeadershipResources';
import MarketingCommunity from './pages/MarketingCommunity';
import FinanceReporting from './pages/FinanceReporting';
import AdminResources from './pages/AdminResources';
import FacilitiesMaintenance from './pages/FacilitiesMaintenance';
import AdminDashboard from './pages/AdminDashboard';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import DirectorView from './pages/DirectorView';
import ExecutiveContactList from './pages/ExecutiveContactList';
import HiringDashboard from './pages/HiringDashboard';
console.log("Current Project ID:", import.meta.env.VITE_FIREBASE_PROJECT_ID);
function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
        <p className="text-xl text-gray-600 mb-8">You don't have permission to access this page.</p>
        <a href="/" className="btn-primary">Go Home</a>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <Home />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/executive-dashboard"
            element={
              <ProtectedRoute allowedRoles={['executive']}>
                <Layout>
                  <ExecutiveDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/director-view"
            element={
              <ProtectedRoute allowedRoles={['director']}>
                <Layout>
                  <DirectorView />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/operations"
            element={
              <ProtectedRoute>
                <Layout>
                  <Operations />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr-payroll"
            element={
              <ProtectedRoute>
                <Layout>
                  <HRPayroll />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/compliance-licensing"
            element={
              <ProtectedRoute>
                <Layout>
                  <ComplianceLicensing />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/training-development"
            element={
              <ProtectedRoute>
                <Layout>
                  <TrainingDevelopment />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/leadership-resources"
            element={
              <ProtectedRoute>
                <Layout>
                  <LeadershipResources />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketing-community"
            element={
              <ProtectedRoute>
                <Layout>
                  <MarketingCommunity />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance-reporting"
            element={
              <ProtectedRoute>
                <Layout>
                  <FinanceReporting />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-resources"
            element={
              <ProtectedRoute allowedRoles={['admin', 'executive']}>
                <Layout>
                  <AdminResources />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-resources/executive-contacts"
            element={
              <ProtectedRoute allowedRoles={['admin', 'executive']}>
                <Layout>
                  <ExecutiveContactList />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/facilities-maintenance"
            element={
              <ProtectedRoute>
                <Layout>
                  <FacilitiesMaintenance />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/hiring-dashboard"
            element={
              <ProtectedRoute>
                <HiringDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

