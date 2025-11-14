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
  Mail,
  PhoneCall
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-4">Owner</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <PhoneCall className="h-4 w-4 text-blue-600" />
                </div>
                <a href="tel:2145171053" className="text-sm text-gray-700 hover:text-blue-600 transition-colors break-all">
                  (214) 517-1053
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-purple-600" />
                </div>
                <a href="mailto:emilycfernando@yahoo.com" className="text-sm text-gray-700 hover:text-purple-600 transition-colors break-all">
                  emilycfernando@yahoo.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-purple-600" />
                </div>
                <a href="mailto:efernando@childrenslighthouse.com" className="text-sm text-gray-700 hover:text-purple-600 transition-colors break-all">
                  efernando@childrenslighthouse.com
                </a>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-4">Executive Director</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <PhoneCall className="h-4 w-4 text-blue-600" />
                </div>
                <a href="tel:9722101862" className="text-sm text-gray-700 hover:text-blue-600 transition-colors break-all">
                  (972) 210-1862
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-purple-600" />
                </div>
                <a href="mailto:ae_executive@childrenslighthouse.com" className="text-sm text-gray-700 hover:text-purple-600 transition-colors break-all">
                  ae_executive@childrenslighthouse.com
                </a>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-4">Director of Operations</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <PhoneCall className="h-4 w-4 text-blue-600" />
                </div>
                <a href="tel:8179464510" className="text-sm text-gray-700 hover:text-blue-600 transition-colors break-all">
                  (817) 946-4510
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-purple-600" />
                </div>
                <a href="mailto:cathygoodman@childrenslighthouse.com" className="text-sm text-gray-700 hover:text-purple-600 transition-colors break-all">
                  cathygoodman@childrenslighthouse.com
                </a>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
            <h3 className="font-semibold text-gray-900 mb-4">Executive Member</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <PhoneCall className="h-4 w-4 text-blue-600" />
                </div>
                <a href="tel:2149732224" className="text-sm text-gray-700 hover:text-blue-600 transition-colors break-all">
                  (214) 973-2224
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-purple-600" />
                </div>
                <a href="mailto:ae_operations@childrenslighthouse.com" className="text-sm text-gray-700 hover:text-purple-600 transition-colors break-all">
                  ae_operations@childrenslighthouse.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

