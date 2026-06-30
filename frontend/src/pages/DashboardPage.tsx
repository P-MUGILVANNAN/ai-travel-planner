import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Compass, 
  Calendar, 
  Users, 
  DollarSign, 
  MapPin, 
  CloudSun, 
  TrendingUp, 
  AlertCircle,
  Clock,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { tripAPI, externalAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function DashboardPage() {
  const navigate = useNavigate();
  
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState<any>(null);
  
  // Currency Calculator states
  const [currAmount, setCurrAmount] = useState('100');
  const [currFrom, setCurrFrom] = useState('USD');
  const [currTo, setCurrTo] = useState('EUR');
  const [currResult, setCurrResult] = useState<number | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const data = await tripAPI.getAll();
        if (data.success) {
          setTrips(data.trips);
          // Load weather for first trip if exists
          if (data.trips.length > 0) {
            const wData = await externalAPI.getWeather(data.trips[0].destination);
            setWeather(wData);
          }
        }
      } catch (err) {
        console.error("Dashboard Fetch Error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Update Currency Converter
  useEffect(() => {
    const convert = async () => {
      if (!currAmount || isNaN(Number(currAmount))) return;
      try {
        const cData = await externalAPI.getCurrency(currFrom, currTo, Number(currAmount));
        setCurrResult(cData.convertedValue);
      } catch (err) {
        // Flat math local backup
        setCurrResult(Number(currAmount) * (currFrom === 'USD' && currTo === 'EUR' ? 0.92 : 1.58));
      }
    };
    convert();
  }, [currAmount, currFrom, currTo]);

  const handleDeleteTrip = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm('Are you sure you want to delete this trip itinerary?')) return;
    
    try {
      await tripAPI.delete(id);
      setTrips(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      alert("Failed to delete trip");
    }
  };

  const getStyleColor = (style: string) => {
    const colors: Record<string, string> = {
      luxury: 'bg-yellow-500 text-yellow-950',
      budget: 'bg-emerald-500 text-emerald-950',
      adventure: 'bg-orange-500 text-orange-950',
      family: 'bg-blue-500 text-blue-950',
      solo: 'bg-purple-500 text-purple-950',
      couple: 'bg-pink-500 text-pink-950'
    };
    return colors[style.toLowerCase()] || 'bg-slate-700 text-white';
  };

  // Statistic aggregate
  const totalBudget = trips.reduce((sum, t) => sum + (t.budget || 0), 0);
  const upcommingCount = trips.filter(t => new Date(t.startDate) > new Date()).length;

  return (
    <div className="min-h-screen bg-slatebg">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Your Travel Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Overview of your upcoming vacations, budgets, and weather updates.</p>
          </div>
          <Link 
            to="/create-trip" 
            className="inline-flex items-center space-x-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold px-5 py-3 rounded-xl shadow-neon transition"
          >
            <span>Plan New Vacation</span>
            <Compass className="h-4.5 w-4.5" />
          </Link>
        </div>

        {/* Statistic Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Total Planned Trips</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-white">{trips.length}</span>
              <Compass className="h-8 w-8 text-brand-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Total Travel Budget</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-accent-400">₹{totalBudget.toLocaleString()}</span>
              <DollarSign className="h-8 w-8 text-accent-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Upcoming Departures</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-white">{upcommingCount}</span>
              <Calendar className="h-8 w-8 text-brand-500 opacity-60" />
            </div>
          </div>

          <div className="glass-panel p-5">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block">Safety index (Latest Destination)</span>
            <div className="flex items-center justify-between mt-2">
              <span className="text-3xl font-black text-accent-400">{trips.length > 0 ? '9.4' : 'N/A'}</span>
              <TrendingUp className="h-8 w-8 text-accent-500 opacity-60" />
            </div>
          </div>
        </section>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Trips Section */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-brand-500" />
              <span>Active Travel Plans</span>
            </h2>

            {loading ? (
              <div className="text-center py-12 glass-panel">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500 mx-auto" />
                <p className="text-slate-500 text-sm mt-3">Loading your trip logs...</p>
              </div>
            ) : trips.length === 0 ? (
              <div className="glass-panel p-10 text-center flex flex-col items-center justify-center border-dashed">
                <Compass className="h-16 w-16 text-slate-700 animate-pulse mb-4" />
                <h3 className="text-lg font-bold text-white">No Trips Scheduled</h3>
                <p className="text-slate-500 text-sm max-w-sm mt-2">You haven't planned any trips yet. Trigger our AI service to generate a comprehensive itinerary for you!</p>
                <Link 
                  to="/create-trip" 
                  className="mt-6 bg-brand-500 hover:bg-brand-600 text-white font-semibold px-6 py-2.5 rounded-xl transition shadow-neon"
                >
                  Create First Trip
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {trips.map(trip => (
                  <div 
                    key={trip._id}
                    onClick={() => navigate(`/trip/${trip._id}`)}
                    className="glass-panel p-5 cursor-pointer glass-panel-hover flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${getStyleColor(trip.travelStyle)}`}>
                            {trip.travelStyle}
                          </span>
                          <h3 className="text-lg font-bold text-white mt-2 leading-tight">{trip.destination}</h3>
                        </div>
                        <button 
                          onClick={(e) => handleDeleteTrip(trip._id, e)}
                          className="text-slate-600 hover:text-red-400 p-1 transition"
                          title="Delete trip plan"
                        >
                          ✕
                        </button>
                      </div>
                      
                      <div className="space-y-2 mt-4 text-xs text-slate-400">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" />
                          <span>{new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="h-3.5 w-3.5 text-slate-500" />
                          <span>{trip.travelers} traveler(s) • {trip.pace} pacing</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-3.5 w-3.5 text-slate-500" />
                          <span>Budget: <strong className="text-white">₹{trip.budget}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slatebg-border pt-3 mt-4 flex items-center justify-between text-xs text-brand-400 font-bold group">
                      <span>Enter Trip Board</span>
                      <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Side Widgets */}
          <div className="space-y-6">
            
            {/* Weather Widget */}
            <div className="glass-panel p-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-4 uppercase tracking-wider text-slate-400">
                <CloudSun className="h-4.5 w-4.5 text-brand-500" />
                <span>Weather Highlights</span>
              </h3>
              
              {weather ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-black text-white">{weather.temperature}°C</span>
                      <span className="text-xs text-slate-400 block capitalize">{weather.description}</span>
                    </div>
                    <span className="text-3xl">🌤</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slatebg bg-opacity-40 p-2.5 rounded-lg border border-slatebg-border">
                    <div>
                      <span className="text-slate-500 block">Rain Risk</span>
                      <span className="text-white font-semibold">{weather.rainProbability}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">UV Index</span>
                      <span className="text-white font-semibold">{weather.uvIndex} / 10</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-brand-300 italic">{weather.packingSuggestions}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Plan a trip to Pondicherry, Ooty, or Kodaikanal to view live destination weather updates.</p>
              )}
            </div>

            {/* Currency Calculator Widget */}
            <div className="glass-panel p-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-4 uppercase tracking-wider text-slate-400">
                <TrendingUp className="h-4.5 w-4.5 text-accent-500" />
                <span>Currency Exchange Rate</span>
              </h3>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input 
                    type="number" 
                    value={currAmount} 
                    onChange={(e) => setCurrAmount(e.target.value)}
                    className="w-full glass-input text-xs" 
                    placeholder="Amount"
                  />
                  <select 
                    value={currFrom} 
                    onChange={(e) => setCurrFrom(e.target.value)}
                    className="bg-slatebg border border-slatebg-border text-white text-xs rounded-xl p-2.5 outline-none"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="JPY">JPY</option>
                    <option value="INR">INR</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 py-1">
                  <span>Converts to:</span>
                  <select 
                    value={currTo} 
                    onChange={(e) => setCurrTo(e.target.value)}
                    className="bg-slatebg border border-slatebg-border text-white text-[10px] rounded-lg p-1 outline-none"
                  >
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                    <option value="JPY">JPY</option>
                    <option value="INR">INR</option>
                  </select>
                </div>

                <div className="bg-slatebg bg-opacity-40 border border-slatebg-border p-3 rounded-xl text-center">
                  <span className="text-xs text-slate-400 block">Converted Value</span>
                  <span className="text-xl font-black text-white mt-1 block">
                    {currResult !== null ? `${currResult.toFixed(2)} ${currTo}` : 'Calculating...'}
                  </span>
                </div>
              </div>
            </div>

            {/* Notifications Widget */}
            <div className="glass-panel p-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-3 uppercase tracking-wider text-slate-400">
                <Clock className="h-4.5 w-4.5 text-brand-500" />
                <span>Recent Updates</span>
              </h3>

              <div className="space-y-3 max-h-[180px] overflow-y-auto">
                <div className="text-[11px] border-b border-slatebg-border border-opacity-50 pb-2">
                  <span className="text-slate-400 font-bold block">New Trip Synced</span>
                  <span className="text-slate-500 block">AI generator successfully finished writing Pondicherry.</span>
                </div>
                <div className="text-[11px] border-b border-slatebg-border border-opacity-50 pb-2">
                  <span className="text-slate-400 font-bold block">Collaborator Session Ready</span>
                  <span className="text-slate-500 block">Socket.IO cursor sharing initialized for your team board.</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
