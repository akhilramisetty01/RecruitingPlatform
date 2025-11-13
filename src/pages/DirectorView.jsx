import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Calendar, User, Edit } from 'lucide-react';

export default function DirectorView() {
  const { userData } = useAuth();
  const [mySubmissions, setMySubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: userData?.fullName || '',
    email: userData?.email || '',
    campus: userData?.campus || '',
  });

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const fetchMySubmissions = async () => {
    try {
      if (!userData?.email) return;

      // Fetch user's new hire submissions
      const newHireQuery = query(
        collection(db, 'newHireApprovals'),
        where('submittedBy', '==', userData.email),
        orderBy('timestamp', 'desc')
      );
      const newHireSnapshot = await getDocs(newHireQuery);
      const newHireData = newHireSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'New Hire Approval',
        ...doc.data(),
      }));

      // Fetch user's time-off requests
      const timeOffQuery = query(
        collection(db, 'timeOffRequests'),
        where('submittedBy', '==', userData.email),
        orderBy('timestamp', 'desc')
      );
      const timeOffSnapshot = await getDocs(timeOffQuery);
      const timeOffData = timeOffSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'Time-Off Request',
        ...doc.data(),
      }));

      setMySubmissions([...newHireData, ...timeOffData].sort((a, b) => {
        const aTime = a.timestamp?.toDate?.() || new Date(0);
        const bTime = b.timestamp?.toDate?.() || new Date(0);
        return bTime - aTime;
      }));
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Denied':
        return 'bg-red-100 text-red-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Dashboard</h1>
        <p className="text-gray-600">View and manage your submissions and profile</p>
      </div>

      {/* Profile Card */}
      <div className="card">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{userData?.fullName}</h2>
              <p className="text-gray-600">{userData?.email}</p>
              <p className="text-sm text-gray-500 mt-1">Campus: {userData?.campus || 'N/A'}</p>
            </div>
          </div>
          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="btn-secondary flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            {editingProfile ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {editingProfile && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={profileData.fullName}
                  onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campus</label>
                <input
                  type="text"
                  value={profileData.campus}
                  onChange={(e) => setProfileData({ ...profileData, campus: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button className="btn-primary">Save Changes</button>
              <button
                onClick={() => setEditingProfile(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* My Submissions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary-600" />
          My Submissions
        </h2>
        {mySubmissions.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">You haven't submitted any requests yet.</p>
            <p className="text-sm text-gray-500 mt-2">
              Go to HR & Payroll to submit a new hire approval or time-off request.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {mySubmissions.map((submission) => (
              <div
                key={submission.id}
                className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {submission.type}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          submission.approvalStatus
                        )}`}
                      >
                        {submission.approvalStatus}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">
                      {submission.type === 'New Hire Approval' ? (
                        <>
                          <p>
                            <span className="font-medium">Candidate:</span> {submission.candidateName}
                          </p>
                          <p>
                            <span className="font-medium">Position:</span> {submission.position}
                          </p>
                          <p>
                            <span className="font-medium">Campus:</span> {submission.campus}
                          </p>
                        </>
                      ) : (
                        <>
                          <p>
                            <span className="font-medium">Employee:</span> {submission.employeeName}
                          </p>
                          <p>
                            <span className="font-medium">Dates:</span> {submission.startDate} - {submission.endDate}
                          </p>
                          <p>
                            <span className="font-medium">Days:</span> {submission.totalDays} days
                          </p>
                        </>
                      )}
                    </div>
                    {submission.executiveComments && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-gray-700 mb-1">Executive Comments:</p>
                        <p className="text-sm text-gray-600">{submission.executiveComments}</p>
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-4">
                      Submitted on {submission.timestamp?.toDate?.()?.toLocaleDateString() || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/hr-payroll" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <FileText className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Submit New Hire Request</h3>
              <p className="text-sm text-gray-600">Request approval for a new hire</p>
            </div>
          </div>
        </Link>
        <Link to="/hr-payroll" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Request Time Off</h3>
              <p className="text-sm text-gray-600">Submit a time-off request</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

