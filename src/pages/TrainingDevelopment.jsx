import { useState, useEffect } from 'react';
import { GraduationCap, Calendar, Book, Award, Users, FileText, Upload, Download, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { uploadHandbook, getHandbooks, deleteHandbook } from '../services/handbookService';
import NutrientViewer from '../components/NutrientViewer';

export default function TrainingDevelopment() {
  const { isAdmin } = useAuth();
  const [showNewHireManual, setShowNewHireManual] = useState(false);
  const [handbooks, setHandbooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [viewingHandbook, setViewingHandbook] = useState(null);
  
  // Director/AD Training Plans state
  const [showDirectorTrainingPlans, setShowDirectorTrainingPlans] = useState(false);
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [loadingTrainingPlans, setLoadingTrainingPlans] = useState(false);
  const [uploadingTrainingPlans, setUploadingTrainingPlans] = useState(false);
  const [uploadErrorTrainingPlans, setUploadErrorTrainingPlans] = useState(null);
  const [uploadSuccessTrainingPlans, setUploadSuccessTrainingPlans] = useState(false);
  const [selectedFileTrainingPlans, setSelectedFileTrainingPlans] = useState(null);
  const [fileNameTrainingPlans, setFileNameTrainingPlans] = useState('');
  const [viewingTrainingPlan, setViewingTrainingPlan] = useState(null);

  useEffect(() => {
    if (showNewHireManual) {
      loadHandbooks();
    }
  }, [showNewHireManual]);

  useEffect(() => {
    if (showDirectorTrainingPlans) {
      loadTrainingPlans();
    }
  }, [showDirectorTrainingPlans]);


  const loadHandbooks = async () => {
    setLoading(true);
    try {
      const handbooksList = await getHandbooks('new-hire-manual');
      setHandbooks(handbooksList);
    } catch (error) {
      console.error('Error loading handbooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-word.document.macroEnabled.12',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      
      const allowedExtensions = /\.(pdf|doc|docx|xls|xlsx)$/i;
      const isValidType = allowedTypes.includes(file.type) || file.name.match(allowedExtensions);
      
      if (!isValidType) {
        setUploadError('Only PDF, Word documents (.doc, .docx), and Excel files (.xls, .xlsx) are allowed');
        setSelectedFile(null);
        return;
      }
      
      setSelectedFile(file);
      setFileName(file.name);
      setUploadError(null);
      setUploadSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const result = await uploadHandbook(selectedFile, fileName || undefined);
      setUploadSuccess(true);
      setSelectedFile(null);
      setFileName('');
      // Reset file input
      const fileInput = document.getElementById('handbook-file-input');
      if (fileInput) fileInput.value = '';
      
      // Reload handbooks
      await loadHandbooks();
      
      // Clear success message after 3 seconds
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      setUploadError(error.message || 'Failed to upload handbook. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (handbookId, storagePath) => {
    if (!window.confirm('Are you sure you want to delete this handbook?')) {
      return;
    }

    try {
      await deleteHandbook(handbookId, storagePath);
      // If deleting the currently viewed handbook, close the modal
      if (viewingHandbook?.id === handbookId) {
        setViewingHandbook(null);
      }
      await loadHandbooks();
    } catch (error) {
      console.error('Error deleting handbook:', error);
      alert('Failed to delete handbook. Please try again.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Director/AD Training Plans functions
  const loadTrainingPlans = async () => {
    setLoadingTrainingPlans(true);
    try {
      const plansList = await getHandbooks('director-ad-training-plans');
      setTrainingPlans(plansList);
    } catch (error) {
      console.error('Error loading training plans:', error);
    } finally {
      setLoadingTrainingPlans(false);
    }
  };

  const handleFileSelectTrainingPlans = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-word.document.macroEnabled.12',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      
      const allowedExtensions = /\.(pdf|doc|docx|xls|xlsx)$/i;
      const isValidType = allowedTypes.includes(file.type) || file.name.match(allowedExtensions);
      
      if (!isValidType) {
        setUploadErrorTrainingPlans('Only PDF, Word documents (.doc, .docx), and Excel files (.xls, .xlsx) are allowed');
        setSelectedFileTrainingPlans(null);
        return;
      }
      
      setSelectedFileTrainingPlans(file);
      setFileNameTrainingPlans(file.name);
      setUploadErrorTrainingPlans(null);
      setUploadSuccessTrainingPlans(false);
    }
  };

  const handleUploadTrainingPlans = async () => {
    if (!selectedFileTrainingPlans) {
      setUploadErrorTrainingPlans('Please select a file to upload');
      return;
    }

    setUploadingTrainingPlans(true);
    setUploadErrorTrainingPlans(null);
    setUploadSuccessTrainingPlans(false);

    try {
      const result = await uploadHandbook(selectedFileTrainingPlans, fileNameTrainingPlans || undefined, 'director-ad-training-plans');
      setUploadSuccessTrainingPlans(true);
      setSelectedFileTrainingPlans(null);
      setFileNameTrainingPlans('');
      const fileInput = document.getElementById('training-plans-file-input');
      if (fileInput) fileInput.value = '';
      
      await loadTrainingPlans();
      setTimeout(() => setUploadSuccessTrainingPlans(false), 3000);
    } catch (error) {
      setUploadErrorTrainingPlans(error.message || 'Failed to upload training plan. Please try again.');
    } finally {
      setUploadingTrainingPlans(false);
    }
  };

  const handleDeleteTrainingPlan = async (planId, storagePath) => {
    if (!window.confirm('Are you sure you want to delete this training plan?')) {
      return;
    }

    try {
      await deleteHandbook(planId, storagePath);
      if (viewingTrainingPlan?.id === planId) {
        setViewingTrainingPlan(null);
      }
      await loadTrainingPlans();
    } catch (error) {
      console.error('Error deleting training plan:', error);
      alert('Failed to delete training plan. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Training & Development</h1>
        <p className="text-gray-600">Access training plans, calendars, manuals, certificates, and resources.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Director/AD Training Plans</h2>
          </div>
          <p className="text-gray-600 mb-4">View training plans for directors and assistant directors.</p>
          <div className="flex gap-2 flex-wrap">
            <button 
              className="btn-primary"
              onClick={() => setShowDirectorTrainingPlans(!showDirectorTrainingPlans)}
            >
              {showDirectorTrainingPlans ? 'Hide Plans' : 'View Plans'}
            </button>
            {isAdmin && (
              <button 
                className="btn-secondary flex items-center gap-2"
                onClick={() => setShowDirectorTrainingPlans(true)}
              >
                <Upload className="h-4 w-4" />
                Upload Plan
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Training Calendar</h2>
          </div>
          <p className="text-gray-600 mb-4">View scheduled training sessions and events.</p>
          <button className="btn-primary">View Calendar</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Book className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">New Hire Manual</h2>
          </div>
          <p className="text-gray-600 mb-4">Access the comprehensive new hire training manual.</p>
          <div className="flex gap-2 flex-wrap">
            <button 
              className="btn-primary"
              onClick={() => setShowNewHireManual(!showNewHireManual)}
            >
              {showNewHireManual ? 'Hide Manual' : 'View Manual'}
            </button>
            {isAdmin && (
              <button 
                className="btn-secondary flex items-center gap-2"
                onClick={() => setShowNewHireManual(true)}
              >
                <Upload className="h-4 w-4" />
                Upload Handbook
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Award className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Certificates</h2>
          </div>
          <p className="text-gray-600 mb-4">View and manage training certificates.</p>
          <button className="btn-primary">View Certificates</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Staff Meeting Templates</h2>
          </div>
          <p className="text-gray-600 mb-4">Access templates for staff meetings.</p>
          <button className="btn-primary">View Templates</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <GraduationCap className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Leadership Resources</h2>
          </div>
          <p className="text-gray-600 mb-4">Access resources for leadership development.</p>
          <button className="btn-primary">View Resources</button>
        </div>
      </div>

      {/* New Hire Manual Modal */}
      {showNewHireManual && (
        <div 
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => setShowNewHireManual(false)}
          style={{ zIndex: 9998 }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <Book className="h-6 w-6 text-primary-600" />
                <h2 className="text-2xl font-semibold">New Hire Manual</h2>
              </div>
              <button
                onClick={() => setShowNewHireManual(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">

          {/* Upload Section - Only for Admins */}
          {isAdmin && (
            <div id="upload-handbook-section" className="mb-8 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Handbook Document
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Document (PDF, Word, or Excel)
                  </label>
                  <input
                    id="handbook-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={handleFileSelect}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                  />
                </div>

                {selectedFile && (
                  <div className="p-3 bg-white rounded border border-gray-200">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Selected:</span> {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Size: {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                )}

                {uploadError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{uploadError}</p>
                  </div>
                )}

                {uploadSuccess && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-green-800">Handbook uploaded successfully!</p>
                  </div>
                )}

                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Upload Document
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Handbooks List */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Available Handbooks</h3>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading handbooks...</p>
              </div>
            ) : handbooks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>No handbooks uploaded yet.</p>
                {isAdmin && (
                  <p className="text-sm mt-2">Upload a handbook document to get started.</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {handbooks.map((handbook) => (
                  <div
                    key={handbook.id}
                    className={`p-4 bg-white border border-gray-200 rounded-lg transition-colors ${
                      (handbook.fileType === 'application/pdf' || handbook.fileName?.toLowerCase().endsWith('.pdf'))
                        ? 'cursor-pointer hover:border-primary-300 hover:bg-primary-50 hover:shadow-md'
                        : ''
                    }`}
                    onClick={() => {
                      const isPDF = handbook.fileType === 'application/pdf' || handbook.fileName?.toLowerCase().endsWith('.pdf');
                      if (isPDF) {
                        console.log('Opening handbook:', handbook.fileName);
                        setViewingHandbook(handbook);
                      }
                    }}
                    title={(handbook.fileType === 'application/pdf' || handbook.fileName?.toLowerCase().endsWith('.pdf')) ? "Click to view this handbook" : ""}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="h-5 w-5 text-primary-600" />
                          <h4 className="font-medium text-gray-900">{handbook.fileName}</h4>
                          {(handbook.fileType === 'application/pdf' || handbook.fileName?.toLowerCase().endsWith('.pdf')) && (
                            <span className="text-xs text-primary-600 bg-primary-100 px-2 py-1 rounded">Click to View</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                          <p>Uploaded: {formatDate(handbook.uploadedAt)}</p>
                          <p>Size: {formatFileSize(handbook.fileSize || 0)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={handbook.downloadURL}
                          download={handbook.fileName?.includes('.') ? handbook.fileName : (handbook.originalFileName || handbook.fileName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary flex items-center gap-2 text-sm"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </a>
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(handbook.id, handbook.storagePath)}
                            className="btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:border-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
            </div>
          </div>
        </div>
      )}

      {/* Director/AD Training Plans Modal */}
      {showDirectorTrainingPlans && (
        <div 
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => setShowDirectorTrainingPlans(false)}
          style={{ zIndex: 9998 }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-primary-600" />
                <h2 className="text-2xl font-semibold">Director/AD Training Plans</h2>
              </div>
              <button
                onClick={() => setShowDirectorTrainingPlans(false)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {/* Upload Section - Only for Admins */}
              {isAdmin && (
                <div id="upload-training-plans-section" className="mb-8 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Upload Training Plan Document
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Document (PDF, Word, or Excel)
                      </label>
                      <input
                        id="training-plans-file-input"
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        onChange={handleFileSelectTrainingPlans}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-600 file:text-white hover:file:bg-primary-700 cursor-pointer"
                      />
                    </div>

                    {selectedFileTrainingPlans && (
                      <div className="p-3 bg-white rounded border border-gray-200">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Selected:</span> {selectedFileTrainingPlans.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Size: {formatFileSize(selectedFileTrainingPlans.size)}
                        </p>
                      </div>
                    )}

                    {uploadErrorTrainingPlans && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2">
                        <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800">{uploadErrorTrainingPlans}</p>
                      </div>
                    )}

                    {uploadSuccessTrainingPlans && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-green-800">Training plan uploaded successfully!</p>
                      </div>
                    )}

                    <button
                      onClick={handleUploadTrainingPlans}
                      disabled={!selectedFileTrainingPlans || uploadingTrainingPlans}
                      className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploadingTrainingPlans ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Upload Document
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Training Plans List */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Available Training Plans</h3>
                
                {loadingTrainingPlans ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">Loading training plans...</p>
                  </div>
                ) : trainingPlans.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>No training plans uploaded yet.</p>
                    {isAdmin && (
                      <p className="text-sm mt-2">Upload a training plan document to get started.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {trainingPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className={`p-4 bg-white border border-gray-200 rounded-lg transition-colors ${
                          (plan.fileType === 'application/pdf' || plan.fileName?.toLowerCase().endsWith('.pdf'))
                            ? 'cursor-pointer hover:border-primary-300 hover:bg-primary-50 hover:shadow-md'
                            : ''
                        }`}
                        onClick={() => {
                          const isPDF = plan.fileType === 'application/pdf' || plan.fileName?.toLowerCase().endsWith('.pdf');
                          if (isPDF) {
                            console.log('Opening training plan:', plan.fileName);
                            setViewingTrainingPlan(plan);
                          }
                        }}
                        title={(plan.fileType === 'application/pdf' || plan.fileName?.toLowerCase().endsWith('.pdf')) ? "Click to view this training plan" : ""}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <FileText className="h-5 w-5 text-primary-600" />
                              <h4 className="font-medium text-gray-900">{plan.fileName}</h4>
                              {(plan.fileType === 'application/pdf' || plan.fileName?.toLowerCase().endsWith('.pdf')) && (
                                <span className="text-xs text-primary-600 bg-primary-100 px-2 py-1 rounded">Click to View</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 space-y-1">
                              <p>Uploaded: {formatDate(plan.uploadedAt)}</p>
                              <p>Size: {formatFileSize(plan.fileSize || 0)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4" onClick={(e) => e.stopPropagation()}>
                            <a
                              href={plan.downloadURL}
                              download={plan.fileName?.includes('.') ? plan.fileName : (plan.originalFileName || plan.fileName)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary flex items-center gap-2 text-sm"
                            >
                              <Download className="h-4 w-4" />
                              Download
                            </a>
                            {isAdmin && (
                              <button
                                onClick={() => handleDeleteTrainingPlan(plan.id, plan.storagePath)}
                                className="btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:border-red-300"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Handbook Viewer Modal */}
      {viewingHandbook && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => {
            console.log('Closing modal');
            setViewingHandbook(null);
          }}
          style={{ zIndex: 9999 }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with Tabs (if multiple files) */}
            {handbooks.length > 1 ? (
              <div className="flex flex-col">
                {/* Tabs */}
                <div className="flex items-center border-b border-gray-200 overflow-x-auto">
                  {handbooks.map((handbook) => (
                    <div
                      key={handbook.id}
                      className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                        viewingHandbook.id === handbook.id
                          ? 'border-primary-600 text-primary-600 bg-primary-50'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <button
                        onClick={() => setViewingHandbook(handbook)}
                        className="flex-1 text-left"
                      >
                        {handbook.fileName}
                      </button>
                      <a
                        href={handbook.downloadURL}
                        download={handbook.fileName?.includes('.') ? handbook.fileName : (handbook.originalFileName || handbook.fileName)}
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Download this file"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  ))}
                </div>
                {/* Header Actions */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900 truncate flex-1 mr-4">
                    {viewingHandbook.fileName}
                  </h3>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <a
                      href={viewingHandbook.downloadURL}
                      download={viewingHandbook.fileName?.includes('.') ? viewingHandbook.fileName : (viewingHandbook.originalFileName || viewingHandbook.fileName)}
                      className="btn-primary flex items-center gap-2 text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                    <button
                      onClick={() => setViewingHandbook(null)}
                      className="text-gray-500 hover:text-gray-700 transition-colors"
                      aria-label="Close modal"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Single File Header */
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">{viewingHandbook.fileName}</h3>
                <div className="flex items-center gap-3">
                  <a
                    href={viewingHandbook.downloadURL}
                    download={viewingHandbook.fileName?.includes('.') ? viewingHandbook.fileName : (viewingHandbook.originalFileName || viewingHandbook.fileName)}
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                  <button
                    onClick={() => setViewingHandbook(null)}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
            )}
            
            {/* Modal Content */}
            <div className="flex-1 overflow-hidden bg-gray-50">
              {(() => {
                const isPDF = viewingHandbook.fileType === 'application/pdf' || 
                             viewingHandbook.fileName?.toLowerCase().endsWith('.pdf');
                const isWordDoc = viewingHandbook.fileType === 'application/msword' ||
                                viewingHandbook.fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                                viewingHandbook.fileName?.toLowerCase().endsWith('.doc') ||
                                viewingHandbook.fileName?.toLowerCase().endsWith('.docx');
                const isExcel = viewingHandbook.fileType === 'application/vnd.ms-excel' ||
                               viewingHandbook.fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                               viewingHandbook.fileName?.toLowerCase().endsWith('.xls') ||
                               viewingHandbook.fileName?.toLowerCase().endsWith('.xlsx');

                if (isPDF) {
                  return (
                    <iframe
                      src={viewingHandbook.downloadURL}
                      className="w-full h-full"
                      style={{ minHeight: '600px' }}
                      title={viewingHandbook.fileName}
                    />
                  );
                } else if (isWordDoc || isExcel) {
                  // Use Nutrient Web SDK for Word and Excel files (client-side, no public URL required)
                  return (
                    <NutrientViewer 
                      documentUrl={viewingHandbook.downloadURL}
                      fileName={viewingHandbook.fileName}
                    />
                  );
                } else {
                  return (
                    <div className="p-12 text-center h-full flex flex-col items-center justify-center">
                      <FileText className="h-20 w-20 mx-auto mb-6 text-gray-400" />
                      <p className="text-gray-600 mb-6 text-lg">
                        This file type cannot be previewed in the browser.
                      </p>
                      <a
                        href={viewingHandbook.downloadURL}
                        download={viewingHandbook.fileName?.includes('.') ? viewingHandbook.fileName : (viewingHandbook.originalFileName || viewingHandbook.fileName)}
                        className="btn-primary inline-flex items-center gap-2"
                      >
                        <Download className="h-5 w-5" />
                        Download to View
                      </a>
                    </div>
                  );
                }
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Training Plan Viewer Modal */}
      {viewingTrainingPlan && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => {
            console.log('Closing training plan modal');
            setViewingTrainingPlan(null);
          }}
          style={{ zIndex: 9999 }}
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with Tabs (if multiple files) */}
            {trainingPlans.length > 1 ? (
              <div className="flex flex-col">
                {/* Tabs */}
                <div className="flex items-center border-b border-gray-200 overflow-x-auto">
                  {trainingPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                        viewingTrainingPlan.id === plan.id
                          ? 'border-primary-600 text-primary-600 bg-primary-50'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <button
                        onClick={() => setViewingTrainingPlan(plan)}
                        className="flex-1 text-left"
                      >
                        {plan.fileName}
                      </button>
                      <a
                        href={plan.downloadURL}
                        download={plan.fileName?.includes('.') ? plan.fileName : (plan.originalFileName || plan.fileName)}
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Download this file"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </div>
                  ))}
                </div>
                {/* Header Actions */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900 truncate flex-1 mr-4">
                    {viewingTrainingPlan.fileName}
                  </h3>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <a
                      href={viewingTrainingPlan.downloadURL}
                      download={viewingTrainingPlan.fileName?.includes('.') ? viewingTrainingPlan.fileName : (viewingTrainingPlan.originalFileName || viewingTrainingPlan.fileName)}
                      className="btn-primary flex items-center gap-2 text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                    <button
                      onClick={() => setViewingTrainingPlan(null)}
                      className="text-gray-500 hover:text-gray-700 transition-colors"
                      aria-label="Close modal"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Single File Header */
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">{viewingTrainingPlan.fileName}</h3>
                <div className="flex items-center gap-3">
                  <a
                    href={viewingTrainingPlan.downloadURL}
                    download={viewingTrainingPlan.fileName?.includes('.') ? viewingTrainingPlan.fileName : (viewingTrainingPlan.originalFileName || viewingTrainingPlan.fileName)}
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                  <button
                    onClick={() => setViewingTrainingPlan(null)}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>
            )}
            
            {/* Modal Content */}
            <div className="flex-1 overflow-hidden bg-gray-50">
              {(() => {
                const isPDF = viewingTrainingPlan.fileType === 'application/pdf' || 
                             viewingTrainingPlan.fileName?.toLowerCase().endsWith('.pdf');
                const isWordDoc = viewingTrainingPlan.fileType === 'application/msword' ||
                                viewingTrainingPlan.fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                                viewingTrainingPlan.fileName?.toLowerCase().endsWith('.doc') ||
                                viewingTrainingPlan.fileName?.toLowerCase().endsWith('.docx');
                const isExcel = viewingTrainingPlan.fileType === 'application/vnd.ms-excel' ||
                               viewingTrainingPlan.fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                               viewingTrainingPlan.fileName?.toLowerCase().endsWith('.xls') ||
                               viewingTrainingPlan.fileName?.toLowerCase().endsWith('.xlsx');

                if (isPDF) {
                  return (
                    <iframe
                      src={viewingTrainingPlan.downloadURL}
                      className="w-full h-full"
                      style={{ minHeight: '600px' }}
                      title={viewingTrainingPlan.fileName}
                    />
                  );
                } else if (isWordDoc || isExcel) {
                  // Use Nutrient Web SDK for Word and Excel files (client-side, no public URL required)
                  return (
                    <NutrientViewer 
                      documentUrl={viewingTrainingPlan.downloadURL}
                      fileName={viewingTrainingPlan.fileName}
                    />
                  );
                } else {
                  return (
                    <div className="p-12 text-center h-full flex flex-col items-center justify-center">
                      <FileText className="h-20 w-20 mx-auto mb-6 text-gray-400" />
                      <p className="text-gray-600 mb-6 text-lg">
                        This file type cannot be previewed in the browser.
                      </p>
                      <a
                        href={viewingTrainingPlan.downloadURL}
                        download={viewingTrainingPlan.fileName?.includes('.') ? viewingTrainingPlan.fileName : (viewingTrainingPlan.originalFileName || viewingTrainingPlan.fileName)}
                        className="btn-primary inline-flex items-center gap-2"
                      >
                        <Download className="h-5 w-5" />
                        Download to View
                      </a>
                    </div>
                  );
                }
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

