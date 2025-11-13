import { DollarSign, TrendingUp, Upload, FileText, Calculator, BarChart } from 'lucide-react';

export default function FinanceReporting() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Finance & Reporting</h1>
        <p className="text-gray-600">Access financial trackers, reports, and documentation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Earned Income & Labor Tracker</h2>
          </div>
          <p className="text-gray-600 mb-4">Track earned income and labor metrics.</p>
          <button className="btn-primary">View Tracker</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">AR Uploads</h2>
          </div>
          <p className="text-gray-600 mb-4">Upload and manage accounts receivable documents.</p>
          <button className="btn-primary">Upload AR</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Bad Debt Guide</h2>
          </div>
          <p className="text-gray-600 mb-4">Access guidelines for managing bad debt.</p>
          <button className="btn-primary">View Guide</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Calculator className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Tuition Rate Sheets</h2>
          </div>
          <p className="text-gray-600 mb-4">View current tuition rate information.</p>
          <button className="btn-primary">View Rate Sheets</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <BarChart className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Food Program Tracker</h2>
          </div>
          <p className="text-gray-600 mb-4">Track food program metrics and compliance.</p>
          <button className="btn-primary">View Tracker</button>
        </div>
      </div>
    </div>
  );
}

