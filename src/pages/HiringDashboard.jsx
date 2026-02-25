import { useState, useEffect } from 'react';
import { Plus, X, Briefcase, FileText, MapPin, Clock, CheckCircle, XCircle, UserCheck, UserX, AlertCircle, Upload, File, Edit2, Users, Calendar } from 'lucide-react';
import { collection, query, orderBy, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { db, storage } from '../firebase/config';

const REPORT_OVERRIDES_DOC = 'default';
import { getJobPositions, addJobPosition, updateJobPosition } from '../services/jobPositionService';
import { getApplicants, addApplicant, updateApplicant, SCHOOLS, INTERVIEW_STATUSES } from '../services/applicantService';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Report columns (same order as INTERVIEW_STATUSES for Hiring Report)
const REPORT_STATUS_COLUMNS = ['Interview Scheduled', 'Interview Attended', 'Rejected', 'Pending', 'NoShow', 'Hired'];

const JOB_TITLES = [
  'Director', 'Assistant Director', 'Assistant Administrator', 'Infant Teacher',
  'Lead Toddler Teacher', 'Assistant Toddler Teacher', 'Lead PreSchool Teacher',
  'Assistant PreSchool Teacher', 'AfterSchool Teacher', 'Cook'
];

const POSITION_STATUSES = ['Open', 'On Hold', 'Closed'];
const RATE_OPTIONS = ['Hourly', 'Monthly', 'Annually'];
const JOB_TYPES = ['Full-Time', 'Part-Time'];

const initialPositionForm = () => ({
  title: '', location: '', status: 'Open', comments: '',
  classroom: '', preferredHours: '', minPay: '', maxPay: '', rateOption: 'Hourly', jobType: 'Full-Time', preferredQualification: ''
});

export default function HiringDashboard() {
  const [activeTab, setActiveTab] = useState('report');
  const [positions, setPositions] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showApplicantModal, setShowApplicantModal] = useState(false);
  const [showAddApplicantModal, setShowAddApplicantModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [positionApplicants, setPositionApplicants] = useState([]);
  const [formData, setFormData] = useState(initialPositionForm());
  const [addApplicantFormData, setAddApplicantFormData] = useState({
    name: '', email: '', phoneNumber: '', comments: '', appliedPosition: '', school: '', interviewStatus: 'Pending'
  });
  const [applicantFormData, setApplicantFormData] = useState({ interviewStatus: 'Pending' });
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeFileName, setResumeFileName] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [reportUpdateCell, setReportUpdateCell] = useState(null); // { school, status } when editing from report
  const [reportApplicantStatusEdits, setReportApplicantStatusEdits] = useState({}); // applicantId -> new status
  const [reportOverrides, setReportOverrides] = useState({}); // { [school]: { [status]: number } } - manual values
  const [showManualValuesModal, setShowManualValuesModal] = useState(false);
  const [manualValuesForm, setManualValuesForm] = useState({}); // { [school]: { [status]: string } } for inputs

  // Real-time listeners: when applicants or positions change, Hiring Report and lists update automatically
  useEffect(() => {
    const positionsRef = collection(db, 'jobPositions');
    const positionsQuery = query(positionsRef, orderBy('createdAt', 'desc'));
    const unsubPositions = onSnapshot(positionsQuery, (snapshot) => {
      const list = [];
      snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
      setPositions(list);
    }, (err) => {
      console.error('Positions listener error:', err);
      getJobPositions().then(setPositions);
    });

    const applicantsRef = collection(db, 'applicants');
    const applicantsQuery = query(applicantsRef);
    const unsubApplicants = onSnapshot(applicantsQuery, (snapshot) => {
      const list = [];
      snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const dateA = a.appliedDate ? new Date(a.appliedDate).getTime() : 0;
        const dateB = b.appliedDate ? new Date(b.appliedDate).getTime() : 0;
        return dateB - dateA;
      });
      setApplicants(list);
    }, (err) => {
      console.error('Applicants listener error:', err);
      getApplicants().then(setApplicants);
    });

    const overridesRef = doc(db, 'hiringReportOverrides', REPORT_OVERRIDES_DOC);
    const unsubOverrides = onSnapshot(overridesRef, (snapshot) => {
      const data = snapshot.data();
      setReportOverrides(data?.overrides || {});
    }, () => setReportOverrides({}));

    return () => {
      unsubPositions();
      unsubApplicants();
      unsubOverrides();
    };
  }, []);

  useEffect(() => { setLoading(false); }, [positions, applicants]);

  useEffect(() => {
    if (activeTab === 'report') setTimeout(() => generateReport(), 100);
  }, [activeTab, startDate, endDate, applicants]);

  // Display count: manual override if set, otherwise auto from applicant status
  const getReportDisplayCount = (school, status) => {
    const override = reportOverrides[school]?.[status];
    if (override !== undefined && override !== null) return Number(override) || 0;
    return reportData?.[school]?.[status] ?? 0;
  };

  const getReportDisplayTotal = (school) => {
    return REPORT_STATUS_COLUMNS.reduce((sum, status) => sum + getReportDisplayCount(school, status), 0);
  };

  const openManualValuesModal = () => {
    const form = {};
    SCHOOLS.forEach(school => {
      form[school] = {};
      REPORT_STATUS_COLUMNS.forEach(status => {
        const val = reportOverrides[school]?.[status];
        form[school][status] = val !== undefined && val !== null ? String(val) : '';
      });
    });
    setManualValuesForm(form);
    setShowManualValuesModal(true);
  };

  const handleManualValueChange = (school, status, value) => {
    setManualValuesForm(prev => ({
      ...prev,
      [school]: { ...(prev[school] || {}), [status]: value }
    }));
  };

  const handleSaveManualValues = async () => {
    const overrides = {};
    SCHOOLS.forEach(school => {
      REPORT_STATUS_COLUMNS.forEach(status => {
        const raw = manualValuesForm[school]?.[status];
        const trimmed = typeof raw === 'string' ? raw.trim() : '';
        if (trimmed !== '') {
          const num = Number(trimmed);
          if (!Number.isNaN(num) && num >= 0) {
            if (!overrides[school]) overrides[school] = {};
            overrides[school][status] = num;
          }
        }
      });
    });
    try {
      setSubmitting(true);
      await setDoc(doc(db, 'hiringReportOverrides', REPORT_OVERRIDES_DOC), { overrides });
      setShowManualValuesModal(false);
    } catch (err) {
      console.error(err);
      alert('Failed to save values.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetFormToAuto = () => {
    const form = {};
    SCHOOLS.forEach(school => {
      form[school] = {};
      REPORT_STATUS_COLUMNS.forEach(status => { form[school][status] = ''; });
    });
    setManualValuesForm(form);
  };

  const handleClearAllOverrides = async () => {
    if (!confirm('Clear all manual values and use only auto counts from applicants?')) return;
    try {
      setSubmitting(true);
      await setDoc(doc(db, 'hiringReportOverrides', REPORT_OVERRIDES_DOC), { overrides: {} });
      setShowManualValuesModal(false);
    } catch (err) {
      alert('Failed to clear.');
    } finally {
      setSubmitting(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [positionsData, applicantsData] = await Promise.all([getJobPositions(), getApplicants()]);
      setPositions(positionsData);
      setApplicants(applicantsData);
      if (activeTab === 'report') setTimeout(() => generateReport(), 100);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = () => {
    const schoolStats = {};
    SCHOOLS.forEach(school => {
      schoolStats[school] = { total: 0 };
      REPORT_STATUS_COLUMNS.forEach(col => { schoolStats[school][col] = 0; });
    });
    const currentApplicants = applicants || [];
    if (currentApplicants.length === 0) {
      setReportData(schoolStats);
      return;
    }
    let filtered = [...currentApplicants];
    if (startDate || endDate) {
      filtered = filtered.filter(applicant => {
        if (!applicant.appliedDate) return false;
        const d = new Date(applicant.appliedDate);
        if (startDate && d < new Date(startDate)) return false;
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (d > end) return false;
        }
        return true;
      });
    }
    filtered.forEach(applicant => {
      const school = applicant.school || 'Unknown';
      let status = applicant.interviewStatus || 'Pending';
      if (status === 'Selected') status = 'Hired';
      if (schoolStats[school]) {
        if (schoolStats[school][status] !== undefined) schoolStats[school][status]++;
        schoolStats[school].total++;
      }
    });
    setReportData(schoolStats);
  };

  const formatDateTime = (timestamp) => {
    if (!timestamp) return '—';
    try {
      const d = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp?.seconds ? timestamp.seconds * 1000 : timestamp);
      return d.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
    } catch (_) { return '—'; }
  };

  const handleResumeUpload = async (file) => {
    setUploadingResume(true);
    try {
      const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      if (!allowed.includes(file.type) && !/\.(pdf|doc|docx|txt)$/i.test(file.name)) throw new Error('Only PDF, DOC, DOCX, TXT allowed');
      const name = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const storageRef = ref(storage, `resumes/${Date.now()}_${name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return { downloadURL, fileName: file.name };
    } finally {
      setUploadingResume(false);
    }
  };

  const handleAddPosition = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addJobPosition({
        title: formData.title, location: formData.location, status: formData.status, comments: formData.comments,
        classroom: formData.classroom || '', preferredHours: formData.preferredHours || '', minPay: formData.minPay ? Number(formData.minPay) : null, maxPay: formData.maxPay ? Number(formData.maxPay) : null, rateOption: formData.rateOption || 'Hourly', jobType: formData.jobType || 'Full-Time', preferredQualification: formData.preferredQualification || ''
      });
      setShowAddModal(false);
      setFormData(initialPositionForm());
      await loadData();
    } catch (error) {
      alert('Error adding position. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddApplicant = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (addApplicantFormData.phoneNumber || addApplicantFormData.email) {
        const existing = await getApplicants();
        const dup = existing.find(a =>
          (addApplicantFormData.phoneNumber && a.phoneNumber?.replace(/\D/g, '') === addApplicantFormData.phoneNumber.replace(/\D/g, '')) ||
          (addApplicantFormData.email && a.email?.toLowerCase() === addApplicantFormData.email.toLowerCase())
        );
        if (dup) {
          alert('An applicant with this phone or email already exists.');
          setSubmitting(false);
          return;
        }
      }
      let resumeUrl = null, resumeFileName = null;
      if (resumeFile) {
        const r = await handleResumeUpload(resumeFile);
        resumeUrl = r.downloadURL;
        resumeFileName = r.fileName;
      }
      await addApplicant({
        name: addApplicantFormData.name.trim(),
        email: addApplicantFormData.email.trim(),
        phoneNumber: addApplicantFormData.phoneNumber.trim(),
        comments: addApplicantFormData.comments.trim(),
        appliedPosition: addApplicantFormData.appliedPosition || '',
        school: addApplicantFormData.school || '',
        appliedDate: new Date().toISOString().split('T')[0],
        interviewStatus: addApplicantFormData.interviewStatus || 'Pending',
        resumeUrl,
        resumeFileName
      });
      setShowAddApplicantModal(false);
      setAddApplicantFormData({ name: '', email: '', phoneNumber: '', comments: '', appliedPosition: '', school: '', interviewStatus: 'Pending' });
      setResumeFile(null);
      setResumeFileName('');
      await loadData();
    } catch (error) {
      alert('Error adding applicant. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditPosition = (position) => {
    setSelectedPosition(position);
    setFormData({
      title: position.title || '', location: position.location || '', status: position.status || 'Open', comments: position.comments || '',
      classroom: position.classroom || '', preferredHours: position.preferredHours || '', minPay: position.minPay != null ? String(position.minPay) : '', maxPay: position.maxPay != null ? String(position.maxPay) : '', rateOption: position.rateOption || 'Hourly', jobType: position.jobType || 'Full-Time', preferredQualification: position.preferredQualification || ''
    });
    setShowEditModal(true);
  };

  const handleUpdatePosition = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateJobPosition(selectedPosition.id, {
        title: formData.title, location: formData.location, status: formData.status, comments: formData.comments,
        classroom: formData.classroom || '', preferredHours: formData.preferredHours || '', minPay: formData.minPay ? Number(formData.minPay) : null, maxPay: formData.maxPay ? Number(formData.maxPay) : null, rateOption: formData.rateOption || 'Hourly', jobType: formData.jobType || 'Full-Time', preferredQualification: formData.preferredQualification || ''
      });
      setShowEditModal(false);
      setSelectedPosition(null);
      await loadData();
    } catch (error) {
      alert('Error updating position.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewApplicants = (position) => {
    setSelectedPosition(position);
    setPositionApplicants(applicants.filter(a => a.appliedPosition === position.title && a.school === position.location));
    setShowApplicantModal(true);
  };

  const handleEditApplicantStatus = (applicant) => {
    setSelectedApplicant(applicant);
    const status = applicant.interviewStatus || 'Pending';
    setApplicantFormData({ interviewStatus: status === 'Selected' ? 'Hired' : status });
  };

  const handleUpdateApplicantStatus = async () => {
    if (!selectedApplicant) return;
    try {
      setSubmitting(true);
      await updateApplicant(selectedApplicant.id, { interviewStatus: applicantFormData.interviewStatus });
      await loadData();
      setSelectedApplicant(null);
    } catch (error) {
      alert('Error updating status.');
    } finally {
      setSubmitting(false);
    }
  };

  const openReportUpdate = (school, status) => {
    setReportUpdateCell({ school, status });
    setReportApplicantStatusEdits({});
  };

  const reportUpdateApplicants = reportUpdateCell ? applicants.filter(a => {
    if (a.school !== reportUpdateCell.school) return false;
    const s = a.interviewStatus || 'Pending';
    return s === reportUpdateCell.status || (reportUpdateCell.status === 'Hired' && s === 'Selected');
  }) : [];

  const handleReportUpdateStatus = (applicantId, newStatus) => {
    setReportApplicantStatusEdits(prev => ({ ...prev, [applicantId]: newStatus }));
  };

  const handleSaveReportUpdates = async () => {
    const entries = Object.entries(reportApplicantStatusEdits);
    if (entries.length === 0) {
      setReportUpdateCell(null);
      return;
    }
    setSubmitting(true);
    try {
      for (const [id, status] of entries) {
        await updateApplicant(id, { interviewStatus: status });
      }
      setReportUpdateCell(null);
      setReportApplicantStatusEdits({});
    } catch (error) {
      alert('Error updating statuses.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status) => ({ 'Interview Scheduled': Clock, 'Interview Attended': UserCheck, 'Selected': CheckCircle, 'Hired': CheckCircle, 'Rejected': XCircle, 'NoShow': UserX, 'Pending': AlertCircle }[status] || AlertCircle);
  const getStatusColor = (status) => ({ 'Interview Scheduled': 'bg-blue-100 text-blue-800', 'Interview Attended': 'bg-purple-100 text-purple-800', 'Selected': 'bg-green-100 text-green-800', 'Hired': 'bg-green-100 text-green-800', 'Rejected': 'bg-red-100 text-red-800', 'NoShow': 'bg-orange-100 text-orange-800', 'Pending': 'bg-yellow-100 text-yellow-800' }[status] || 'bg-gray-100 text-gray-800');
  const displayStatus = (status) => (status === 'Selected' ? 'Hired' : status) || 'Pending';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Hiring Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage job positions and track hiring reports</p>
        </div>
      </header>

      <div className="flex h-[calc(100vh-5rem)]">
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <nav className="flex-1 p-4 space-y-2">
            <button onClick={() => setActiveTab('report')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${activeTab === 'report' ? 'bg-purple-100 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`}>
              <FileText className="w-5 h-5" /> <span>Hiring Report</span>
            </button>
            <button onClick={() => setActiveTab('jobs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${activeTab === 'jobs' ? 'bg-purple-100 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`}>
              <Briefcase className="w-5 h-5" /> <span>Jobs</span>
            </button>
            <button onClick={() => setActiveTab('applicants')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${activeTab === 'applicants' ? 'bg-purple-100 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-100'}`}>
              <Users className="w-5 h-5" /> <span>Applicants</span>
            </button>
          </nav>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'jobs' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Jobs</h2>
                <button onClick={() => setShowAddModal(true)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Add Position
                </button>
              </div>
              <p className="text-gray-600 mb-6">Open Positions and Closed Positions by location with date and time.</p>
              {loading ? <div className="text-center text-gray-500 py-12">Loading...</div> : positions.length === 0 ? (
                <div className="text-center py-12"><Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-semibold text-gray-600">No positions yet</h3></div>
              ) : (
                <div className="space-y-6">
                  {SCHOOLS.map(school => {
                    const openPositions = positions.filter(p => p.location === school && (p.status || 'Open').toLowerCase().replace(/\s/g, '') !== 'closed');
                    const closedPositions = positions.filter(p => p.location === school && (p.status || '').toLowerCase().replace(/\s/g, '') === 'closed');
                    const locationApplicantsCount = applicants.filter(a => a.school === school).length;
                    if (openPositions.length === 0 && closedPositions.length === 0) return null;
                    return (
                      <div key={school} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-purple-600" />
                            <h3 className="text-xl font-semibold text-gray-900">{school}</h3>
                          </div>
                          <button onClick={() => { setSelectedPosition({ id: `location-${school}`, title: school, location: school }); setPositionApplicants(applicants.filter(a => a.school === school)); setShowApplicantModal(true); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-purple-600 hover:bg-purple-50 rounded-lg">
                            <Users className="w-4 h-4" /> Applicants ({locationApplicantsCount})
                          </button>
                        </div>

                        {openPositions.length > 0 && (
                          <div className="mb-6">
                            <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2"><span className="w-2 h-5 bg-green-500 rounded" /> Open Positions</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {openPositions.map(position => {
                                const posApplicants = applicants.filter(a => a.appliedPosition === position.title && a.school === position.location);
                                const statusLower = (position.status || 'Open').toLowerCase().replace(/\s/g, '');
                                const statusColor = statusLower === 'open' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700';
                                return (
                                  <div key={position.id} className="border border-gray-200 rounded-lg p-4 bg-white">
                                    <div className="flex justify-between items-start mb-3">
                                      <h4 className="font-semibold text-gray-900 flex-1">{position.title || 'Untitled'}</h4>
                                      <button onClick={() => handleEditPosition(position)} className="p-1 text-gray-400 hover:text-purple-600" title="Edit"><Edit2 className="w-4 h-4" /></button>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex items-center gap-2 text-gray-600"><strong>Status:</strong> <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${statusColor}`}>{position.status || 'Open'}</span></div>
                                      <div className="flex items-center gap-2 text-gray-600"><Calendar className="w-4 h-4 flex-shrink-0" /><strong>Date & time:</strong> {formatDateTime(position.updatedAt || position.createdAt)}</div>
                                      <button onClick={() => handleViewApplicants(position)} className="mt-2 w-full text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 py-1.5 rounded hover:bg-purple-50">
                                        <Users className="w-4 h-4" /> Applicants ({posApplicants.length})
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {closedPositions.length > 0 && (
                          <div>
                            <h4 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2"><span className="w-2 h-5 bg-gray-400 rounded" /> Closed Positions</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {closedPositions.map(position => {
                                const posApplicants = applicants.filter(a => a.appliedPosition === position.title && a.school === position.location);
                                return (
                                  <div key={position.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                                    <div className="flex justify-between items-start mb-3">
                                      <h4 className="font-semibold text-gray-900 flex-1">{position.title || 'Untitled'}</h4>
                                      <button onClick={() => handleEditPosition(position)} className="p-1 text-gray-400 hover:text-purple-600" title="Edit"><Edit2 className="w-4 h-4" /></button>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex items-center gap-2 text-gray-600"><strong>Status:</strong> <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">Closed</span></div>
                                      <div className="flex items-center gap-2 text-gray-600"><Calendar className="w-4 h-4 flex-shrink-0" /><strong>Date & time:</strong> {formatDateTime(position.updatedAt || position.createdAt)}</div>
                                      <button onClick={() => handleViewApplicants(position)} className="mt-2 w-full text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 py-1.5 rounded hover:bg-purple-50">
                                        <Users className="w-4 h-4" /> Applicants ({posApplicants.length})
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {positions.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-lg border"><p className="text-gray-500">No positions found</p></div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'report' && (
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Hiring Report</h2>
              <p className="text-gray-600 mb-4">Counts update automatically from applicant status. You can also enter numerical values to override.</p>
              <div className="flex flex-wrap gap-3 mb-6">
                <button type="button" onClick={openManualValuesModal} className="px-4 py-2 bg-white border border-purple-600 text-purple-600 rounded-lg font-medium hover:bg-purple-50">
                  Enter numerical values
                </button>
              </div>
              <div className="bg-white rounded-lg border p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date Range</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">End Date</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
                </div>
              </div>
              {reportData && (
                <div className="space-y-6">
                  {SCHOOLS.map(school => {
                    const total = getReportDisplayTotal(school);
                    return (
                      <div key={school} className="bg-white rounded-lg shadow-sm border p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-purple-600" />{school} <span className="text-sm font-normal text-gray-500">({total} total)</span></h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                          {REPORT_STATUS_COLUMNS.map(status => {
                            const Icon = getStatusIcon(status);
                            const count = getReportDisplayCount(school, status);
                            return (
                              <button key={status} type="button" onClick={() => openReportUpdate(school, status)} className="border border-gray-200 rounded-lg p-4 text-center hover:border-purple-400 hover:bg-purple-50/50 transition-colors text-left">
                                <Icon className={`w-8 h-8 mx-auto mb-2 ${getStatusColor(status).split(' ')[1]}`} />
                                <div className="text-2xl font-bold text-gray-900">{count}</div>
                                <div className="text-xs text-gray-600">{status}</div>
                                <div className="text-xs text-purple-600 mt-1 font-medium">Click to update</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {!reportData && <div className="text-center py-12 bg-white rounded-lg border text-gray-500">Loading report data...</div>}
            </div>
          )}

          {activeTab === 'applicants' && (
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Applicants</h2>
                <button onClick={() => { setAddApplicantFormData({ name: '', email: '', phoneNumber: '', comments: '', appliedPosition: '', school: '', interviewStatus: 'Pending' }); setResumeFile(null); setResumeFileName(''); setShowAddApplicantModal(true); }} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Add Applicant
                </button>
              </div>
              {loading ? <div className="text-center text-gray-500 py-12">Loading...</div> : applicants.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border"><Users className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-semibold text-gray-600">No applicants yet</h3><p className="text-gray-500">Click Add Applicant to add your first applicant.</p></div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th></tr></thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {applicants.map(applicant => (
                        <tr key={applicant.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-900">{applicant.name || '—'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{applicant.email || '—'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{applicant.phoneNumber || '—'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{applicant.appliedPosition || '—'}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{applicant.school || '—'}</td>
                          <td className="px-6 py-4"><span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(applicant.interviewStatus || 'Pending')}`}>{displayStatus(applicant.interviewStatus)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
            <div className="flex justify-between items-center p-6 border-b"><h3 className="text-2xl font-semibold text-gray-900">Add New Position</h3><button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button></div>
            <form onSubmit={handleAddPosition} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label><select required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"><option value="">Select a job title</option>{JOB_TITLES.map(title => <option key={title} value={title}>{title}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Location *</label><select required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"><option value="">Select a location</option>{SCHOOLS.map(school => <option key={school} value={school}>{school}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Status *</label><select required value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">{POSITION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Classroom</label><input type="text" value={formData.classroom} onChange={(e) => setFormData({ ...formData, classroom: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="e.g. Infant Room A" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Preferred Hours</label><input type="text" value={formData.preferredHours} onChange={(e) => setFormData({ ...formData, preferredHours: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="e.g. 8:00 AM – 5:00 PM" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Minimum Pay</label><input type="number" min="0" step="0.01" value={formData.minPay} onChange={(e) => setFormData({ ...formData, minPay: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="0" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Maximum Pay</label><input type="number" min="0" step="0.01" value={formData.maxPay} onChange={(e) => setFormData({ ...formData, maxPay: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="0" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Rate Options</label><div className="flex gap-4 pt-2"><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOption" value="Hourly" checked={formData.rateOption === 'Hourly'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Hourly</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOption" value="Monthly" checked={formData.rateOption === 'Monthly'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Monthly</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOption" value="Annually" checked={formData.rateOption === 'Annually'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Annually</label></div></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label><div className="flex gap-4 pt-2"><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="jobType" value="Full-Time" checked={formData.jobType === 'Full-Time'} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Full-Time</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="jobType" value="Part-Time" checked={formData.jobType === 'Part-Time'} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Part-Time</label></div></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Preferred Qualification</label><textarea value={formData.preferredQualification} onChange={(e) => setFormData({ ...formData, preferredQualification: e.target.value })} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="Degree, certifications, experience requirements, etc." /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Comments</label><textarea value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="Enter any comments..." /></div>
              <div className="flex justify-end gap-3 pt-4 border-t"><button type="button" onClick={() => setShowAddModal(false)} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" disabled={submitting} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50">{submitting ? 'Adding...' : 'Add Position'}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Add Applicant Modal */}
      {showAddApplicantModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b"><h3 className="text-2xl font-semibold text-gray-900">Add Applicant</h3><button onClick={() => { setShowAddApplicantModal(false); setResumeFile(null); setResumeFileName(''); }} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button></div>
            <form onSubmit={handleAddApplicant} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Name *</label><input type="text" required value={addApplicantFormData.name} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Email address *</label><input type="email" required value={addApplicantFormData.email} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, email: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label><input type="tel" required value={addApplicantFormData.phoneNumber} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, phoneNumber: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Comments</label><textarea value={addApplicantFormData.comments} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, comments: e.target.value })} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Upload Resume</label><label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"><div className="flex flex-col items-center pt-4 pb-4">{resumeFile ? <><File className="w-8 h-8 text-purple-600 mb-2" /><p className="text-sm font-medium text-gray-700">{resumeFileName}</p></> : <><Upload className="w-8 h-8 text-gray-400 mb-2" /><p className="text-sm text-gray-500">Click to upload (PDF, DOC, DOCX, TXT)</p></>}</div><input type="file" className="hidden" accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(e) => { const f = e.target.files[0]; if (f && f.size <= 10*1024*1024) { setResumeFile(f); setResumeFileName(f.name); } }} /></label>{resumeFile && <button type="button" onClick={() => { setResumeFile(null); setResumeFileName(''); }} className="mt-2 text-sm text-red-600">Remove file</button>}</div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Status</label><select value={addApplicantFormData.interviewStatus} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, interviewStatus: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"><option value="">Select status</option>{INTERVIEW_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-2">Applied Position</label><select value={addApplicantFormData.appliedPosition} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, appliedPosition: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="">Select position</option>{JOB_TITLES.map(t => <option key={t} value={t}>{t}</option>)}</select></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Location</label><select value={addApplicantFormData.school} onChange={(e) => setAddApplicantFormData({ ...addApplicantFormData, school: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg"><option value="">Select location</option>{SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}</select></div></div>
              <div className="flex justify-end gap-3 pt-4 border-t"><button type="button" onClick={() => { setShowAddApplicantModal(false); setResumeFile(null); setResumeFileName(''); }} className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" disabled={submitting} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50">{submitting ? 'Adding...' : 'Add Applicant'}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Position Modal */}
      {showEditModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b"><h3 className="text-2xl font-semibold text-gray-900">Edit Position</h3><button onClick={() => { setShowEditModal(false); setSelectedPosition(null); }} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button></div>
            <form onSubmit={handleUpdatePosition} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label><select required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"><option value="">Select</option>{JOB_TITLES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Location *</label><select required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"><option value="">Select</option>{SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Status *</label><select required value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg">{POSITION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Classroom</label><input type="text" value={formData.classroom} onChange={(e) => setFormData({ ...formData, classroom: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Preferred Hours</label><input type="text" value={formData.preferredHours} onChange={(e) => setFormData({ ...formData, preferredHours: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="e.g. 8:00 AM – 5:00 PM" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Minimum Pay</label><input type="number" min="0" step="0.01" value={formData.minPay} onChange={(e) => setFormData({ ...formData, minPay: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Maximum Pay</label><input type="number" min="0" step="0.01" value={formData.maxPay} onChange={(e) => setFormData({ ...formData, maxPay: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Rate Options</label><div className="flex gap-4 pt-2"><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOptionEdit" value="Hourly" checked={formData.rateOption === 'Hourly'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Hourly</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOptionEdit" value="Monthly" checked={formData.rateOption === 'Monthly'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Monthly</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="rateOptionEdit" value="Annually" checked={formData.rateOption === 'Annually'} onChange={(e) => setFormData({ ...formData, rateOption: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Annually</label></div></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label><div className="flex gap-4 pt-2"><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="jobTypeEdit" value="Full-Time" checked={formData.jobType === 'Full-Time'} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Full-Time</label><label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="jobTypeEdit" value="Part-Time" checked={formData.jobType === 'Part-Time'} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })} className="rounded border-gray-300 text-purple-600 focus:ring-purple-500" /> Part-Time</label></div></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Preferred Qualification</label><textarea value={formData.preferredQualification} onChange={(e) => setFormData({ ...formData, preferredQualification: e.target.value })} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500" placeholder="Degree, certifications, experience requirements, etc." /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Comments</label><textarea value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg" /></div>
              <div className="flex justify-end gap-3 pt-4 border-t"><button type="button" onClick={() => { setShowEditModal(false); setSelectedPosition(null); }} className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button><button type="submit" disabled={submitting} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50">{submitting ? 'Updating...' : 'Update Position'}</button></div>
            </form>
          </div>
        </div>
      )}

      {/* View Applicants Modal */}
      {showApplicantModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <div><h3 className="text-2xl font-semibold text-gray-900">{selectedPosition.id?.startsWith('location-') ? `Applicants at ${selectedPosition.location}` : `Applicants for ${selectedPosition.title}`}</h3><p className="text-sm text-gray-600 mt-1">{selectedPosition.id?.startsWith('location-') ? 'All positions at this location' : selectedPosition.location}</p></div>
              <button onClick={() => { setShowApplicantModal(false); setSelectedPosition(null); setPositionApplicants([]); }} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6">
              {positionApplicants.length === 0 ? <div className="text-center py-12"><Users className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-lg font-semibold text-gray-600">No applicants yet</h3></div> : (
                <div className="space-y-4">
                  {positionApplicants.map(applicant => (
                    <div key={applicant.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1"><h4 className="font-semibold text-gray-900 mb-1">{applicant.name || 'N/A'}</h4><div className="text-sm text-gray-600">Phone: {applicant.phoneNumber || 'N/A'}</div><div className="text-sm text-gray-600">Email: {applicant.email || 'N/A'}</div></div>
                        <div className="flex items-center gap-3">
                          {selectedApplicant?.id === applicant.id ? (
                            <div className="flex items-center gap-2">
                              <select value={applicantFormData.interviewStatus} onChange={(e) => setApplicantFormData({ interviewStatus: e.target.value })} className="px-3 py-1 border rounded-lg text-sm">{INTERVIEW_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select>
                              <button onClick={handleUpdateApplicantStatus} disabled={submitting} className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm disabled:opacity-50">Save</button>
                              <button onClick={() => setSelectedApplicant(null)} className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm">Cancel</button>
                            </div>
                          ) : (<><span className={`px-3 py-1 rounded text-xs font-medium ${getStatusColor(applicant.interviewStatus || 'Pending')}`}>{displayStatus(applicant.interviewStatus)}</span><button onClick={() => handleEditApplicantStatus(applicant)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" title="Edit Status"><Edit2 className="w-4 h-4" /></button></>)}
                        </div>
                      </div>
                      {applicant.resumeUrl && <div className="mt-3 pt-3 border-t"><a href={applicant.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-2"><File className="w-4 h-4" />View Resume</a></div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hiring Report – Enter numerical values modal */}
      {showManualValuesModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h3 className="text-2xl font-semibold text-gray-900">Enter numerical values</h3>
                <p className="text-sm text-gray-600 mt-1">Override counts per school and status. Leave blank to use auto count from applicant status.</p>
              </div>
              <button onClick={() => setShowManualValuesModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">School</th>
                    {REPORT_STATUS_COLUMNS.map(s => <th key={s} className="px-3 py-3 text-center text-xs font-medium text-gray-600 border-b whitespace-nowrap">{s}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {SCHOOLS.map(school => (
                    <tr key={school} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap">{school}</td>
                      {REPORT_STATUS_COLUMNS.map(status => (
                        <td key={status} className="px-2 py-2">
                          <input type="number" min="0" step="1" value={manualValuesForm[school]?.[status] ?? ''} onChange={(e) => handleManualValueChange(school, status, e.target.value)} className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm text-center focus:ring-2 focus:ring-purple-500" placeholder="Auto" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap gap-3 mt-6">
                <button type="button" onClick={handleResetFormToAuto} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Reset form to auto</button>
                <button type="button" onClick={handleClearAllOverrides} className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50">Clear all overrides</button>
                <button type="button" onClick={handleSaveManualValues} disabled={submitting} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50">{submitting ? 'Saving...' : 'Save values'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hiring Report – Update applicant statuses modal */}
      {reportUpdateCell && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h3 className="text-2xl font-semibold text-gray-900">Update values – {reportUpdateCell.school}</h3>
                <p className="text-sm text-gray-600 mt-1">Applicants with status: {reportUpdateCell.status}. Change status below and save.</p>
              </div>
              <button onClick={() => { setReportUpdateCell(null); setReportApplicantStatusEdits({}); }} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6">
              {reportUpdateApplicants.length === 0 ? (
                <div className="text-center py-12 text-gray-500">No applicants in this category.</div>
              ) : (
                <div className="space-y-4">
                  {reportUpdateApplicants.map(applicant => {
                    const currentStatus = applicant.interviewStatus || 'Pending';
                    const editedStatus = reportApplicantStatusEdits[applicant.id] !== undefined ? reportApplicantStatusEdits[applicant.id] : currentStatus;
                    return (
                      <div key={applicant.id} className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 rounded-lg p-4">
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900">{applicant.name || 'N/A'}</div>
                          <div className="text-sm text-gray-600">{applicant.email || '—'} · {applicant.phoneNumber || '—'}</div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-sm text-gray-500">Status:</span>
                          <select value={editedStatus} onChange={(e) => handleReportUpdateStatus(applicant.id, e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500">
                            {INTERVIEW_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button type="button" onClick={() => { setReportUpdateCell(null); setReportApplicantStatusEdits({}); }} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleSaveReportUpdates} disabled={submitting || Object.keys(reportApplicantStatusEdits).length === 0} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                  {submitting ? 'Saving...' : 'Save updates'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
