import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Users, MessageSquare, FileText, Key, Shield, Upload, Download, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadTemplate, getTemplates, deleteTemplate } from '../services/templateService';

export default function AdminResources() {
  const navigate = useNavigate();
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (showTemplates) {
      loadTemplates();
    }
  }, [showTemplates]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const templatesList = await getTemplates();
      setTemplates(templatesList);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-word.document.macroEnabled.12'
      ];
      
      const isValidType = allowedTypes.includes(file.type) || file.name.match(/\.(doc|docx)$/i);
      
      if (!isValidType) {
        setUploadError('Only Microsoft Word documents (.doc, .docx) are allowed');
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
      const result = await uploadTemplate(selectedFile, fileName || undefined);
      setUploadSuccess(true);
      setSelectedFile(null);
      setFileName('');
      // Reset file input
      const fileInput = document.getElementById('template-file-input');
      if (fileInput) fileInput.value = '';
      
      // Reload templates
      await loadTemplates();
      
      // Clear success message after 3 seconds
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      setUploadError(error.message || 'Failed to upload template. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (templateId, storagePath) => {
    if (!window.confirm('Are you sure you want to delete this template?')) {
      return;
    }

    try {
      await deleteTemplate(templateId, storagePath);
      await loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Failed to delete template. Please try again.');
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Resources</h1>
        <p className="text-gray-600">Restricted access resources for administrators only.</p>
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <Shield className="h-4 w-4 inline mr-2" />
            This section contains sensitive information and is restricted to authorized personnel only.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Executive Contact List</h2>
          </div>
          <p className="text-gray-600 mb-4">Access executive team contact information.</p>
          <button 
            className="btn-primary"
            onClick={() => navigate('/admin-resources/executive-contacts')}
          >
            View Contacts
          </button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <MessageSquare className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Teams Channels</h2>
          </div>
          <p className="text-gray-600 mb-4">Access Microsoft Teams channels and resources.</p>
          <button className="btn-primary">View Channels</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Templates</h2>
          </div>
          <p className="text-gray-600 mb-4">Access administrative templates and forms.</p>
          <button 
            className="btn-primary"
            onClick={() => setShowTemplates(!showTemplates)}
          >
            {showTemplates ? 'Hide Templates' : 'View Templates'}
          </button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Audit Forms</h2>
          </div>
          <p className="text-gray-600 mb-4">Access audit forms and documentation.</p>
          <button className="btn-primary">View Forms</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Key className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Password Log</h2>
          </div>
          <p className="text-gray-600 mb-4">Access secure password management (restricted access).</p>
          <button className="btn-primary">View Password Log</button>
        </div>
      </div>

      {/* Templates Section */}
      {showTemplates && (
        <div className="card mt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-primary-600" />
              <h2 className="text-2xl font-semibold">Templates</h2>
            </div>
            <button
              onClick={() => setShowTemplates(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Upload Section */}
          <div className="mb-8 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Handbook Document
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Microsoft Word Document (.doc, .docx)
                </label>
                <input
                  id="template-file-input"
                  type="file"
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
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
                  <p className="text-sm text-green-800">Template uploaded successfully!</p>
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

          {/* Templates List */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Uploaded Templates</h3>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading templates...</p>
              </div>
            ) : templates.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>No templates uploaded yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="p-4 bg-white border border-gray-200 rounded-lg hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="h-5 w-5 text-primary-600" />
                          <h4 className="font-medium text-gray-900">{template.fileName}</h4>
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                          <p>Uploaded: {formatDate(template.uploadedAt)}</p>
                          <p>Size: {formatFileSize(template.fileSize || 0)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <a
                          href={template.downloadURL}
                          download={template.fileName?.includes('.') ? template.fileName : (template.originalFileName || template.fileName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary flex items-center gap-2 text-sm"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </a>
                        <button
                          onClick={() => handleDelete(template.id, template.storagePath)}
                          className="btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:border-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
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

