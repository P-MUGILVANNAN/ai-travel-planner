import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Compass, 
  Users, 
  MapPin, 
  ShieldAlert, 
  TrendingUp, 
  Search, 
  MessageSquare,
  BarChart3,
  UserX,
  CheckCircle,
  XCircle,
  Edit,
  Trash2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/Navbar';
import { adminAPI } from '../services/api';

export default function AdminPage() {
  const navigate = useNavigate();

  // Admin state connected to backend
  const [users, setUsers] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalUsers: 0,
    totalTrips: 0,
    totalBudget: 0,
    popularDestination: 'N/A',
    growthData: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'trips'>('users');

  // Reviews moderation panel remains mock demo state as review entity is not modelized
  const [reviews, setReviews] = useState([
    { id: 'rev-1', user: 'Jane Smith', destination: 'Tokyo', comment: 'AI itinerary was awesome, covers everything.', rating: 5, status: 'pending' },
    { id: 'rev-2', user: 'Bob Johnson', destination: 'Rome', comment: 'Loved the hotel guides, super accurate!', rating: 4, status: 'pending' }
  ]);

  const [userQuery, setUserQuery] = useState('');
  const [tripQuery, setTripQuery] = useState('');

  // Editing Trip Form States
  const [editingTrip, setEditingTrip] = useState<any | null>(null);
  const [editSourceCity, setEditSourceCity] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editTravelers, setEditTravelers] = useState(1);
  const [editBudget, setEditBudget] = useState(0);
  const [editTravelStyle, setEditTravelStyle] = useState('budget');
  const [editPace, setEditPace] = useState('moderate');

  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const usersRes = await adminAPI.getUsers();
        if (usersRes.success) {
          setUsers(usersRes.users);
        }
        
        const analyticsRes = await adminAPI.getAnalytics();
        if (analyticsRes.success) {
          setAnalytics(analyticsRes.analytics);
        }

        const tripsRes = await adminAPI.getTrips();
        if (tripsRes.success) {
          setTrips(tripsRes.trips);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  const handleModerateReview = (id: string, action: 'approve' | 'reject') => {
    setReviews(prev => 
      prev.map(r => r.id === id ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r)
    );
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to remove this user from the system?')) return;
    try {
      const res = await adminAPI.deleteUser(id);
      if (res.success) {
        setUsers(prev => prev.filter(u => u._id !== id && u.id !== id));
        // Refresh analytics numbers
        const analyticsRes = await adminAPI.getAnalytics();
        if (analyticsRes.success) {
          setAnalytics(analyticsRes.analytics);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to remove user account');
    }
  };

  const handleDeleteTrip = async (id: string) => {
    if (!confirm('Are you sure you want to remove this trip plan from the system?')) return;
    try {
      const res = await adminAPI.deleteTrip(id);
      if (res.success) {
        setTrips(prev => prev.filter(t => t._id !== id && t.id !== id));
        // Refresh analytics metrics
        const analyticsRes = await adminAPI.getAnalytics();
        if (analyticsRes.success) {
          setAnalytics(analyticsRes.analytics);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete trip plan');
    }
  };

  const handleEditClick = (trip: any) => {
    setEditingTrip(trip);
    setEditSourceCity(trip.sourceCity || '');
    setEditDestination(trip.destination || '');
    setEditStartDate(trip.startDate ? trip.startDate.substring(0, 10) : '');
    setEditEndDate(trip.endDate ? trip.endDate.substring(0, 10) : '');
    setEditTravelers(trip.travelers || 1);
    setEditBudget(trip.budget || 0);
    setEditTravelStyle(trip.travelStyle || 'budget');
    setEditPace(trip.pace || 'moderate');
  };

  const handleUpdateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrip) return;
    try {
      const updatedPayload = {
        sourceCity: editSourceCity,
        destination: editDestination,
        startDate: editStartDate,
        endDate: editEndDate,
        travelers: Number(editTravelers),
        budget: Number(editBudget),
        travelStyle: editTravelStyle,
        pace: editPace
      };
      const res = await adminAPI.updateTrip(editingTrip._id || editingTrip.id, updatedPayload);
      if (res.success) {
        setTrips(prev => prev.map(t => (t._id === editingTrip._id || t.id === editingTrip.id) ? res.trip : t));
        setEditingTrip(null);
        // Refresh analytics metrics
        const analyticsRes = await adminAPI.getAnalytics();
        if (analyticsRes.success) {
          setAnalytics(analyticsRes.analytics);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to modify trip details');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(userQuery.toLowerCase())
  );

  const filteredTrips = trips.filter(t => {
    const destMatch = t.destination.toLowerCase().includes(tripQuery.toLowerCase());
    const emailMatch = t.user?.email?.toLowerCase().includes(tripQuery.toLowerCase()) || false;
    const nameMatch = t.user?.name?.toLowerCase().includes(tripQuery.toLowerCase()) || false;
    return destMatch || emailMatch || nameMatch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slatebg flex flex-col items-center justify-center">
        <Compass className="h-12 w-12 text-brand-500 animate-spin" />
        <p className="text-slate-400 text-sm mt-4 font-medium">Loading Administrator metrics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slatebg">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white flex items-center space-x-2">
            <ShieldAlert className="h-8 w-8 text-red-500" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage traveler accounts, inspect system analytics, and moderate user reviews.</p>
        </div>

        {/* Aggregate Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Total Registered Users</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-white">{analytics.totalUsers || users.length}</span>
              <Users className="h-8 w-8 text-brand-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">AI Generated Trips</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-white">{analytics.totalTrips}</span>
              <Compass className="h-8 w-8 text-brand-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Gross System Budget</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-accent-400">₹{(analytics.totalBudget || 0).toLocaleString()}</span>
              <TrendingUp className="h-8 w-8 text-accent-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Popular Destination</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xl font-bold text-white leading-none mt-1.5 block">{analytics.popularDestination || 'N/A'}</span>
              <MapPin className="h-8 w-8 text-brand-500 opacity-60" />
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Analytics Chart */}
          <div className="lg:col-span-2 glass-panel p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <BarChart3 className="h-4.5 w-4.5 text-brand-500" />
              <span>Vacation Generation Growth</span>
            </h3>
            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.growthData}>
                  <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="trips" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Review Moderation */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <MessageSquare className="h-4.5 w-4.5 text-accent-500" />
              <span>Review Moderation</span>
            </h3>

            <div className="space-y-4 max-h-[224px] overflow-y-auto pr-1">
              {reviews.filter(r => r.status === 'pending').length === 0 ? (
                <p className="text-slate-500 text-xs text-center py-12">No pending reviews to moderate.</p>
              ) : (
                reviews.map(rev => (
                  <div key={rev.id} className="bg-slatebg bg-opacity-40 border border-slatebg-border p-3.5 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white font-bold">{rev.user} ({rev.destination})</span>
                      <span className="text-yellow-500 font-bold">{rev.rating} ★</span>
                    </div>
                    <p className="text-slate-400">{rev.comment}</p>
                    <div className="flex items-center space-x-3 pt-1 border-t border-slatebg-border border-opacity-30">
                      <button 
                        onClick={() => handleModerateReview(rev.id, 'approve')}
                        className="text-accent-400 hover:text-accent-300 font-bold flex items-center space-x-1"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button 
                        onClick={() => handleModerateReview(rev.id, 'reject')}
                        className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Management Pane */}
          <div className="lg:col-span-3 glass-panel p-6 space-y-6">
            {/* Tab Swticher */}
            <div className="flex items-center space-x-6 border-b border-slatebg-border pb-3">
              <button 
                onClick={() => setActiveTab('users')}
                className={`pb-2 text-sm font-bold uppercase tracking-wider transition outline-none ${
                  activeTab === 'users' 
                    ? 'border-b-2 border-brand-500 text-brand-400' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Account Management
              </button>
              <button 
                onClick={() => setActiveTab('trips')}
                className={`pb-2 text-sm font-bold uppercase tracking-wider transition outline-none ${
                  activeTab === 'trips' 
                    ? 'border-b-2 border-brand-500 text-brand-400' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Trips Management ({trips.length})
              </button>
            </div>

            {/* Tab: Users */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">
                    <span>Registered Accounts</span>
                  </h3>
                  
                  <div className="relative max-w-xs w-full">
                    {/* <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" /> */}
                    <input 
                      type="text" 
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      placeholder="Search user email..."
                      className="w-full pl-9 pr-4 py-2 glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="bg-slatebg-card bg-opacity-40 text-slate-400 uppercase text-[10px] border-b border-slatebg-border">
                      <tr>
                        <th className="px-5 py-3">Name</th>
                        <th className="px-5 py-3">Email</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Registered Date</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u._id || u.id} className="border-b border-slatebg-border border-opacity-50">
                          <td className="px-5 py-3 font-semibold text-white">{u.name}</td>
                          <td className="px-5 py-3">{u.email}</td>
                          <td className="px-5 py-3 capitalize">
                            <span className={`px-2 py-0.5 rounded font-bold ${
                              u.role === 'admin' ? 'bg-red-500 bg-opacity-10 text-red-400' : 'bg-slatebg-border text-slate-400'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td className="px-5 py-3 text-right">
                            {u.role !== 'admin' && (
                              <button 
                                onClick={() => handleDeleteUser(u._id || u.id)}
                                className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1.5 ml-auto"
                              >
                                <UserX className="h-3.5 w-3.5" />
                                <span>Remove User</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab: Trips */}
            {activeTab === 'trips' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-400">
                    <span>Active Vacation Itineraries</span>
                  </h3>
                  
                  <div className="relative max-w-xs w-full">
                    {/* <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" /> */}
                    <input 
                      type="text" 
                      value={tripQuery}
                      onChange={(e) => setTripQuery(e.target.value)}
                      placeholder="Search destination or traveler..."
                      className="w-full pl-9 pr-4 py-2 glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="bg-slatebg-card bg-opacity-40 text-slate-400 uppercase text-[10px] border-b border-slatebg-border">
                      <tr>
                        <th className="px-5 py-3">Traveler</th>
                        <th className="px-5 py-3">Destination</th>
                        <th className="px-5 py-3">Route</th>
                        <th className="px-5 py-3">Dates</th>
                        <th className="px-5 py-3">Style</th>
                        <th className="px-5 py-3">Budget</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTrips.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                            No trips found matching query.
                          </td>
                        </tr>
                      ) : (
                        filteredTrips.map(t => (
                          <tr key={t._id || t.id} className="border-b border-slatebg-border border-opacity-50 hover:bg-slatebg-card hover:bg-opacity-10 transition">
                            <td className="px-5 py-3">
                              <div className="font-semibold text-white">{t.user?.name || 'N/A'}</div>
                              <div className="text-[10px] text-slate-500">{t.user?.email || 'Guest'}</div>
                            </td>
                            <td className="px-5 py-3 font-semibold text-white">{t.destination}</td>
                            <td className="px-5 py-3 text-slate-400">{t.sourceCity} → {t.destination}</td>
                            <td className="px-5 py-3 text-slate-400">
                              {t.startDate ? new Date(t.startDate).toLocaleDateString() : 'N/A'} - {t.endDate ? new Date(t.endDate).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-5 py-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-500/10 text-brand-400 capitalize animate-pulse-subtle">
                                {t.travelStyle}
                              </span>
                            </td>
                            <td className="px-5 py-3 font-semibold text-accent-400">₹{(t.budget || 0).toLocaleString()}</td>
                            <td className="px-5 py-3 text-right">
                              <div className="flex items-center justify-end space-x-3">
                                <button 
                                  onClick={() => handleEditClick(t)}
                                  className="text-brand-400 hover:text-brand-300 font-bold flex items-center space-x-1"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button 
                                  onClick={() => handleDeleteTrip(t._id || t.id)}
                                  className="text-red-400 hover:text-red-300 font-bold flex items-center space-x-1"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Edit Trip Modal */}
      {editingTrip && (
        <div className="fixed inset-0 bg-black bg-opacity-65 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="glass-panel w-full max-w-lg p-6 space-y-6 max-h-[90vh] overflow-y-auto relative border border-slatebg-border">
            <div>
              <h3 className="text-lg font-bold text-white font-heading tracking-wide">Modify Trip Itinerary</h3>
              <p className="text-slate-400 text-xs mt-1">Update trip details for traveler: {editingTrip.user?.email || 'N/A'}</p>
            </div>

            <form onSubmit={handleUpdateTrip} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Source City</label>
                  <input 
                    type="text" 
                    value={editSourceCity} 
                    onChange={e => setEditSourceCity(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Destination</label>
                  <input 
                    type="text" 
                    value={editDestination} 
                    onChange={e => setEditDestination(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Start Date</label>
                  <input 
                    type="date" 
                    value={editStartDate} 
                    onChange={e => setEditStartDate(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">End Date</label>
                  <input 
                    type="date" 
                    value={editEndDate} 
                    onChange={e => setEditEndDate(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Travelers</label>
                  <input 
                    type="number" 
                    value={editTravelers} 
                    onChange={e => setEditTravelers(Number(e.target.value))} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Budget (₹)</label>
                  <input 
                    type="number" 
                    value={editBudget} 
                    onChange={e => setEditBudget(Number(e.target.value))} 
                    className="w-full glass-input text-xs py-2 px-3 text-white" 
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Travel Style</label>
                  <select 
                    value={editTravelStyle} 
                    onChange={e => setEditTravelStyle(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 bg-slate-900 border border-slatebg-border text-white rounded-lg outline-none"
                  >
                    <option value="luxury">Luxury</option>
                    <option value="budget">Budget</option>
                    <option value="adventure">Adventure</option>
                    <option value="family">Family</option>
                    <option value="solo">Solo</option>
                    <option value="couple">Couple</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-1 tracking-wider">Pace</label>
                  <select 
                    value={editPace} 
                    onChange={e => setEditPace(e.target.value)} 
                    className="w-full glass-input text-xs py-2 px-3 bg-slate-900 border border-slatebg-border text-white rounded-lg outline-none"
                  >
                    <option value="slow">Slow</option>
                    <option value="moderate">Moderate</option>
                    <option value="fast">Fast</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slatebg-border border-opacity-40">
                <button 
                  type="button" 
                  onClick={() => setEditingTrip(null)}
                  className="px-4 py-2 border border-slatebg-border hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition duration-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold text-xs transition duration-200"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
