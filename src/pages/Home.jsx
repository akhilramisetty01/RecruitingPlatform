import { Link } from 'react-router-dom';
import { 
  Settings, 
  Users, 
  Shield, 
  GraduationCap, 
  Megaphone, 
  DollarSign, 
  Lock, 
  Wrench,
  ArrowRight,
  Phone,
  Mail
} from 'lucide-react';

const quickLinks = [
  { path: '/operations', label: 'Operations', icon: Settings, color: 'bg-blue-500' },
  { path: '/hr-payroll', label: 'HR & Payroll', icon: Users, color: 'bg-purple-500' },
  { path: '/compliance-licensing', label: 'Compliance & Licensing', icon: Shield, color: 'bg-green-500' },
  { path: '/training-development', label: 'Training & Development', icon: GraduationCap, color: 'bg-yellow-500' },
  { path: '/marketing-community', label: 'Marketing & Community', icon: Megaphone, color: 'bg-pink-500' },
  { path: '/finance-reporting', label: 'Finance & Reporting', icon: DollarSign, color: 'bg-emerald-500' },
  { path: '/admin-resources', label: 'Admin Resources', icon: Lock, color: 'bg-red-500' },
  { path: '/facilities-maintenance', label: 'Facilities & Maintenance', icon: Wrench, color: 'bg-orange-500' },
];

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="card">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to the Management Portal</h1>
        <p className="text-gray-600 text-lg">
          Your central hub for operations, HR, compliance, training, and more. 
          Access all your resources, forms, and tools in one place.
        </p>
      </div>

      {/* Quick Links Grid */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.path}
                to={link.path}
                className="card group hover:scale-105 transition-transform duration-200"
              >
                <div className={`${link.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{link.label}</h3>
                <div className="flex items-center text-primary-600 group-hover:text-primary-700">
                  <span className="text-sm font-medium">View Section</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Executive Contacts */}
      <div className="card">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Executive Contacts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-2">Executive Team</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>(555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>exec@company.com</span>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-2">Operations Director</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>(555) 123-4568</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>ops@company.com</span>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-2">HR Director</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>(555) 123-4569</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>hr@company.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

