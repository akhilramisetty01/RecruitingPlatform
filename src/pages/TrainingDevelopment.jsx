import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Calendar, Book, Award, Users, FileText, Upload, Download, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { uploadHandbook, getHandbooks, deleteHandbook } from '../services/handbookService';

export default function TrainingDevelopment() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showNewHireManual, setShowNewHireManual] = useState(false);
  const [handbooks, setHandbooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [viewingHandbook, setViewingHandbook] = useState(null);

  useEffect(() => {
    if (showNewHireManual) {
      loadHandbooks();
    }
  }, [showNewHireManual]);

  useEffect(() => {
    // Auto-select the most recent handbook when handbooks are loaded and none is selected
    if (handbooks.length > 0 && !viewingHandbook) {
      setViewingHandbook(handbooks[0]);
    }
  }, [handbooks]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // If the currently viewing handbook was deleted, select the first one
    if (handbooks.length > 0 && viewingHandbook) {
      const stillExists = handbooks.some(h => h.id === viewingHandbook.id);
      if (!stillExists) {
        setViewingHandbook(handbooks[0]);
      }
    }
  }, [handbooks, viewingHandbook]);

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
      setFileName(file.name.replace(/\.(pdf|doc|docx|xls|xlsx)$/i, ''));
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
      
      // Scroll to viewer after upload
      setTimeout(() => {
        const viewerSection = document.getElementById('handbook-viewer-section');
        if (viewerSection) {
          viewerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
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
      // If deleting the currently viewed handbook, clear the viewer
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
          <button className="btn-primary">View Plans</button>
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
                onClick={() => {
                  setShowNewHireManual(true);
                  // Scroll to upload section after a brief delay
                  setTimeout(() => {
                    const uploadSection = document.getElementById('upload-handbook-section');
                    if (uploadSection) {
                      uploadSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }, 100);
                }}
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
          <button 
            className="btn-primary"
            onClick={() => navigate('/leadership-resources')}
          >
            View Resources
          </button>
        </div>
      </div>

      {/* New Hire Manual Section */}
      {showNewHireManual && (
        <div className="card mt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Book className="h-6 w-6 text-primary-600" />
              <h2 className="text-2xl font-semibold">New Hire Manual</h2>
            </div>
            <button
              onClick={() => setShowNewHireManual(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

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

          {/* Handbook Viewer */}
          {viewingHandbook && (
            <div id="handbook-viewer-section" className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Viewing: {viewingHandbook.fileName}</h3>
                <div className="flex items-center gap-2">
                  <a
                    href={viewingHandbook.downloadURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-2 text-sm"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                </div>
              </div>
              
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                {viewingHandbook.fileType === 'application/pdf' || 
                 viewingHandbook.fileName?.toLowerCase().endsWith('.pdf') ? (
                  <iframe
                    src={viewingHandbook.downloadURL}
                    className="w-full"
                    style={{ height: '800px' }}
                    title={viewingHandbook.fileName}
                  />
                ) : (
                  <div className="p-8 text-center">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 mb-4">
                      This file type cannot be previewed in the browser.
                    </p>
                    <a
                      href={viewingHandbook.downloadURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download to View
                    </a>
                  </div>
                )}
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
                    className={`p-4 bg-white border rounded-lg transition-colors cursor-pointer ${
                      viewingHandbook?.id === handbook.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                    onClick={() => setViewingHandbook(handbook)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="h-5 w-5 text-primary-600" />
                          <h4 className="font-medium text-gray-900">{handbook.fileName}</h4>
                          {viewingHandbook?.id === handbook.id && (
                            <span className="text-xs bg-primary-600 text-white px-2 py-1 rounded">Viewing</span>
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
      )}
    </div>
  );
}

