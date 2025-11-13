import { Calendar, FileText, LogIn, ExternalLink } from 'lucide-react';

export default function Operations() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Operations</h1>
        <p className="text-gray-600">Access marketing calendars, event calendars, forms, and system logins.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Marketing Calendar</h2>
          </div>
          <p className="text-gray-600 mb-4">View and manage marketing activities and campaigns.</p>
          <button className="btn-primary">View Calendar</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Event Calendar</h2>
          </div>
          <p className="text-gray-600 mb-4">Track upcoming events and activities.</p>
          <button className="btn-primary">View Calendar</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Labor Submission Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Submit labor reports and data.</p>
          <button className="btn-primary">Open Form</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Enrollment Submission Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Submit enrollment information.</p>
          <button className="btn-primary">Open Form</button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <LogIn className="h-6 w-6 text-primary-600" />
          <h2 className="text-xl font-semibold">System Logins</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <a href="#" className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
            <span className="font-medium">System 1</span>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </a>
          <a href="#" className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
            <span className="font-medium">System 2</span>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </a>
          <a href="#" className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
            <span className="font-medium">System 3</span>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </a>
        </div>
      </div>
    </div>
  );
}

