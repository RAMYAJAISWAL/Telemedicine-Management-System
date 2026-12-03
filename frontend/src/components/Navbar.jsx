import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, LogOut, LayoutDashboard, Search, FileText } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="no-print bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-primary-700 font-bold text-xl">
          <div className="bg-primary-600 text-white p-2 rounded-lg">
            <Stethoscope className="w-5 h-5" />
          </div>
          <span>MediConnect</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/doctors"
            className="text-sm font-medium text-slate-600 hover:text-primary-600 flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" />
            Find Doctors
          </Link>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-slate-600 hover:text-primary-600 flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              {user.role !== 'admin' && (
                <Link
                  to="/prescriptions"
                  className="text-sm font-medium text-slate-600 hover:text-primary-600 flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  Prescriptions
                </Link>
              )}
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
                <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">
                  {user.role}
                </span>
                <span className="text-sm font-medium text-slate-800">{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-700 hover:text-primary-600 px-3 py-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
