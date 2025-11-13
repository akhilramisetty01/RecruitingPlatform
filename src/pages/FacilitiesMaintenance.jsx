import { Wrench, FileText, Upload, Phone } from 'lucide-react';

export default function FacilitiesMaintenance() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Facilities & Maintenance</h1>
        <p className="text-gray-600">Submit work orders, request supplies, and manage facility maintenance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Wrench className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Work Order Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Submit maintenance work orders and requests.</p>
          <button className="btn-primary">Submit Work Order</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Supply Request Form</h2>
          </div>
          <p className="text-gray-600 mb-4">Request supplies and materials for facilities.</p>
          <button className="btn-primary">Request Supplies</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Bus Inspection Upload</h2>
          </div>
          <p className="text-gray-600 mb-4">Upload bus inspection documents and reports.</p>
          <button className="btn-primary">Upload Inspection</button>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-4">
            <Phone className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold">Emergency Contact Sheet</h2>
          </div>
          <p className="text-gray-600 mb-4">Access emergency contact information for facilities and maintenance.</p>
          <button className="btn-primary">View Contacts</button>
        </div>
      </div>
    </div>
  );
}

