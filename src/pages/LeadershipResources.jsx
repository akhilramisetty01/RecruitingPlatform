import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Plus, 
  ExternalLink, 
  Trash2, 
  Edit2, 
  X, 
  CheckCircle, 
  AlertCircle,
  ArrowLeft,
  FileText
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  addInterviewFormLink, 
  getInterviewFormLinks, 
  updateInterviewFormLink, 
  deleteInterviewFormLink 
} from '../services/leadershipService';

export default function LeadershipResources() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [formLinks, setFormLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    formUrl: '',
    description: ''
  });

  useEffect(() => {
    loadFormLinks();
  }, []);

  const loadFormLinks = async () => {
    setLoading(true);
    try {
      const links = await getInterviewFormLinks();
      setFormLinks(links);
    } catch (error) {
      console.error('Error loading form links:', error);
      setError('Failed to load form links. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      if (editingLink) {
        await updateInterviewFormLink(editingLink.id, formData);
        setSuccess('Form link updated successfully!');
      } else {
        await addInterviewFormLink(formData);
        setSuccess('Form link added successfully!');
      }

      // Reset form
      setFormData({
        title: '',
        formUrl: '',
        description: ''
      });
      setShowAddForm(false);
      setEditingLink(null);

      // Reload links
      await loadFormLinks();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      setError(error.message || 'Failed to save form link. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (link) => {
    setEditingLink(link);
    setFormData({
      title: link.title || '',
      formUrl: link.formUrl || '',
      description: link.description || ''
    });
    setShowAddForm(true);
    setError(null);
    setSuccess(false);
  };

  const handleDelete = async (linkId) => {
    if (!window.confirm('Are you sure you want to delete this form link?')) {
      return;
    }

    try {
      await deleteInterviewFormLink(linkId);
      await loadFormLinks();
      setSuccess('Form link deleted successfully!');
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error deleting form link:', error);
      setError('Failed to delete form link. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingLink(null);
    setFormData({
      title: '',
      formUrl: '',
      description: ''
    });
    setError(null);
    setSuccess(false);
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/training-development')}
            className="text-gray-600 hover:text-gray-900 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Leadership Resources</h1>
            <p className="text-gray-600">Manage interview questionnaire Google Form links</p>
          </div>
        </div>
        {isAdmin && !showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Add Form Link
          </button>
        )}
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
          <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold">
              {editingLink ? 'Edit Form Link' : 'Add Interview Questionnaire Form Link'}
            </h2>
            <button
              onClick={handleCancel}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Form Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="e.g., Director Interview Questionnaire"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="formUrl" className="block text-sm font-medium text-gray-700 mb-2">
                Google Form URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                id="formUrl"
                name="formUrl"
                value={formData.formUrl}
                onChange={handleInputChange}
                required
                placeholder="https://docs.google.com/forms/..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
              />
              <p className="mt-1 text-xs text-gray-500">
                Enter a valid Google Form URL (docs.google.com or forms.gle)
              </p>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                placeholder="Add a brief description of this questionnaire..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    {editingLink ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    {editingLink ? 'Update Link' : 'Add Link'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary"
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Form Links List */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="h-6 w-6 text-primary-600" />
          <h2 className="text-2xl font-semibold">Interview Questionnaire Forms</h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading form links...</p>
          </div>
        ) : formLinks.length === 0 ? (
          <div className="text-center py-12">
            <GraduationCap className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-2">No interview questionnaire forms added yet.</p>
            {isAdmin && (
              <p className="text-sm text-gray-500 mb-4">
                Click "Add Form Link" to get started.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formLinks.map((link) => (
              <div
                key={link.id}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {link.title}
                    </h3>
                    {link.description && (
                      <p className="text-sm text-gray-600 mb-3">
                        {link.description}
                      </p>
                    )}
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Added: {formatDate(link.createdAt)}</p>
                      {link.createdByEmail && (
                        <p>By: {link.createdByEmail}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <a
                    href={link.formUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center gap-2 text-sm flex-1 justify-center"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Form
                  </a>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => handleEdit(link)}
                        className="btn-secondary flex items-center gap-2 text-sm"
                      >
                        <Edit2 className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(link.id)}
                        className="btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

