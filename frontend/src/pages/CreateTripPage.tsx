import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Compass, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  PlaneTakeoff, 
  Sparkles,
  Info,
  ChevronLeft,
  ChevronRight,
  UtensilsCrossed,
  Activity,
  Heart
} from 'lucide-react';
import { tripAPI } from '../services/api';
import Navbar from '../components/Navbar';

const TRAVEL_STYLES = [
  { id: 'luxury', name: 'Luxury 💎', desc: 'Premium hotels & fine dining' },
  { id: 'budget', name: 'Budget 🎒', desc: 'Hostels, street food & free entries' },
  { id: 'adventure', name: 'Adventure 🧗', desc: 'Hikes, outdoors & wild thrill' },
  { id: 'family', name: 'Family 👨‍👩‍👧‍👦', desc: 'Kid friendly, safe pacing' },
  { id: 'solo', name: 'Solo 🧘', desc: 'Indie exploration, meeting locals' },
  { id: 'couple', name: 'Couple 💖', desc: 'Romantic dinners, scenic views' }
];

const INTERESTS_LIST = [
  'sightseeing', 'culture', 'history', 'food', 'nature', 
  'shopping', 'museums', 'nightlife', 'photography', 'beaches', 
  'hiking', 'art', 'spas', 'cafes'
];

export default function CreateTripPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('Planning Itinerary...');

  // Form Fields
  const [sourceCity, setSourceCity] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travelers, setTravelers] = useState(1);
  const [budget, setBudget] = useState(25000);
  const [travelStyle, setTravelStyle] = useState('couple');
  const [interests, setInterests] = useState<string[]>([]);
  const [foodPreference, setFoodPreference] = useState('anything');
  const [pace, setPace] = useState('moderate');

  // Multi-City Planner States
  const [plannerMode, setPlannerMode] = useState<'single' | 'multi'>('single');
  const [multiDestinations, setMultiDestinations] = useState<string[]>(['']);

  const handleMultiDestChange = (index: number, value: string) => {
    const updated = [...multiDestinations];
    updated[index] = value;
    setMultiDestinations(updated);
  };

  const handleAddMultiDest = () => {
    setMultiDestinations([...multiDestinations, '']);
  };

  const handleRemoveMultiDest = (index: number) => {
    setMultiDestinations(multiDestinations.filter((_, idx) => idx !== index));
  };

  // Prepopulate from URL queries if clicked from landing page search
  useEffect(() => {
    const destQuery = searchParams.get('dest');
    if (destQuery) {
      setDestination(destQuery);
    }
  }, [searchParams]);

  // Loading animation phrases
  useEffect(() => {
    if (!loading) return;
    const statuses = [
      'Extracting destination details...',
      'Analyzing local attractions & landmarks...',
      'Optimizing travel path & logistics...',
      'Retrieving local restaurant reviews...',
      'Structuring budget graphs and PDF checklist...',
      'Finalizing your curated trip itinerary...'
    ];
    let idx = 0;
    const interval = setInterval(() => {
      setLoadingStatus(statuses[idx % statuses.length]);
      idx++;
    }, 1800);
    return () => clearInterval(interval);
  }, [loading]);

  const handleInterestToggle = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest) 
        : [...prev, interest]
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      sourceCity: sourceCity || 'Chennai',
      destination: plannerMode === 'multi'
        ? multiDestinations.filter(d => d.trim() !== '').join(', ')
        : destination,
      startDate: startDate || new Date().toISOString(),
      endDate: endDate || new Date(Date.now() + 86400000 * 3).toISOString(),
      travelers,
      budget,
      travelStyle,
      interests,
      foodPreference,
      pace
    };

    try {
      const response = await tripAPI.create(payload);
      if (response.success && response.trip) {
        navigate(`/trip/${response.trip._id}`);
      } else {
        alert("Could not generate trip");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred during AI generation workflow.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 5));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="min-h-screen bg-slatebg">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-12">
        {loading ? (
          <div className="glass-panel p-16 text-center flex flex-col items-center justify-center fade-in">
            <Compass className="h-16 w-16 text-brand-500 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-white">Consulting AI Travel Expert...</h2>
            <p className="text-slate-400 text-sm mt-3 h-6 animate-pulse">{loadingStatus}</p>
            <div className="w-full bg-slatebg-border h-1.5 rounded-full overflow-hidden mt-8 max-w-md">
              <div className="bg-brand-500 h-full w-[65%] rounded-full animate-pulse" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="glass-panel p-8 space-y-8 fade-in">
            {/* Header / Step Tracker */}
            <div className="flex items-center justify-between border-b border-slatebg-border pb-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white">Vacation Designer</h2>
                <p className="text-slate-400 text-xs mt-1">Answer 5 quick inputs to customize your plan</p>
              </div>
              <div className="flex items-center space-x-1 text-xs text-slate-500 font-bold">
                <span className={step >= 1 ? 'text-brand-400' : ''}>1</span>
                <span>•</span>
                <span className={step >= 2 ? 'text-brand-400' : ''}>2</span>
                <span>•</span>
                <span className={step >= 3 ? 'text-brand-400' : ''}>3</span>
                <span>•</span>
                <span className={step >= 4 ? 'text-brand-400' : ''}>4</span>
                <span>•</span>
                <span className={step >= 5 ? 'text-brand-400' : ''}>5</span>
              </div>
            </div>

            {/* STEP 1: Destinations */}
            {step === 1 && (
              <div className="space-y-6 fade-in">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-brand-500" />
                  <span>Where are you departing from & going to?</span>
                </h3>

                {/* Planner Mode Switcher */}
                <div className="flex border-b border-slatebg-border pb-2 space-x-6">
                  <button
                    type="button"
                    onClick={() => setPlannerMode('single')}
                    className={`pb-2 text-xs font-black uppercase tracking-wider transition ${
                      plannerMode === 'single' ? 'text-brand-400 border-b-2 border-brand-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    📍 Single Destination
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlannerMode('multi')}
                    className={`pb-2 text-xs font-black uppercase tracking-wider transition ${
                      plannerMode === 'multi' ? 'text-brand-400 border-b-2 border-brand-400' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    🗺️ Multi-City Stops
                  </button>
                </div>

                {plannerMode === 'single' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Source City</label>
                      <input 
                        type="text" 
                        value={sourceCity} 
                        onChange={(e) => setSourceCity(e.target.value)} 
                        placeholder="e.g. Chennai, Bangalore" 
                        className="w-full glass-input"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Destination</label>
                      <input 
                        type="text" 
                        value={destination} 
                        onChange={(e) => setDestination(e.target.value)} 
                        placeholder="e.g. Pondicherry, Ooty, Kodaikanal" 
                        className="w-full glass-input"
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Source City</label>
                      <input 
                        type="text" 
                        value={sourceCity} 
                        onChange={(e) => setSourceCity(e.target.value)} 
                        placeholder="e.g. Chennai, Bangalore" 
                        className="w-full glass-input"
                        required
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Stopover Destinations (In order of travel)</label>
                      <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                        {multiDestinations.map((dest, idx) => (
                          <div key={idx} className="flex items-center space-x-3">
                            <span className="text-xs font-bold text-brand-400 shrink-0 w-5">{idx + 1}.</span>
                            <input 
                              type="text" 
                              value={dest} 
                              onChange={(e) => handleMultiDestChange(idx, e.target.value)} 
                              placeholder="e.g. Bangalore, Mysore, Ooty" 
                              className="flex-1 glass-input text-xs"
                              required
                            />
                            {multiDestinations.length > 1 && (
                              <button 
                                type="button" 
                                onClick={() => handleRemoveMultiDest(idx)}
                                className="text-red-400 hover:text-red-300 text-xs font-semibold shrink-0"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <button 
                        type="button" 
                        onClick={handleAddMultiDest}
                        className="text-brand-400 hover:text-brand-300 text-xs font-bold hover:underline flex items-center space-x-1 mt-2"
                      >
                        <span>+ Add next stopover city</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Dates & Travelers */}
            {step === 2 && (
              <div className="space-y-6 fade-in">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-brand-500" />
                  <span>Specify dates and travel party size</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Start Date</label>
                    <input 
                      type="date" 
                      value={startDate} 
                      onChange={(e) => setStartDate(e.target.value)} 
                      className="w-full glass-input" 
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">End Date</label>
                    <input 
                      type="date" 
                      value={endDate} 
                      onChange={(e) => setEndDate(e.target.value)} 
                      className="w-full glass-input" 
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
                    <Users className="h-4 w-4 text-slate-500" />
                    <span>Number of Travelers</span>
                  </label>
                  <input 
                    type="number" 
                    min={1} 
                    max={20}
                    value={travelers} 
                    onChange={(e) => setTravelers(Number(e.target.value))} 
                    className="w-full glass-input"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Budget & Pacing */}
            {step === 3 && (
              <div className="space-y-6 fade-in">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-brand-500" />
                  <span>Configure Budget Allocations & Pacing</span>
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-400 uppercase">
                    <span>Budget Limit: ₹{budget}</span>
                    <span>Max: ₹5,0,000</span>
                  </div>
                  <input 
                    type="range" 
                    min={5000} 
                    max={500000} 
                    step={5000}
                    value={budget} 
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full accent-brand-500 h-1.5 bg-slatebg-border rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 flex items-center space-x-1">
                    <Info className="h-3.5 w-3.5 text-brand-400" />
                    <span>Includes transport, hotel estimates and daily meals.</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
                    <Activity className="h-4 w-4 text-slate-500" />
                    <span>Trip Pacing</span>
                  </label>
                  <select 
                    value={pace} 
                    onChange={(e) => setPace(e.target.value)} 
                    className="w-full glass-input"
                  >
                    <option value="relaxed">Relaxed (Slow mornings, fewer locations)</option>
                    <option value="moderate">Moderate (Balanced walks, scenic rest)</option>
                    <option value="fast-paced">Fast-paced (Packed schedules, maximum highlights)</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 4: Travel Style & Diet */}
            {step === 4 && (
              <div className="space-y-6 fade-in">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-brand-500" />
                  <span>Choose your travel theme & cuisine style</span>
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  {TRAVEL_STYLES.map(style => (
                    <div 
                      key={style.id}
                      onClick={() => setTravelStyle(style.id)}
                      className={`p-4 rounded-xl border cursor-pointer text-left transition-all ${
                        travelStyle === style.id 
                          ? 'border-brand-500 bg-brand-500 bg-opacity-10 shadow-neon' 
                          : 'border-slatebg-border bg-slatebg bg-opacity-40 hover:border-slate-700'
                      }`}
                    >
                      <span className="text-white font-bold block text-sm">{style.name}</span>
                      <span className="text-slate-500 text-[10px] block mt-1">{style.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
                    <UtensilsCrossed className="h-4 w-4 text-slate-500" />
                    <span>Food Preference</span>
                  </label>
                  <select 
                    value={foodPreference} 
                    onChange={(e) => setFoodPreference(e.target.value)} 
                    className="w-full glass-input"
                  >
                    <option value="anything">Anything (No restrictions)</option>
                    <option value="vegetarian">Vegetarian (Veg specialties)</option>
                    <option value="vegan">Vegan (Plant-based only)</option>
                    <option value="halal">Halal friendly</option>
                    <option value="kosher">Kosher friendly</option>
                    <option value="gluten-free">Gluten-free</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 5: Interests Checklist */}
            {step === 5 && (
              <div className="space-y-6 fade-in">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-brand-500" />
                  <span>Select vacation interest tags (Multiple tags)</span>
                </h3>

                <div className="flex flex-wrap gap-2.5">
                  {INTERESTS_LIST.map(interest => {
                    const isSelected = interests.includes(interest);
                    return (
                      <button 
                        key={interest}
                        type="button"
                        onClick={() => handleInterestToggle(interest)}
                        className={`px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-wider transition ${
                          isSelected 
                            ? 'border-brand-500 bg-brand-500 text-white shadow-neon' 
                            : 'border-slatebg-border bg-slatebg bg-opacity-40 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Form actions navigation */}
            <div className="flex items-center justify-between border-t border-slatebg-border pt-6">
              {step > 1 ? (
                <button 
                  type="button" 
                  onClick={prevStep}
                  className="flex items-center space-x-1.5 border border-slatebg-border hover:bg-slatebg-border text-slate-300 font-bold px-4 py-2.5 rounded-xl transition"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button 
                  type="button" 
                  onClick={nextStep}
                  disabled={step === 1 && (plannerMode === 'single' ? !destination : multiDestinations.filter(d => d.trim() !== '').length === 0)}
                  className="flex items-center space-x-1.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-5 py-2.5 rounded-xl transition"
                >
                  <span>Continue</span>
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              ) : (
                <button 
                  type="submit"
                  className="flex items-center space-x-1.5 bg-accent-500 hover:bg-accent-600 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-neon-emerald"
                >
                  <Sparkles className="h-4.5 w-4.5" />
                  <span>Generate Vacation Plan</span>
                </button>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
