import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { updateApprovalStatus } from '../services/formService';
import {
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Users,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export default function ExecutiveDashboard() {
  const { userData } = useAuth();
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [timeOffRequests, setTimeOffRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchPendingItems();
  }, []);

  const fetchPendingItems = async () => {
    try {
      // Fetch pending new hire approvals
      const newHireQuery = query(
        collection(db, 'newHireApprovals'),
        where('approvalStatus', '==', 'Pending'),
        orderBy('timestamp', 'desc')
      );
      const newHireSnapshot = await getDocs(newHireQuery);
      const newHireData = newHireSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'newHire',
        ...doc.data(),
      }));

      // Fetch pending time-off requests
      const timeOffQuery = query(
        collection(db, 'timeOffRequests'),
        where('approvalStatus', '==', 'Pending'),
        orderBy('timestamp', 'desc')
      );
      const timeOffSnapshot = await getDocs(timeOffQuery);
      const timeOffData = timeOffSnapshot.docs.map(doc => ({
        id: doc.id,
        type: 'timeOff',
        ...doc.data(),
      }));

      setPendingApprovals(newHireData);
      setTimeOffRequests(timeOffData);
    } catch (error) {
      console.error('Error fetching pending items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (item, status) => {
    try {
      const collectionName = item.type === 'newHire' ? 'newHireApprovals' : 'timeOffRequests';
      await updateApprovalStatus(collectionName, item.id, {
        approvalStatus: status,
        executiveComments: comments,
        reviewerName: userData?.fullName || 'Executive',
      });

      setSelectedItem(null);
      setComments('');
      fetchPendingItems();
    } catch (error) {
      console.error('Error updating approval:', error);
      alert('Failed to update approval. Please try again.');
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Executive Dashboard</h1>
        <p className="text-gray-600">Review and approve requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending Approvals</p>
              <p className="text-3xl font-bold text-gray-900">{pendingApprovals.length}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Time-Off Requests</p>
              <p className="text-3xl font-bold text-gray-900">{timeOffRequests.length}</p>
            </div>
            <Calendar className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Pending</p>
              <p className="text-3xl font-bold text-gray-900">
                {pendingApprovals.length + timeOffRequests.length}
              </p>
            </div>
            <FileText className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Pending New Hire Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Users className="h-6 w-6 text-primary-600" />
            Pending New Hire Approvals
          </h2>
          <div className="space-y-4">
            {pendingApprovals.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.candidateName}
                      </h3>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                        Pending
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <p className="text-gray-600">Position</p>
                        <p className="font-medium">{item.position}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Campus</p>
                        <p className="font-medium">{item.campus}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Start Date</p>
                        <p className="font-medium">
                          {item.startDate || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Rate</p>
                        <p className="font-medium">{item.proposedRate}</p>
                      </div>
                    </div>
                    {item.justification && (
                      <div className="mt-4">
                        <p className="text-gray-600 text-sm mb-1">Justification</p>
                        <p className="text-sm">{item.justification}</p>
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-4">
                      Submitted by {item.submittedBy} •{' '}
                      {item.timestamp?.toDate?.()?.toLocaleDateString() || 'N/A'}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedItem({ ...item, action: 'approve' });
                        setComments('');
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setSelectedItem({ ...item, action: 'deny' });
                        setComments('');
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Deny
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Time-Off Requests */}
      {timeOffRequests.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary-600" />
            Pending Time-Off Requests
          </h2>
          <div className="space-y-4">
            {timeOffRequests.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.employeeName}
                      </h3>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                        Pending
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <p className="text-gray-600">Position</p>
                        <p className="font-medium">{item.position}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Campus</p>
                        <p className="font-medium">{item.campus}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Dates</p>
                        <p className="font-medium">
                          {item.startDate} - {item.endDate}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Days</p>
                        <p className="font-medium">{item.totalDays} days</p>
                      </div>
                    </div>
                    {item.coveragePlan && (
                      <div className="mt-4">
                        <p className="text-gray-600 text-sm mb-1">Coverage Plan</p>
                        <p className="text-sm">{item.coveragePlan}</p>
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-4">
                      Submitted by {item.submittedBy} •{' '}
                      {item.timestamp?.toDate?.()?.toLocaleDateString() || 'N/A'}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedItem({ ...item, action: 'approve' });
                        setComments('');
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setSelectedItem({ ...item, action: 'deny' });
                        setComments('');
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Deny
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {pendingApprovals.length === 0 && timeOffRequests.length === 0 && (
        <div className="card text-center py-12">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">All Caught Up!</h3>
          <p className="text-gray-600">There are no pending approvals at this time.</p>
        </div>
      )}

      {/* Approval Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {selectedItem.action === 'approve' ? 'Approve' : 'Deny'} Request
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comments (Optional)
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Add any comments or notes..."
              />
            </div>
            <div className="flex gap-3">
              {selectedItem.action === 'approve' ? (
                <button
                  onClick={() => {
                    handleApproval(selectedItem, 'Approved');
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Confirm Approval
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleApproval(selectedItem, 'Denied');
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Confirm Denial
                </button>
              )}
              <button
                onClick={() => {
                  setSelectedItem(null);
                  setComments('');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

