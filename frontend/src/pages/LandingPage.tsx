import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { logout } from '../redux/authSlice';
import { 
  Compass, 
  Sparkles, 
  Users, 
  DollarSign, 
  Map, 
  FileText, 
  ArrowRight, 
  Star,
  Shield,
  Zap,
  Globe,
  Menu,
  X,
  Check,
  LayoutDashboard,
  LogOut,
  Calendar,
  MessageSquare,
  TrendingUp,
  Sun,
  Lock,
  ChevronDown,
  ChevronUp,
  Github,
  Twitter,
  Mail
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchVal, setSearchVal] = useState('');
  
  // Redux authentication state
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // Navbar scroll visual state transition
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scrolling when mobile menu drawer is open
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/create-trip?dest=${encodeURIComponent(searchVal)}`);
    } else {
      navigate('/create-trip');
    }
  };

  // FAQ Accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const faqData = [
    {
      q: "How does the AI itinerary generator work?",
      a: "Our advanced engine uses state-of-the-art AI to analyze your destination, travel duration, pacing preferences, and interests. It then queries local details to build a detailed, optimized day-by-day itinerary including attractions, cafes, and geographical routes."
    },
    {
      q: "Can I collaborate with my friends in real time?",
      a: "Yes! Once you generate or create a trip, simply invite your friends via link. You will be able to see each other's mouse pointers in real time, split expenses, vote on attractions, and chat directly in the workspace."
    },
    {
      q: "What is included in the PDF export brochure?",
      a: "The PDF export is a beautifully formatted travel booklet that contains your detailed calendar blocks, packing check-lists, safety indexes, local emergency contacts, and maps, allowing you to access key details offline while traveling."
    },
    {
      q: "Is there a limit to how many trips I can plan?",
      a: "The standard Free tier allows you to generate up to 3 AI trip plans total. If you unlock the Pro Traveler tier, you get unlimited AI itinerary creations, live collaborative workspaces, unlimited PDF downloads, and advanced safety indexes."
    }
  ];

  return (
    <div className="min-h-screen relative bg-slatebg overflow-x-hidden text-slate-100 font-sans selection:bg-brand-500 selection:text-white">
      {/* CSS Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

      {/* Floating Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[130px] pointer-events-none" />
      <div className="absolute top-[35%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-brand-600/5 blur-[140px] pointer-events-none" />

      {/* Navigation Header */}
      <nav 
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'border-b border-slatebg-border/60 bg-slatebg/85 shadow-lg shadow-black/25 py-3.5 backdrop-blur-lg' 
            : 'border-b border-transparent bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 shrink-0 group">
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-brand-500 to-accent-500 opacity-60 blur-xs group-hover:opacity-100 transition duration-300" />
              <Compass className="relative h-7 w-7 text-white bg-slatebg-card p-1 rounded-full border border-slatebg-border/50 animate-spin-slow" />
            </div>
            <span className="text-xl font-extrabold font-heading text-white tracking-wide">
              AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-accent-400">Traveler</span>
            </span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-brand-400 transition-colors duration-250">Features</a>
            <a href="#pricing" className="hover:text-brand-400 transition-colors duration-250">Pricing</a>
            <a href="#faq" className="hover:text-brand-400 transition-colors duration-250">FAQ</a>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="flex items-center space-x-2 text-sm font-semibold text-slate-300 hover:text-white bg-slatebg-card hover:bg-slatebg-border px-4 py-2 rounded-xl border border-slatebg-border/60 transition"
                >
                  <LayoutDashboard className="h-4.5 w-4.5 text-brand-400" />
                  <span>Dashboard</span>
                </Link>
                
                <div className="flex items-center space-x-3 border-l border-slatebg-border pl-6 py-1">
                  <img 
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`} 
                    alt="avatar" 
                    className="h-8.5 w-8.5 rounded-full border border-brand-500/80 bg-slate-800"
                  />
                  <div className="text-left hidden lg:block">
                    <span className="text-xs text-white font-bold block">{user?.name}</span>
                    <span className="text-[10px] text-slate-500 block capitalize">{user?.role}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-red-400 transition pl-2"
                    title="Log Out"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-white px-4 py-2 transition font-semibold text-sm">
                  Log In
                </Link>
                <Link 
                  to="/register" 
                  className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-neon hover:shadow-lg transition-all duration-300 text-sm"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex md:hidden text-slate-300 hover:text-white p-2.5 transition outline-none rounded-xl hover:bg-slatebg-border bg-slatebg-card bg-opacity-40 border border-slatebg-border/40"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-5.5 w-5.5" /> : <Menu className="h-5.5 w-5.5" />}
          </button>
        </div>

        {/* Mobile Drawer Overlay */}
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 z-40 bg-slatebg/60 backdrop-blur-sm md:hidden"
              />
              
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="md:hidden border-b border-slatebg-border bg-slatebg-card bg-opacity-95 backdrop-blur-xl px-6 py-6 space-y-6 absolute top-full left-0 right-0 z-50 shadow-glass rounded-b-2xl"
              >
                <div className="flex flex-col space-y-3">
                  <a 
                    href="#features" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 text-slate-300 hover:text-white hover:bg-slatebg-border/60 py-3 px-4 rounded-xl text-sm font-medium transition"
                  >
                    <Sparkles className="h-4.5 w-4.5 text-brand-400" />
                    <span>Features</span>
                  </a>
                  <a 
                    href="#pricing" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 text-slate-300 hover:text-white hover:bg-slatebg-border/60 py-3 px-4 rounded-xl text-sm font-medium transition"
                  >
                    <DollarSign className="h-4.5 w-4.5 text-accent-400" />
                    <span>Pricing</span>
                  </a>
                  <a 
                    href="#faq" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-3 text-slate-300 hover:text-white hover:bg-slatebg-border/60 py-3 px-4 rounded-xl text-sm font-medium transition"
                  >
                    <MessageSquare className="h-4.5 w-4.5 text-brand-400" />
                    <span>FAQ</span>
                  </a>
                </div>

                <div className="border-t border-slatebg-border/50 pt-5 flex flex-col space-y-3">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center space-x-3 bg-slatebg/40 p-3.5 rounded-2xl border border-slatebg-border/40">
                        <img 
                          src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`} 
                          alt="avatar" 
                          className="h-10 w-10 rounded-full border border-brand-500 bg-slate-800"
                        />
                        <div className="text-left flex-1 min-w-0">
                          <span className="text-sm text-white font-bold block truncate">{user?.name}</span>
                          <span className="text-xs text-slate-500 block capitalize">{user?.role}</span>
                        </div>
                      </div>
                      
                      <Link 
                        to="/dashboard" 
                        onClick={() => setIsOpen(false)}
                        className="w-full flex items-center justify-center space-x-2 bg-slatebg-border hover:bg-slatebg-border/80 text-white py-3 rounded-xl text-sm font-semibold transition"
                      >
                        <LayoutDashboard className="h-4.5 w-4.5 text-brand-400" />
                        <span>Go to Dashboard</span>
                      </Link>
                      
                      <button 
                        onClick={() => {
                          setIsOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center justify-center space-x-2 text-red-400 hover:text-red-300 py-3 rounded-xl text-sm font-semibold hover:bg-red-500/10 transition"
                      >
                        <LogOut className="h-4.5 w-4.5" />
                        <span>Log Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link 
                        to="/login" 
                        onClick={() => setIsOpen(false)}
                        className="w-full text-center text-slate-300 hover:text-white py-3 rounded-xl text-sm font-medium hover:bg-slatebg-border/60 transition"
                      >
                        Log In
                      </Link>
                      <Link 
                        to="/register" 
                        onClick={() => setIsOpen(false)}
                        className="w-full bg-gradient-to-r from-brand-500 to-brand-600 text-center text-white py-3 rounded-xl font-semibold shadow-neon transition"
                      >
                        Start Free
                      </Link>
                    </>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center space-x-2 bg-brand-500/10 border border-brand-500/25 rounded-full px-4 py-1.5 text-xs text-brand-400 mb-8 shadow-sm"
        >
          <Sparkles className="h-4 w-4" />
          <span>New generation AI-Powered Travel Engine v2.0 is Live</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-8xl font-extrabold font-heading text-white tracking-tight leading-[1.1] max-w-5xl mx-auto"
        >
          Plan Your Next Vacation <br/>
          In <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-brand-500 to-accent-400 text-glow">Seconds</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-slate-400 text-lg md:text-2xl max-w-3xl mx-auto mt-6 leading-relaxed"
        >
          Get personalized day-by-day itineraries, instant budget allocations, safety profiles, real-time collaboration threads, and offline brochures.
        </motion.p>

        {/* Hero Search Box */}
        <motion.form 
          onSubmit={handleSearchSubmit}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-2xl mx-auto mt-10 bg-slatebg-card border border-slatebg-border p-1.5 sm:p-2 rounded-2xl flex items-center shadow-glass relative w-full focus-within:border-brand-500/60 transition duration-300"
        >
          <Compass className="h-6 w-6 text-slate-500 ml-4 hidden sm:block shrink-0" />
          <input 
            type="text" 
            placeholder="Where is your next destination? (e.g. Goa, Manali, Jaipur...)"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent px-2 sm:px-4 py-2.5 sm:py-3.5 outline-none text-white placeholder-slate-500 text-sm sm:text-base min-w-0"
          />
          <button 
            type="submit"
            className="bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-bold px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-xl flex items-center space-x-2 transition shadow-neon text-sm sm:text-base shrink-0"
          >
            <span>Plan Now</span>
            <ArrowRight className="h-4.5 w-4.5 shrink-0" />
          </button>
        </motion.form>

        {/* Prompt Recommendation Tags */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2.5 mt-4 text-xs"
        >
          <span className="text-slate-500 font-medium">Try searching:</span>
          {['Goa, India', 'Manali, Himachal Pradesh', 'Jaipur, Rajasthan', 'Kerala Backwaters', 'Leh Ladakh'].map((dest) => (
            <button
              key={dest}
              type="button"
              onClick={() => setSearchVal(dest)}
              className="bg-slatebg-card/60 hover:bg-slatebg-border border border-slatebg-border/40 hover:border-brand-500/30 text-slate-400 hover:text-white px-3 py-1 rounded-full transition-all duration-200"
            >
              {dest}
            </button>
          ))}
        </motion.div>

        {/* Feature quick info badges */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-6 md:gap-12 mt-12 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-t border-slatebg-border/30 pt-8 max-w-4xl mx-auto"
        >
          <span className="flex items-center space-x-2"><Shield className="h-4 w-4 text-brand-500" /> <span>Secure JWT Access</span></span>
          <span className="flex items-center space-x-2"><Zap className="h-4 w-4 text-accent-500" /> <span>FastAPI Generation</span></span>
          <span className="flex items-center space-x-2"><Globe className="h-4 w-4 text-brand-500" /> <span>Interactive Web Maps</span></span>
        </motion.div>
      </header>

      {/* High-Fidelity Floating Mock UI Card (Wow aesthetics) */}
      <section className="max-w-6xl mx-auto px-6 pb-28 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="glass-panel border-slatebg-border/70 p-1 md:p-1.5 shadow-2xl relative overflow-hidden bg-slatebg-card/40 backdrop-blur-md"
        >
          {/* Top Window chrome */}
          <div className="flex items-center justify-between border-b border-slatebg-border/60 px-5 py-3.5 bg-slatebg-card/90">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <span className="w-3 h-3 rounded-full bg-green-500/80" />
              <span className="text-[11px] text-slate-400 font-medium ml-3 bg-slatebg px-3 py-1 rounded-md border border-slatebg-border/30">
                https://ai-planner-workspace.io/paris-summer-trip
              </span>
            </div>
            
            <div className="flex items-center space-x-2 text-xs text-slate-300 bg-brand-500/10 border border-brand-500/20 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-500 animate-ping" />
              <span className="font-semibold text-brand-400">4 Active Planners</span>
            </div>
          </div>
          
          {/* Workspace Body Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 bg-slatebg-card/25">
            {/* Sidebar Mock */}
            <div className="hidden lg:flex flex-col space-y-2 border-r border-slatebg-border/30 pr-4 py-2 text-xs text-slate-400">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2 pl-2">Workspace</span>
              <div className="flex items-center space-x-2.5 bg-brand-500/15 text-brand-400 border border-brand-500/20 px-3 py-2 rounded-lg font-semibold">
                <Compass className="h-4 w-4" />
                <span>Paris Planner</span>
              </div>
              <div className="flex items-center space-x-2.5 hover:bg-slatebg-border/40 px-3 py-2 rounded-lg transition">
                <Calendar className="h-4 w-4" />
                <span>Calendar Timeline</span>
              </div>
              <div className="flex items-center space-x-2.5 hover:bg-slatebg-border/40 px-3 py-2 rounded-lg transition">
                <Users className="h-4 w-4" />
                <span>Travel Crew (4)</span>
              </div>
              <div className="flex items-center space-x-2.5 hover:bg-slatebg-border/40 px-3 py-2 rounded-lg transition">
                <FileText className="h-4 w-4" />
                <span>PDF Brochures</span>
              </div>
            </div>

            {/* Core Timelines Content */}
            <div className="lg:col-span-2 space-y-4 py-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-white font-bold text-sm tracking-wide">Itinerary Schedule</h3>
                <span className="text-[10px] bg-slatebg border border-slatebg-border/40 px-2 py-0.5 rounded text-slate-400 uppercase font-semibold">July 2026</span>
              </div>

              {/* Event 1 */}
              <div className="bg-slatebg-card/85 p-4 rounded-xl border border-slatebg-border/50 shadow-md relative group hover:border-brand-500/40 transition">
                <div className="absolute top-4 right-4 flex -space-x-1.5">
                  <span className="w-5 h-5 rounded-full bg-blue-500 border border-slatebg text-[8px] flex items-center justify-center font-bold text-white">EM</span>
                  <span className="w-5 h-5 rounded-full bg-emerald-500 border border-slatebg text-[8px] flex items-center justify-center font-bold text-white">AL</span>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-brand-400 font-extrabold uppercase tracking-widest">
                  <Calendar className="h-3 w-3" />
                  <span>Day 1 • 09:30 AM</span>
                </div>
                <h4 className="text-white font-bold text-base mt-1.5">Eiffel Tower Summit Skip-the-Line</h4>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">Fast-track access elevator to the third floor summit. Perfect panoramic photo session across the city.</p>
                <div className="flex items-center space-x-2 mt-3 text-[10px] text-slate-500">
                  <span className="bg-slatebg px-2 py-0.5 rounded border border-slatebg-border/40 text-accent-400">Activity Level: Medium</span>
                  <span>•</span>
                  <span>Estimated: 2.5 hrs</span>
                </div>
              </div>

              {/* Event 2 */}
              <div className="bg-slatebg-card/85 p-4 rounded-xl border border-slatebg-border/50 shadow-md relative group hover:border-accent-500/40 transition">
                <div className="absolute top-4 right-4 flex -space-x-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-500 border border-slatebg text-[8px] flex items-center justify-center font-bold text-white">MD</span>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-accent-400 font-extrabold uppercase tracking-widest">
                  <Calendar className="h-3 w-3" />
                  <span>Day 1 • 02:00 PM</span>
                </div>
                <h4 className="text-white font-bold text-base mt-1.5">Louvre Museum Masterpieces Route</h4>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">Guided 2-hour walk seeing Mona Lisa, Venus de Milo, and Winged Victory, followed by espresso at Cafe Marly.</p>
                <div className="flex items-center space-x-2 mt-3 text-[10px] text-slate-500">
                  <span className="bg-slatebg px-2 py-0.5 rounded border border-slatebg-border/40 text-brand-400">Activity Level: Easy</span>
                  <span>•</span>
                  <span>Estimated: 3 hrs</span>
                </div>
              </div>
            </div>

            {/* Sidebar widgets */}
            <div className="space-y-4 py-2">
              {/* Cost Allocation Widget */}
              <div className="bg-slatebg-card/90 p-4 rounded-xl border border-slatebg-border/50 shadow-md">
                <div className="flex items-center justify-between mb-3 border-b border-slatebg-border/40 pb-2">
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider">Group Budget</h4>
                  <TrendingUp className="h-4 w-4 text-brand-400" />
                </div>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Accommodation</span>
                      <span className="text-white font-bold">₹12,000</span>
                    </div>
                    <div className="w-full bg-slatebg h-1.5 rounded-full overflow-hidden">
                      <div className="bg-brand-500 h-full rounded-full" style={{ width: '60%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Dining & Cafes</span>
                      <span className="text-white font-bold">₹5,500</span>
                    </div>
                    <div className="w-full bg-slatebg h-1.5 rounded-full overflow-hidden">
                      <div className="bg-accent-500 h-full rounded-full" style={{ width: '25%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Sightseeing / Museum</span>
                      <span className="text-white font-bold">₹3,200</span>
                    </div>
                    <div className="w-full bg-slatebg h-1.5 rounded-full overflow-hidden">
                      <div className="bg-brand-300 h-full rounded-full" style={{ width: '15%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Collaborative Chat Widget */}
              <div className="bg-slatebg-card/90 p-4 rounded-xl border border-slatebg-border/50 shadow-md">
                <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-2.5 pb-1 border-b border-slatebg-border/40 flex items-center space-x-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-brand-400" />
                  <span>Discussion Threads</span>
                </h4>
                <div className="space-y-2 text-[11px] max-h-[110px] overflow-y-auto no-scrollbar">
                  <div className="bg-slatebg/50 p-2 rounded border border-slatebg-border/30">
                    <span className="text-brand-400 font-bold block mb-0.5">Alex L.</span>
                    <span className="text-slate-300">Added the Louvre tour to Day 1 afternoon. Thoughts?</span>
                  </div>
                  <div className="bg-slatebg/50 p-2 rounded border border-slatebg-border/30">
                    <span className="text-accent-400 font-bold block mb-0.5">Emma S.</span>
                    <span className="text-slate-300">Looks great! Booked the skip-the-line tickets.</span>
                  </div>
                </div>
              </div>

              {/* Safety index & Weather */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slatebg-card/90 p-3.5 rounded-xl border border-slatebg-border/50 text-center">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block">Safety Index</span>
                  <span className="text-2xl font-extrabold text-accent-400 mt-1 block">9.5/10</span>
                </div>
                <div className="bg-slatebg-card/90 p-3.5 rounded-xl border border-slatebg-border/50 text-center flex flex-col justify-center items-center">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider block mb-0.5">Forecast</span>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <Sun className="h-4.5 w-4.5 text-yellow-500" />
                    <span className="text-base font-extrabold text-white">24°C</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mouse cursor visual hints */}
          <div className="absolute top-[52%] left-[42%] pointer-events-none hidden lg:flex items-center space-x-1 bg-brand-500 text-white text-[9px] font-bold py-1 px-2.5 rounded-md shadow-neon-brand animate-bounce">
            <Compass className="h-3 w-3 rotate-45 animate-spin-slow" />
            <span>Emma S. editing</span>
          </div>
          <div className="absolute bottom-[28%] right-[22%] pointer-events-none hidden lg:flex items-center space-x-1 bg-accent-500 text-white text-[9px] font-bold py-1 px-2.5 rounded-md shadow-neon-accent">
            <Compass className="h-3 w-3 rotate-45 animate-spin-slow" />
            <span>Alex L. split bill</span>
          </div>
        </motion.div>
      </section>

      {/* Visual Journey Connection Flow */}
      <section className="max-w-7xl mx-auto px-6 py-20 relative z-10 border-t border-slatebg-border/40">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold font-heading text-white">Engineered Travel Planning Flow</h2>
          <p className="text-slate-400 text-sm md:text-base mt-4">We simplify complex vacation preparations into three straightforward, intuitive stages.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connecting line helper */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-500/20 via-accent-500/20 to-brand-500/20 z-0 hidden md:block -translate-y-1/2" />

          {/* Step 1 */}
          <div className="bg-slatebg-card/55 backdrop-blur border border-slatebg-border p-8 rounded-2xl relative z-10 hover:border-brand-500/50 transition duration-300">
            <div className="w-12 h-12 rounded-full bg-brand-500/10 border border-brand-500/35 flex items-center justify-center font-bold text-brand-400 text-lg mb-6 shadow-sm">
              01
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Input Travel Goals</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Enter your dream destination and select options for budget range, calendar dates, co-travelers, and trip pacing.</p>
          </div>

          {/* Step 2 */}
          <div className="bg-slatebg-card/55 backdrop-blur border border-slatebg-border p-8 rounded-2xl relative z-10 hover:border-accent-500/50 transition duration-300">
            <div className="w-12 h-12 rounded-full bg-accent-500/10 border border-accent-500/35 flex items-center justify-center font-bold text-accent-400 text-lg mb-6 shadow-sm">
              02
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Co-Plan Instantly</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Share the link with co-travelers to dynamically modify timelines, build budgets, vote on items, and chat synchronously.</p>
          </div>

          {/* Step 3 */}
          <div className="bg-slatebg-card/55 backdrop-blur border border-slatebg-border p-8 rounded-2xl relative z-10 hover:border-brand-500/50 transition duration-300">
            <div className="w-12 h-12 rounded-full bg-brand-500/10 border border-brand-500/35 flex items-center justify-center font-bold text-brand-400 text-lg mb-6 shadow-sm">
              03
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Sync Offline & Go</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Receive live weather updates, pack items using smart lists, and download detailed PDF itineraries for offline reference.</p>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="scroll-mt-24 max-w-7xl mx-auto px-6 py-20 relative z-10 border-t border-slatebg-border/40">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold font-heading text-white">Full-Featured Traveling Engine</h2>
          <p className="text-slate-400 text-sm md:text-base mt-4">Every mechanism from itinerary timeline design to budget graphs split is fully automated.</p>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {/* Feature 1 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-6 border border-brand-500/20 group-hover:bg-brand-500/20 transition duration-300">
              <Sparkles className="h-6 w-6 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Itinerary Generator</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Personalized timetables, hotel stays, cafe directions, and site pacing generated instantly by custom AI models.</p>
          </motion.div>

          {/* Feature 2 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-accent-500/10 flex items-center justify-center mb-6 border border-accent-500/20 group-hover:bg-accent-500/20 transition duration-300">
              <Users className="h-6 w-6 text-accent-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Real-Time Collaboration</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Invite travel companions, synchronize mouse vectors, co-edit schedules, vote on destinations, and split expenses.</p>
          </motion.div>

          {/* Feature 3 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-6 border border-brand-500/20 group-hover:bg-brand-500/20 transition duration-300">
              <DollarSign className="h-6 w-6 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Interactive Budgeting</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Log receipts, chart currency conversions, split costs evenly, and compare actual expenses against travel limits.</p>
          </motion.div>

          {/* Feature 4 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-accent-500/10 flex items-center justify-center mb-6 border border-accent-500/20 group-hover:bg-accent-500/20 transition duration-300">
              <Map className="h-6 w-6 text-accent-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Map Integration</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Plot coordinates visually on vector maps, calculate driving distances, and build travel routes sequentially.</p>
          </motion.div>

          {/* Feature 5 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-6 border border-brand-500/20 group-hover:bg-brand-500/20 transition duration-300">
              <FileText className="h-6 w-6 text-brand-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Formatted PDF Exports</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Compile itinerary schedules, travel packing lists, maps, and safety checklists into formatted PDF booklets.</p>
          </motion.div>

          {/* Feature 6 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 glass-panel-hover group">
            <div className="w-12 h-12 rounded-xl bg-accent-500/10 flex items-center justify-center mb-6 border border-accent-500/20 group-hover:bg-accent-500/20 transition duration-300">
              <Globe className="h-6 w-6 text-accent-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Weather & Currency Sync</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Track temperatures, UV Index reports, currency updates, and custom packing advice for target regions.</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="bg-slatebg-card/25 py-24 border-t border-b border-slatebg-border/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white">Loved by Explorers</h2>
            <p className="text-slate-400 mt-2">What verified travelers think about their AI Travel planners</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* T1 */}
            <div className="glass-panel p-8 flex flex-col justify-between hover:border-brand-500/35 transition duration-300">
              <div>
                <div className="flex items-center space-x-1 text-yellow-500 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-slate-300 text-sm italic leading-relaxed">"The AI plan for Goa and Munnar was spot on. Saved us hours of research! The budget calculation was very accurate."</p>
              </div>
              <div className="flex items-center mt-6 space-x-3 border-t border-slatebg-border/30 pt-4">
                <div className="w-10 h-10 rounded-full bg-brand-500/15 flex items-center justify-center font-bold text-sm text-brand-400 border border-brand-500/30">ES</div>
                <div>
                  <h4 className="text-white text-xs font-bold">Emma Smith</h4>
                  <span className="text-slate-500 text-[10px] tracking-wider uppercase font-semibold">Family Vacationer</span>
                </div>
              </div>
            </div>

            {/* T2 */}
            <div className="glass-panel p-8 flex flex-col justify-between hover:border-accent-500/35 transition duration-300">
              <div>
                <div className="flex items-center space-x-1 text-yellow-500 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-slate-300 text-sm italic leading-relaxed">"We used the collaboration board to vote on hotels. Pointer synchronization allowed 4 of us to edit in real time. Simply amazing!"</p>
              </div>
              <div className="flex items-center mt-6 space-x-3 border-t border-slatebg-border/30 pt-4">
                <div className="w-10 h-10 rounded-full bg-accent-500/15 flex items-center justify-center font-bold text-sm text-accent-400 border border-accent-500/30">AL</div>
                <div>
                  <h4 className="text-white text-xs font-bold">Alex Lee</h4>
                  <span className="text-slate-500 text-[10px] tracking-wider uppercase font-semibold">Adventure Crew Leader</span>
                </div>
              </div>
            </div>

            {/* T3 */}
            <div className="glass-panel p-8 flex flex-col justify-between hover:border-brand-500/35 transition duration-300">
              <div>
                <div className="flex items-center space-x-1 text-yellow-500 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-slate-300 text-sm italic leading-relaxed">"Highly recommend the PDF export option. I downloaded it to my mobile and accessed my packing checklists offline."</p>
              </div>
              <div className="flex items-center mt-6 space-x-3 border-t border-slatebg-border/30 pt-4">
                <div className="w-10 h-10 rounded-full bg-brand-500/15 flex items-center justify-center font-bold text-sm text-brand-400 border border-brand-500/30">MD</div>
                <div>
                  <h4 className="text-white text-xs font-bold">Marcus Davis</h4>
                  <span className="text-slate-500 text-[10px] tracking-wider uppercase font-semibold">Solo Backpacker</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="scroll-mt-24 max-w-7xl mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white">Transparent Pricing Plans</h2>
          <p className="text-slate-400 mt-2">Get started free or unlock infinite AI travel Generations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <div className="glass-panel p-8 border-slatebg-border/60 flex flex-col justify-between hover:border-slatebg-border/90 transition duration-300 bg-slatebg-card/30">
            <div>
              <span className="text-slate-500 text-xs font-bold tracking-widest uppercase">Standard Option</span>
              <h3 className="text-white text-3xl font-extrabold mt-2">Free Plan</h3>
              <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">Perfect for planning weekend getaways or solo travels.</p>
              
              <ul className="space-y-4 mt-8 text-sm text-slate-300">
                <li className="flex items-start space-x-3">
                  <Check className="h-4.5 w-4.5 text-accent-400 shrink-0 mt-0.5" />
                  <span>3 AI Trip plans total</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="h-4.5 w-4.5 text-accent-400 shrink-0 mt-0.5" />
                  <span>Standard day itinerary blocks</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Check className="h-4.5 w-4.5 text-accent-400 shrink-0 mt-0.5" />
                  <span>Personal expense logs split</span>
                </li>
                <li className="flex items-start space-x-3 text-slate-500">
                  <X className="h-4.5 w-4.5 text-slate-600 shrink-0 mt-0.5" />
                  <span>Socket.IO live group collaboration</span>
                </li>
                <li className="flex items-start space-x-3 text-slate-500">
                  <X className="h-4.5 w-4.5 text-slate-600 shrink-0 mt-0.5" />
                  <span>PDF offline brochure exports</span>
                </li>
              </ul>
            </div>
            
            <Link 
              to="/register" 
              className="w-full mt-10 block py-3 rounded-xl border border-slatebg-border hover:bg-slatebg-border text-center text-white hover:text-white font-bold transition duration-200"
            >
              Start Free
            </Link>
          </div>

          {/* Premium Tier */}
          <div className="glass-panel p-8 border-brand-500 shadow-neon flex flex-col justify-between relative overflow-hidden bg-slatebg-card/60">
            <div className="absolute top-0 right-0 bg-brand-500 text-white font-extrabold text-[10px] px-5 py-1.5 rounded-bl-xl tracking-wider uppercase shadow-md">
              Popular
            </div>
            <div>
              <span className="text-brand-400 text-xs font-bold tracking-widest uppercase">Pro Explorer</span>
              <h3 className="text-white text-3xl font-extrabold mt-2">₹499<span className="text-slate-500 font-medium text-lg">/mo</span></h3>
              <p className="text-slate-300 text-sm mt-1.5 leading-relaxed">Unlock complete features for infinite group travels.</p>
              
              <ul className="space-y-4 mt-8 text-sm text-slate-200">
                <li className="flex items-start space-x-3 text-brand-400">
                  <Check className="h-4.5 w-4.5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-slate-100">Unlimited AI Itinerary creations</span>
                </li>
                <li className="flex items-start space-x-3 text-brand-400">
                  <Check className="h-4.5 w-4.5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-slate-100">Socket.IO Live collaboration board</span>
                </li>
                <li className="flex items-start space-x-3 text-brand-400">
                  <Check className="h-4.5 w-4.5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-slate-100">Unlimited PDF export downloads</span>
                </li>
                <li className="flex items-start space-x-3 text-brand-400">
                  <Check className="h-4.5 w-4.5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-slate-100">AI Chat Assistant re-planning</span>
                </li>
                <li className="flex items-start space-x-3 text-brand-400">
                  <Check className="h-4.5 w-4.5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-slate-100">Advanced safety metrics and forecasts</span>
                </li>
              </ul>
            </div>
            
            <Link 
              to="/register" 
              className="w-full mt-10 block py-3.5 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-center text-white font-extrabold rounded-xl shadow-neon transition"
            >
              Get Premium Access
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section id="faq" className="scroll-mt-24 max-w-4xl mx-auto px-6 py-20 relative z-10 border-t border-slatebg-border/40">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white">Frequently Asked Questions</h2>
          <p className="text-slate-400 mt-2">Answers to common questions about the travel platform.</p>
        </div>

        <div className="space-y-4">
          {faqData.map((faq, index) => {
            const isFaqOpen = openFaq === index;
            return (
              <div 
                key={index} 
                className="bg-slatebg-card/40 border border-slatebg-border/80 rounded-2xl overflow-hidden transition-all duration-300 hover:border-brand-500/30"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-5 md:p-6 text-left focus:outline-none"
                >
                  <span className="text-white font-bold text-sm md:text-base leading-relaxed pr-4">{faq.q}</span>
                  {isFaqOpen ? (
                    <ChevronUp className="h-5 w-5 text-brand-400 shrink-0 transition-transform duration-300" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400 shrink-0 transition-transform duration-300" />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {isFaqOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                      <div className="px-5 md:px-6 pb-6 pt-1 text-xs md:text-sm text-slate-400 leading-relaxed border-t border-slatebg-border/30 bg-slatebg-card/20">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Redesigned Multi-Column Footer */}
      <footer className="border-t border-slatebg-border/50 bg-slatebg-card/20 pt-16 pb-12 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 pb-12 border-b border-slatebg-border/30">
            {/* Column 1 - Brand */}
            <div className="space-y-4">
              <Link to="/" className="flex items-center space-x-2 shrink-0">
                <Compass className="h-6 w-6 text-brand-500 animate-spin-slow" />
                <span className="text-lg font-bold font-heading text-white tracking-wide">AI Traveler</span>
              </Link>
              <p className="text-slate-400 text-xs leading-relaxed max-w-xs">
                Next generation travel itinerary engine designed to generate detailed custom vacations lists, budgets split, maps, and safety checklists.
              </p>
              <div className="flex space-x-3 pt-2 text-slate-400">
                <a href="#" className="hover:text-white transition"><Twitter className="h-4.5 w-4.5" /></a>
                <a href="#" className="hover:text-white transition"><Github className="h-4.5 w-4.5" /></a>
                <a href="#" className="hover:text-white transition"><Mail className="h-4.5 w-4.5" /></a>
              </div>
            </div>

            {/* Column 2 - Product */}
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Product</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li><a href="#features" className="hover:text-white transition">Features Map</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing Plans</a></li>
                <li><a href="#" className="hover:text-white transition">AI Models Engine</a></li>
                <li><a href="#" className="hover:text-white transition">Integrations API</a></li>
              </ul>
            </div>

            {/* Column 3 - Company */}
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Company</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Planners Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Work Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Brand Press Kit</a></li>
              </ul>
            </div>

            {/* Column 4 - Support */}
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Help & Security</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition">Support Ticket</a></li>
                <li><a href="#" className="hover:text-white transition">Security Index</a></li>
                <li><a href="#" className="hover:text-white transition">API Keys Logs</a></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} AI Travel Planner Inc. All rights reserved.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-slate-300 transition">Privacy Policy</a>
              <a href="#" className="hover:text-slate-300 transition">Terms of Service</a>
              <a href="#" className="hover:text-slate-300 transition">Cookie Settings</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
