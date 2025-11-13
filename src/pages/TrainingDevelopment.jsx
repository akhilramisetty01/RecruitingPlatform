import { GraduationCap, Calendar, Book, Award, Users, FileText } from 'lucide-react';

export default function TrainingDevelopment() {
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
          <button className="btn-primary">View Manual</button>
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
    </div>
  );
}

