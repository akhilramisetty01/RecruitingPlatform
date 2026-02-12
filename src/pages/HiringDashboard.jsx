import { useState, useEffect } from 'react';
import { Plus, X, Briefcase, FileText, Calendar, MapPin, Clock, CheckCircle, XCircle, UserCheck, UserX, AlertCircle, Upload, File, Edit2, Users } from 'lucide-react';
import { getJobPositions, addJobPosition, updateJobPosition } from '../services/jobPositionService';
import { getApplicants, addApplicant, updateApplicant, SCHOOLS, INTERVIEW_STATUSES } from '../services/applicantService';
import { storage } from '../firebase/config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Job titles
const JOB_TITLES = [
  'Director',
  'Assistant Director',
  'Assistant Administrator',
  'Infant Teacher',
  'Lead Toddler Teacher',
  'Assistant Toddler Teacher',
  'Lead PreSchool Teacher',
  'Assistant PreSchool Teacher',
  'AfterSchool Teacher',
  'Cook'
];

// Position statuses (Open Positions)
const POSITION_STATUSES = [
  'Open',
  'On Hold',
  'Closed'
];

export default function HiringDashboard() {
  const [activeTab, setActiveTab] = useState('positions'); // 'positions' or 'report'
  const [positions, setPositions] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showApplicantModal, setShowApplicantModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [positionApplicants, setPositionApplicants] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    status: 'Open',
    comments: ''
  });
  const [showAddApplicantModal, setShowAddApplicantModal] = useState(false);
  const [addApplicantFormData, setAddApplicantFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    comments: '',
    appliedPosition: '',
    school: ''
  });
  const [applicantFormData, setApplicantFormData] = useState({
    interviewStatus: 'Pending'
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeFileName, setResumeFileName] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Report filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab === 'report') {
      // Small delay to ensure applicants are loaded
      const timer = setTimeout(() => {
        generateReport();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTab, startDate, endDate, applicants]);

  useEffect(() => {
    // Reload when modals close to refresh data
    if (!showApplicantModal && !showEditModal && !showAddApplicantModal) {
      loadData();
    }
  }, [showApplicantModal, showEditModal, showAddApplicantModal]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [positionsData, applicantsData] = await Promise.all([
        getJobPositions(),
        getApplicants()
      ]);
      setPositions(positionsData);
      setApplicants(applicantsData);
      
      // Generate report if on report tab
      if (activeTab === 'report') {
        setTimeout(() => {
          generateReport();
        }, 100);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = () => {
    // Initialize report data even if no applicants
    const schoolStats = {};
    
    SCHOOLS.forEach(school => {
      schoolStats[school] = {
        'Interview Attended': 0,
        'Rejected': 0,
        'NoShow': 0,
        'Pending': 0,
        'Hired': 0,
        total: 0
      };
    });

    // Use current applicants from state
    const currentApplicants = applicants || [];
    
    if (currentApplicants.length === 0) {
      setReportData(schoolStats);
      return;
    }

    let filteredApplicants = [...currentApplicants];

    // Filter by date range if provided
    if (startDate || endDate) {
      filteredApplicants = filteredApplicants.filter(applicant => {
        if (!applicant.appliedDate) return false;
        const appliedDate = new Date(applicant.appliedDate);
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;
        
        if (start && appliedDate < start) return false;
        if (end) {
          const endDateObj = new Date(end);
          endDateObj.setHours(23, 59, 59, 999);
          if (appliedDate > endDateObj) return false;
        }
        return true;
      });
    }

    // Group by school and calculate statistics - Show only: Interview Attended, Rejected, NoShow, Pending, Hired

    filteredApplicants.forEach(applicant => {
      const school = applicant.school || 'Unknown';
      let status = applicant.interviewStatus || 'Pending';
      
      // Map "Selected" to "Hired" for reporting
      if (status === 'Selected') {
        status = 'Hired';
      }
      
      if (schoolStats[school]) {
        if (schoolStats[school][status] !== undefined) {
          schoolStats[school][status]++;
        }
        schoolStats[school].total++;
      }
    });

    setReportData(schoolStats);
  };

  const handleResumeUpload = async (file) => {
    try {
      setUploadingResume(true);
      
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];
      
      const allowedExtensions = /\.(pdf|doc|docx|txt)$/i;
      
      if (!allowedTypes.includes(file.type) && !file.name.match(allowedExtensions)) {
        throw new Error('Only PDF, Word documents (.doc, .docx), and text files (.txt) are allowed');
      }

      // Sanitize file name
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const timestamp = Date.now();
      const storageRef = ref(storage, `resumes/${timestamp}_${sanitizedName}`);
      
      // Upload file
      const snapshot = await uploadBytes(storageRef, file);
      
      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return {
        downloadURL,
        fileName: file.name,
        storagePath: snapshot.ref.fullPath
      };
    } catch (error) {
      console.error('Error uploading resume:', error);
      throw error;
    } finally {
      setUploadingResume(false);
    }
  };

  const handleAddPosition = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const positionData = {
        title: formData.title,
        location: formData.location,
        status: formData.status,
        comments: formData.comments
      };
      await addJobPosition(positionData);

      setShowAddModal(false);
      setFormData({
        title: '',
        location: '',
        status: 'Open',
        comments: ''
      });
      await loadData();
    } catch (error) {
      console.error('Error adding position:', error);
      alert('Error adding position. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Interview Scheduled': Clock,
      'Interview Attended': UserCheck,
      'Selected': CheckCircle,
      'Hired': CheckCircle,
      'Rejected': XCircle,
      'NoShow': UserX,
      'Pending': AlertCircle
    };
    return icons[status] || AlertCircle;
  };

  const getStatusColor = (status) => {
    const colors = {
      'Interview Scheduled': 'bg-blue-100 text-blue-800',
      'Interview Attended': 'bg-purple-100 text-purple-800',
      'Selected': 'bg-green-100 text-green-800',
      'Hired': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
      'NoShow': 'bg-orange-100 text-orange-800',
      'Pending': 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const handleEditPosition = (position) => {
    setSelectedPosition(position);
    setFormData({
      title: position.title || '',
      location: position.location || '',
      status: position.status || 'Open',
      comments: position.comments || ''
    });
    setShowEditModal(true);
  };

  const handleUpdatePosition = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await updateJobPosition(selectedPosition.id, {
        title: formData.title,
        location: formData.location,
        status: formData.status,
        comments: formData.comments
      });

      setShowEditModal(false);
      setSelectedPosition(null);
      await loadData();
    } catch (error) {
      console.error('Error updating position:', error);
      alert('Error updating position. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewApplicants = async (position) => {
    setSelectedPosition(position);
    // Get applicants for this position
    const positionApplicantsList = applicants.filter(applicant => 
      applicant.appliedPosition === position.title && applicant.school === position.location
    );
    setPositionApplicants(positionApplicantsList);
    setShowApplicantModal(true);
  };

  const handleEditApplicantStatus = (applicant) => {
    setSelectedApplicant(applicant);
    setApplicantFormData({
      interviewStatus: applicant.interviewStatus || 'Pending'
    });
  };

  const handleUpdateApplicantStatus = async () => {
    if (!selectedApplicant) return;

    try {
      setSubmitting(true);
      await updateApplicant(selectedApplicant.id, {
        interviewStatus: applicantFormData.interviewStatus
      });

      // Reload data to update reports
      await loadData();
      setSelectedApplicant(null);
      setApplicantFormData({ interviewStatus: 'Pending' });
      
      // Regenerate report if on report tab
      if (activeTab === 'report') {
        setTimeout(() => {
          generateReport();
        }, 200);
      }
    } catch (error) {
      console.error('Error updating applicant status:', error);
      alert('Error updating applicant status. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddApplicant = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (addApplicantFormData.phoneNumber || addApplicantFormData.email) {
        const existingApplicants = await getApplicants();
        const duplicate = existingApplicants.find(applicant => {
          const phoneMatch = addApplicantFormData.phoneNumber &&
            applicant.phoneNumber?.replace(/\D/g, '') === addApplicantFormData.phoneNumber.replace(/\D/g, '');
          const emailMatch = addApplicantFormData.email &&
            applicant.email?.toLowerCase() === addApplicantFormData.email.toLowerCase().trim();
          return phoneMatch || emailMatch;
        });
        if (duplicate) {
          alert('An applicant with this phone or email already exists.');
          setSubmitting(false);
          return;
        }
      }

      let resumeUrl = null;
      let resumeFileName = null;
      if (resumeFile) {
        const resumeData = await handleResumeUpload(resumeFile);
        resumeUrl = resumeData.downloadURL;
        resumeFileName = resumeData.fileName;
      }

      await addApplicant({
        name: addApplicantFormData.name.trim(),
        email: addApplicantFormData.email.trim(),
        phoneNumber: addApplicantFormData.phoneNumber.trim(),
        comments: addApplicantFormData.comments.trim(),
        appliedPosition: addApplicantFormData.appliedPosition || '',
        school: addApplicantFormData.school || '',
        appliedDate: new Date().toISOString().split('T')[0],
        interviewStatus: 'Pending',
        resumeUrl,
        resumeFileName
      });

      setShowAddApplicantModal(false);
      setAddApplicantFormData({ name: '', email: '', phoneNumber: '', comments: '', appliedPosition: '', school: '' });
      setResumeFile(null);
      setResumeFileName('');
      await loadData();
    } catch (error) {
      console.error('Error adding applicant:', error);
      alert('Error adding applicant. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Hiring Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage job positions and track hiring reports</p>
        </div>
      </header>

      <div className="flex h-[calc(100vh-5rem)]">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => setActiveTab('positions')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'positions'
                  ? 'bg-purple-100 text-purple-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Briefcase className="w-5 h-5" />
              <span>Open Position</span>
            </button>
            
            <button
              onClick={() => setActiveTab('report')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'report'
                  ? 'bg-purple-100 text-purple-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>Hiring Report</span>
            </button>
            <button
              onClick={() => setActiveTab('applicants')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors pl-8 ${
                activeTab === 'applicants'
                  ? 'bg-purple-100 text-purple-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Applicants</span>
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'positions' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Open Positions</h2>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Add Position
                </button>
              </div>

              {loading ? (
                <div className="text-center text-gray-500 py-12">Loading positions...</div>
              ) : positions.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No positions yet</h3>
                  <p className="text-gray-500">Add your first position to get started</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Group by school/location - Show Open, On Hold, Closed positions */}
                  {SCHOOLS.map(school => {
                    const schoolPositions = positions.filter(p => {
                      const status = (p.status || 'Open').toLowerCase().replace(/\s/g, ' ');
                      return p.location === school && 
                        (status === 'open' || status === 'on hold' || status === 'closed');
                    });
                    const locationApplicantsCount = applicants.filter(a => a.school === school).length;
                    
                    return (
                      <div key={school} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-purple-600" />
                            <h3 className="text-xl font-semibold text-gray-900">{school}</h3>
                            <span className="text-sm text-gray-500">({schoolPositions.length} positions)</span>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedPosition({ id: `location-${school}`, title: school, location: school });
                              setPositionApplicants(applicants.filter(a => a.school === school));
                              setShowApplicantModal(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                          >
                            <Users className="w-4 h-4" />
                            Applicants ({locationApplicantsCount})
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {schoolPositions.map(position => {
                            const positionApplicants = applicants.filter(a => 
                              a.appliedPosition === position.title && a.school === position.location
                            );
                            const positionApplicantsCount = positionApplicants.length;
                            
                            // Open Date: from position createdAt
                            let openDateStr = '—';
                            if (position.createdAt) {
                              try {
                                const d = position.createdAt?.toDate ? position.createdAt.toDate() : new Date(position.createdAt?.seconds ? position.createdAt.seconds * 1000 : position.createdAt);
                                openDateStr = d.toLocaleDateString();
                              } catch (e) {
                                openDateStr = '—';
                              }
                            }
                            
                            return (
                              <div
                                key={position.id}
                                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <h4 className="font-semibold text-gray-900 flex-1">{position.title || 'Untitled'}</h4>
                                  <button
                                    onClick={() => handleEditPosition(position)}
                                    className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                                    title="Edit Position"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <MapPin className="w-4 h-4 flex-shrink-0" />
                                    <span><strong>Location:</strong> {position.location || '—'}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <Briefcase className="w-4 h-4 flex-shrink-0" />
                                    <span><strong>Job Title:</strong> {position.title || '—'}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4 flex-shrink-0" />
                                    <span><strong>Open Date:</strong> {openDateStr}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <span><strong>Status:</strong></span>
                                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                                      (position.status || 'Open').toLowerCase().replace(/\s/g, '') === 'open'
                                        ? 'bg-green-100 text-green-700'
                                        : (position.status || 'Open').toLowerCase().replace(/\s/g, '') === 'onhold'
                                        ? 'bg-yellow-100 text-yellow-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}>
                                      {position.status || 'Open'}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => handleViewApplicants(position)}
                                    className="mt-2 w-full text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 py-1.5 rounded hover:bg-purple-50 transition-colors"
                                  >
                                    <Users className="w-4 h-4" />
                                    Applicants ({positionApplicantsCount})
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  
                  {positions.filter(p => ['open', 'on hold', 'closed'].includes((p.status || 'Open').toLowerCase())).length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                      <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No positions found</h3>
                      <p className="text-gray-500">Positions will be grouped by school when added</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'report' && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Hiring Report</h2>
                
                {/* Date Range Picker */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date Range</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Report Data */}
                {reportData ? (
                  <div className="space-y-6">
                    {SCHOOLS.map(school => {
                      const stats = reportData[school];
                      if (!stats) return null;

                      return (
                        <div key={school} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-purple-600" />
                            {school}
                            <span className="text-sm font-normal text-gray-500">({stats.total} total)</span>
                          </h3>
                          
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {['Interview Attended', 'Rejected', 'NoShow', 'Pending', 'Hired'].map(status => {
                              const Icon = getStatusIcon(status === 'Hired' ? 'Selected' : status);
                              const count = stats[status] || 0;
                              return (
                                <div
                                  key={status}
                                  className="border border-gray-200 rounded-lg p-4 text-center"
                                >
                                  <Icon className={`w-8 h-8 mx-auto mb-2 ${getStatusColor(status === 'Hired' ? 'Selected' : status).split(' ')[1]}`} />
                                  <div className="text-2xl font-bold text-gray-900 mb-1">{count}</div>
                                  <div className="text-xs text-gray-600">{status}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                    <div className="text-gray-500">Loading report data...</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'applicants' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Applicants</h2>
                <button
                  onClick={() => {
                    setAddApplicantFormData({ name: '', email: '', phoneNumber: '', comments: '', appliedPosition: '', school: '' });
                    setResumeFile(null);
                    setResumeFileName('');
                    setShowAddApplicantModal(true);
                  }}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Add Applicant
                </button>
              </div>

              {loading ? (
                <div className="text-center text-gray-500 py-12">Loading applicants...</div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No applicants yet</h3>
                  <p className="text-gray-500">Click Add Applicant to add your first applicant.</p>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {applicants.map(applicant => (
                          <tr key={applicant.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{applicant.name || '—'}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{applicant.email || '—'}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{applicant.phoneNumber || '—'}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{applicant.appliedPosition || '—'}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{applicant.school || '—'}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(applicant.interviewStatus || 'Pending')}`}>
                                {applicant.interviewStatus || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Position Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-2xl font-semibold text-gray-900">Add New Position</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddPosition} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
                <select
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select a job title</option>
                  {JOB_TITLES.map(title => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                <select
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select a location</option>
                  {SCHOOLS.map(school => (
                    <option key={school} value={school}>{school}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {POSITION_STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter any comments or notes..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Applicant Modal */}
      {showAddApplicantModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-2xl font-semibold text-gray-900">Add Applicant</h3>
              <button
                onClick={() => {
                  setShowAddApplicantModal(false);
                  setResumeFile(null);
                  setResumeFileName('');
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddApplicant} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={addApplicantFormData.name}
                  onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Applicant name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email address *</label>
                <input
                  type="email"
                  required
                  value={addApplicantFormData.email}
                  onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="applicant@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={addApplicantFormData.phoneNumber}
                  onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, phoneNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                <textarea
                  value={addApplicantFormData.comments}
                  onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, comments: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Optional comments or notes"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Resume</label>
                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-4 pb-4">
                    {resumeFile ? (
                      <>
                        <File className="w-8 h-8 text-purple-600 mb-2" />
                        <p className="text-sm text-gray-700 font-medium">{resumeFileName}</p>
                        <p className="text-xs text-gray-500">Click to change</p>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-500">Click to upload (PDF, DOC, DOCX, TXT)</p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        if (file.size > 10 * 1024 * 1024) {
                          alert('File size must be less than 10MB');
                          return;
                        }
                        setResumeFile(file);
                        setResumeFileName(file.name);
                      }
                    }}
                  />
                </label>
                {resumeFile && (
                  <button
                    type="button"
                    onClick={() => { setResumeFile(null); setResumeFileName(''); }}
                    className="mt-2 text-sm text-red-600 hover:text-red-800"
                  >
                    Remove file
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Applied Position</label>
                  <select
                    value={addApplicantFormData.appliedPosition}
                    onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, appliedPosition: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select position</option>
                    {JOB_TITLES.map(title => (
                      <option key={title} value={title}>{title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <select
                    value={addApplicantFormData.school}
                    onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, school: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select location</option>
                    {SCHOOLS.map(school => (
                      <option key={school} value={school}>{school}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddApplicantModal(false);
                    setResumeFile(null);
                    setResumeFileName('');
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Applicant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Position Modal */}
      {showEditModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-2xl font-semibold text-gray-900">Edit Position</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedPosition(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleUpdatePosition} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
                <select
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select a job title</option>
                  {JOB_TITLES.map(title => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                <select
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select a location</option>
                  {SCHOOLS.map(school => (
                    <option key={school} value={school}>{school}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {POSITION_STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                <textarea
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedPosition(null);
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Update Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View/Edit Applicants Modal */}
      {showApplicantModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h3 className="text-2xl font-semibold text-gray-900">
                  {selectedPosition.id?.startsWith('location-') ? `Applicants at ${selectedPosition.location}` : `Applicants for ${selectedPosition.title}`}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedPosition.id?.startsWith('location-') ? 'All positions at this location' : selectedPosition.location}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowApplicantModal(false);
                  setSelectedPosition(null);
                  setPositionApplicants([]);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              {positionApplicants.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No applicants yet</h3>
                  <p className="text-gray-500">
                    {selectedPosition.id?.startsWith('location-') ? 'Applicants will appear here when they apply for positions at this location.' : 'Applicants will appear here when they apply for this position.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {positionApplicants.map(applicant => (
                    <div
                      key={applicant.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">{applicant.name || 'N/A'}</h4>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div>Phone: {applicant.phoneNumber || 'N/A'}</div>
                            <div>Email: {applicant.email || 'N/A'}</div>
                            {applicant.appliedDate && (
                              <div>Applied: {new Date(applicant.appliedDate).toLocaleDateString()}</div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {selectedApplicant?.id === applicant.id ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={applicantFormData.interviewStatus}
                                onChange={(e) => setApplicantFormData({ interviewStatus: e.target.value })}
                                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
                              >
                                {INTERVIEW_STATUSES.map(status => (
                                  <option key={status} value={status}>{status}</option>
                                ))}
                              </select>
                              <button
                                onClick={handleUpdateApplicantStatus}
                                disabled={submitting}
                                className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setSelectedApplicant(null)}
                                className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className={`px-3 py-1 rounded text-xs font-medium ${getStatusColor(applicant.interviewStatus || 'Pending')}`}>
                                {applicant.interviewStatus || 'Pending'}
                              </span>
                              <button
                                onClick={() => handleEditApplicantStatus(applicant)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Edit Status"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {applicant.resumeUrl && (
                        <div className="mt-3 pt-3 border-t">
                          <a
                            href={applicant.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-2"
                          >
                            <File className="w-4 h-4" />
                            View Resume
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
