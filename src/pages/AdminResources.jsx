import { Lock, Users, MessageSquare, FileText, Key, Shield } from 'lucide-react';

export default function AdminResources() {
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
          <button className="btn-primary">View Contacts</button>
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
          <button className="btn-primary">View Templates</button>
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
    </div>
  );
}

