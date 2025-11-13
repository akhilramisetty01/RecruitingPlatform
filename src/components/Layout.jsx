import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { logOut } from '../services/authService';
import { 
  Home, 
  Settings, 
  Users, 
  Shield, 
  GraduationCap, 
  Megaphone, 
  DollarSign, 
  Lock, 
  Wrench,
  Menu,
  X,
  LogOut,
  User,
  LayoutDashboard,
  ChevronDown
} from 'lucide-react';

const getNavigationItems = (isAdmin, isExecutive, isDirector) => {
  const items = [
    { path: '/', label: 'Home', icon: Home },
  ];

  // Add role-specific dashboard
  if (isAdmin) {
    items.push({ path: '/admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard });
  } else if (isExecutive) {
    items.push({ path: '/executive-dashboard', label: 'Executive Dashboard', icon: LayoutDashboard });
  } else if (isDirector) {
    items.push({ path: '/director-view', label: 'My Dashboard', icon: LayoutDashboard });
  }

  // Common navigation items
  items.push(
    { path: '/operations', label: 'Operations', icon: Settings },
    { path: '/hr-payroll', label: 'HR & Payroll', icon: Users },
    { path: '/compliance-licensing', label: 'Compliance & Licensing', icon: Shield },
    { path: '/training-development', label: 'Training & Development', icon: GraduationCap },
    { path: '/marketing-community', label: 'Marketing & Community', icon: Megaphone },
    { path: '/finance-reporting', label: 'Finance & Reporting', icon: DollarSign },
  );

  // Admin and Executive only
  if (isAdmin || isExecutive) {
    items.push({ path: '/admin-resources', label: 'Admin Resources', icon: Lock });
  }

  // Common items
  items.push({ path: '/facilities-maintenance', label: 'Facilities & Maintenance', icon: Wrench });

  return items;
};

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, userData, isAdmin, isExecutive, isDirector } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logOut();
      navigate('/signin');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const getDashboardPath = () => {
    if (isAdmin) return '/admin-dashboard';
    if (isExecutive) return '/executive-dashboard';
    if (isDirector) return '/director-view';
    return '/';
  };

  const getDashboardLabel = () => {
    if (isAdmin) return 'Admin Dashboard';
    if (isExecutive) return 'Executive Dashboard';
    if (isDirector) return 'My Dashboard';
    return 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner */}
      <div className="bg-gray-200 text-gray-700 text-sm py-2 px-4 text-center">
        Accessibility check complete. Click here to learn more.
      </div>

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-700">Management Portal</h1>
            </div>
            
            <div className="flex items-center gap-4">
              {/* User Menu */}
              {currentUser && (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700">
                      {userData?.fullName || currentUser.email}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="p-4 border-b border-gray-200">
                          <p className="text-sm font-medium text-gray-900">{userData?.fullName}</p>
                          <p className="text-xs text-gray-500">{currentUser.email}</p>
                          <p className="text-xs text-primary-600 mt-1 capitalize">
                            {userData?.role || 'User'}
                          </p>
                        </div>
                        <div className="p-2">
                          <Link
                            to={getDashboardPath()}
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-sm text-gray-700"
                          >
                            <LayoutDashboard className="h-4 w-4" />
                            {getDashboardLabel()}
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-sm text-red-600 mt-2"
                          >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-shrink-0">
          <div className="flex flex-col w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)]">
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {getNavigationItems(isAdmin, isExecutive, isDirector).map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-link ${isActive ? 'active' : 'text-gray-700'}`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div 
              className="fixed inset-0 bg-gray-600 bg-opacity-75"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
              <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-primary-700">Menu</h2>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-md text-gray-600 hover:text-gray-900"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              <nav className="px-4 py-6 space-y-1 overflow-y-auto">
                {getNavigationItems(isAdmin, isExecutive, isDirector).map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`nav-link ${isActive ? 'active' : 'text-gray-700'}`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

