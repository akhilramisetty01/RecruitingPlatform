import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { 
  Users, 
  FileText, 
  Settings, 
  BarChart3, 
  Shield, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    newHireApprovals: { total: 0, pending: 0, approved: 0, denied: 0 },
    timeOffRequests: { total: 0, pending: 0, approved: 0, denied: 0 },
  });
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch new hire approvals
      const newHireQuery = query(
        collection(db, 'newHireApprovals'),
        orderBy('timestamp', 'desc'),
        limit(10)
      );
      const newHireSnapshot = await getDocs(newHireQuery);
      const newHireData = newHireSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Fetch time-off requests
      const timeOffQuery = query(
        collection(db, 'timeOffRequests'),
        orderBy('timestamp', 'desc'),
        limit(10)
      );
      const timeOffSnapshot = await getDocs(timeOffQuery);
      const timeOffData = timeOffSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Calculate stats
      const newHireStats = {
        total: newHireData.length,
        pending: newHireData.filter(item => item.approvalStatus === 'Pending').length,
        approved: newHireData.filter(item => item.approvalStatus === 'Approved').length,
        denied: newHireData.filter(item => item.approvalStatus === 'Denied').length,
      };

      const timeOffStats = {
        total: timeOffData.length,
        pending: timeOffData.filter(item => item.approvalStatus === 'Pending').length,
        approved: timeOffData.filter(item => item.approvalStatus === 'Approved').length,
        denied: timeOffData.filter(item => item.approvalStatus === 'Denied').length,
      };

      setStats({
        newHireApprovals: newHireStats,
        timeOffRequests: timeOffStats,
      });

      // Combine recent submissions
      const allSubmissions = [
        ...newHireData.map(item => ({ ...item, type: 'New Hire' })),
        ...timeOffData.map(item => ({ ...item, type: 'Time Off' })),
      ].sort((a, b) => {
        const aTime = a.timestamp?.toDate?.() || new Date(0);
        const bTime = b.timestamp?.toDate?.() || new Date(0);
        return bTime - aTime;
      }).slice(0, 10);

      setRecentSubmissions(allSubmissions);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Denied':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'Pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Complete portal data management and oversight</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">New Hire Approvals</p>
              <p className="text-3xl font-bold text-gray-900">{stats.newHireApprovals.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <span className="text-yellow-600">{stats.newHireApprovals.pending} Pending</span>
            <span className="text-green-600">{stats.newHireApprovals.approved} Approved</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Time-Off Requests</p>
              <p className="text-3xl font-bold text-gray-900">{stats.timeOffRequests.total}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FileText className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <span className="text-yellow-600">{stats.timeOffRequests.pending} Pending</span>
            <span className="text-green-600">{stats.timeOffRequests.approved} Approved</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Submissions</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.newHireApprovals.total + stats.timeOffRequests.total}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending Actions</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.newHireApprovals.pending + stats.timeOffRequests.pending}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Submissions</h2>
          <button
            onClick={fetchDashboardData}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Refresh
          </button>
        </div>
        <div className="space-y-4">
          {recentSubmissions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No submissions yet</p>
          ) : (
            recentSubmissions.map((submission) => (
              <div
                key={submission.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(submission.approvalStatus)}
                  <div>
                    <p className="font-medium text-gray-900">
                      {submission.type === 'New Hire'
                        ? submission.candidateName
                        : submission.employeeName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {submission.type} • {submission.submittedBy} •{' '}
                      {submission.timestamp?.toDate?.()?.toLocaleDateString() || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      submission.approvalStatus === 'Approved'
                        ? 'bg-green-100 text-green-800'
                        : submission.approvalStatus === 'Denied'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {submission.approvalStatus}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Settings className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Portal Settings</h3>
              <p className="text-sm text-gray-600">Manage portal configuration</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Shield className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">User Management</h3>
              <p className="text-sm text-gray-600">Manage users and permissions</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Reports & Analytics</h3>
              <p className="text-sm text-gray-600">View detailed reports</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

