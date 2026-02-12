import { useState } from 'react';
import { ExternalLink, FileText, Users, ClipboardList, Briefcase } from 'lucide-react';
import NewHireApprovalForm from '../components/forms/NewHireApprovalForm';
import TimeOffRequestForm from '../components/forms/TimeOffRequestForm';

export default function HRPayroll() {
  const [showNewHireForm, setShowNewHireForm] = useState(false);
  const [showTimeOffForm, setShowTimeOffForm] = useState(false);

  const openHiringTracker = () => {
    window.open('/hiring-dashboard', '_blank');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">HR & Payroll</h1>
        <p className="text-gray-600">Manage payroll, time-off requests, new hires, and HR processes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <ExternalLink className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Payroll Portal</h2>
          </div>
          <p className="text-gray-600 mb-4">Access the payroll management system.</p>
          <button className="btn-primary">Open Portal</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Time-Off Request Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Submit time-off requests for executive review and approval.</p>
          <button 
            onClick={() => setShowTimeOffForm(true)}
            className="btn-primary"
          >
            Open Form
          </button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">New Hire Approval Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Submit new hire approval requests before making an offer.</p>
          <button 
            onClick={() => setShowNewHireForm(true)}
            className="btn-primary"
          >
            Open Form
          </button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <ClipboardList className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Onboarding/Offboarding Checklists</h2>
          </div>
          <p className="text-gray-600 mb-4">Access checklists for employee onboarding and offboarding processes.</p>
          <button className="btn-primary">View Checklists</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Job Posting Tracker</h2>
          </div>
          <p className="text-gray-600 mb-4">Track job postings and recruitment status.</p>
          <button 
            onClick={openHiringTracker}
            className="btn-primary"
          >
            View Tracker
          </button>
        </div>
      </div>

      {/* Form Modals */}
      {showNewHireForm && (
        <NewHireApprovalForm onClose={() => setShowNewHireForm(false)} />
      )}
      {showTimeOffForm && (
        <TimeOffRequestForm onClose={() => setShowTimeOffForm(false)} />
      )}
    </div>
  );
}

