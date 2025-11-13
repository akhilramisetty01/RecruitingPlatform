import { Shield, FileText, ExternalLink, AlertTriangle } from 'lucide-react';

export default function ComplianceLicensing() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Compliance & Licensing</h1>
        <p className="text-gray-600">Track inspections, licensing, drills, and compliance documentation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Inspection Tracker</h2>
          </div>
          <p className="text-gray-600 mb-4">Track facility inspections and compliance status.</p>
          <button className="btn-primary">View Tracker</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Fire Tag Log</h2>
          </div>
          <p className="text-gray-600 mb-4">Maintain fire safety tag documentation.</p>
          <button className="btn-primary">View Log</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Emergency Drills</h2>
          </div>
          <p className="text-gray-600 mb-4">Track emergency drill schedules and completion.</p>
          <button className="btn-primary">View Drills</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <ExternalLink className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Cognia & TRS Links</h2>
          </div>
          <p className="text-gray-600 mb-4">Access Cognia and TRS resources.</p>
          <div className="flex gap-3">
            <button className="btn-secondary">Cognia</button>
            <button className="btn-secondary">TRS</button>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Safe Sleep Policy</h2>
          </div>
          <p className="text-gray-600 mb-4">Access safe sleep policy documentation.</p>
          <button className="btn-primary">View Policy</button>
        </div>
      </div>
    </div>
  );
}

