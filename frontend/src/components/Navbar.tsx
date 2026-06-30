import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Compass, LayoutDashboard, PlusCircle, ShieldAlert, LogOut, Menu, X, Bell } from 'lucide-react';
import { logout } from '../redux/authSlice';
import { RootState } from '../redux/store';
import { collabAPI } from '../services/api';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [invites, setInvites] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const fetchInvites = async () => {
    try {
      if (user) {
        const res = await collabAPI.getPendingInvites();
        if (res.success) {
          setInvites(res.invitations || []);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInvites();
    const interval = setInterval(fetchInvites, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const handleAccept = async (tripId: string) => {
    try {
      const res = await collabAPI.acceptInvite(tripId);
      if (res.success) {
        setInvites(prev => prev.filter((i: any) => i.tripId?._id !== tripId));
        alert('Invitation accepted! The trip is now visible on your dashboard.');
        window.location.reload();
      }
    } catch (err: any) {
      alert(err.message || 'Error accepting invitation');
    }
  };

  const handleDecline = async (tripId: string) => {
    try {
      const res = await collabAPI.declineInvite(tripId);
      if (res.success) {
        setInvites(prev => prev.filter((i: any) => i.tripId?._id !== tripId));
        alert('Invitation declined.');
      }
    } catch (err: any) {
      alert(err.message || 'Error declining invitation');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b border-slatebg-border bg-slatebg-card bg-opacity-70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to={user?.role === 'admin' ? "/admin" : "/dashboard"} className="flex items-center space-x-2 shrink-0">
          <Compass className="h-7 w-7 text-brand-500 animate-spin-slow" />
          <span className="text-xl font-extrabold font-heading text-white tracking-wide">
            AI <span className="text-brand-500">Traveler</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-6">
          {user?.role !== 'admin' ? (
            <>
              <Link 
                to="/dashboard" 
                className={`flex items-center space-x-1.5 text-sm font-medium transition ${
                  isActive('/dashboard') ? 'text-brand-400' : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>

              <Link 
                to="/create-trip" 
                className={`flex items-center space-x-1.5 text-sm font-medium transition ${
                  isActive('/create-trip') ? 'text-brand-400' : 'text-slate-300 hover:text-white'
                }`}
              >
                <PlusCircle className="h-4 w-4" />
                <span>Plan Trip</span>
              </Link>
            </>
          ) : (
            <Link 
              to="/admin" 
              className={`flex items-center space-x-1.5 text-sm font-medium transition ${
                isActive('/admin') ? 'text-red-400' : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Admin Panel</span>
            </Link>
          )}
        </div>

        {/* Desktop User info & Logout */}
        <div className="hidden md:flex items-center space-x-4">
          {/* Bell Notifications */}
          {user && (
            <div className="relative">
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="text-slate-300 hover:text-white relative p-1.5 transition outline-none rounded-lg hover:bg-slatebg-border"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
                {invites.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-slatebg-card" />
                )}
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-72 bg-slatebg-card border border-slatebg-border rounded-xl shadow-xl z-50 p-4 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slatebg-border pb-2">Invitations</h4>
                  {invites.length === 0 ? (
                    <p className="text-[11px] text-slate-500 py-3 text-center">No new notifications</p>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {invites.map((invite: any) => (
                        <div key={invite._id} className="text-xs space-y-2 border-b border-slatebg-border border-opacity-50 pb-2.5">
                          <p className="text-slate-300 leading-normal text-left">
                            <span className="text-white font-bold">{invite.tripId?.user?.name || 'A friend'}</span> invited you to collaborate on trip to <span className="text-brand-400 font-bold">{invite.tripId?.destination}</span>
                          </p>
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => handleAccept(invite.tripId?._id)}
                              className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-[10px] py-1 rounded-lg transition"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => handleDecline(invite.tripId?._id)}
                              className="flex-1 bg-slatebg hover:bg-slatebg-border text-slate-400 hover:text-white font-semibold text-[10px] py-1 rounded-lg border border-slatebg-border transition"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center space-x-3 border-r border-slatebg-border pr-4">
            <img 
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`} 
              alt="avatar" 
              className="h-8 w-8 rounded-full border border-brand-500 bg-slate-800"
            />
            <div className="text-left">
              <span className="text-xs text-white font-bold block">{user?.name}</span>
              <span className="text-[10px] text-slate-500 block capitalize">{user?.role}</span>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-400 transition"
            title="Log Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex md:hidden text-slate-300 hover:text-white p-1.5 transition outline-none rounded-lg hover:bg-slatebg-border"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-slatebg-border bg-slatebg-card bg-opacity-95 backdrop-blur-lg px-6 py-4 space-y-4 animate-fadeIn">
          <div className="flex flex-col space-y-2">
            {user?.role !== 'admin' ? (
              <>
                <Link 
                  to="/dashboard" 
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-2.5 py-2.5 px-3 rounded-xl text-sm font-medium transition ${
                    isActive('/dashboard') ? 'bg-brand-500 bg-opacity-20 text-brand-400 border border-brand-500/20' : 'text-slate-300 hover:text-white hover:bg-slatebg-border'
                  }`}
                >
                  <LayoutDashboard className="h-4.5 w-4.5" />
                  <span>Dashboard</span>
                </Link>

                <Link 
                  to="/create-trip" 
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-2.5 py-2.5 px-3 rounded-xl text-sm font-medium transition ${
                    isActive('/create-trip') ? 'bg-brand-500 bg-opacity-20 text-brand-400 border border-brand-500/20' : 'text-slate-300 hover:text-white hover:bg-slatebg-border'
                  }`}
                >
                  <PlusCircle className="h-4.5 w-4.5" />
                  <span>Plan Trip</span>
                </Link>
              </>
            ) : (
              <Link 
                to="/admin" 
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-2.5 py-2.5 px-3 rounded-xl text-sm font-medium transition ${
                  isActive('/admin') ? 'bg-red-500 bg-opacity-10 text-red-400 border border-red-500/10' : 'text-slate-300 hover:text-white hover:bg-slatebg-border'
                }`}
              >
                <ShieldAlert className="h-4.5 w-4.5" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>

          {/* User info / logout block */}
          <div className="border-t border-slatebg-border border-opacity-50 pt-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img 
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`} 
                alt="avatar" 
                className="h-9 w-9 rounded-full border border-brand-500 bg-slate-800"
              />
              <div className="text-left">
                <span className="text-xs text-white font-bold block">{user?.name}</span>
                <span className="text-[10px] text-slate-500 block capitalize">{user?.role}</span>
              </div>
            </div>

            <button 
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="flex items-center space-x-1.5 text-xs text-red-400 hover:text-red-300 transition py-2 px-3 rounded-xl hover:bg-red-500 hover:bg-opacity-10"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
