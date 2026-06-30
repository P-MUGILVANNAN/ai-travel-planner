import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { io, Socket } from 'socket.io-client';
import { 
  Compass, 
  Calendar, 
  Users, 
  DollarSign, 
  MapPin, 
  Trash2, 
  Edit3, 
  Plus, 
  Download, 
  Send,
  CloudSun, 
  Map, 
  PieChart as PieIcon, 
  BedDouble, 
  UtensilsCrossed, 
  Users2,
  Sparkles,
  Info,
  ChevronDown,
  CheckCircle,
  HelpCircle,
  MessageSquare,
  AlertCircle,
  PlaneTakeoff,
  Train,
  Bus,
  Car,
  Mail
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { tripAPI, expenseAPI, collabAPI, externalAPI, pdfAPI } from '../services/api';
import { RootState } from '../redux/store';
import Navbar from '../components/Navbar';

export default function TripBoardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Board states
  const [activeTab, setActiveTab] = useState<'itinerary' | 'transport' | 'hotels' | 'restaurants' | 'budget' | 'collab'>('itinerary');
  const [trip, setTrip] = useState<any>(null);
  const [itinerary, setItinerary] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [activeDay, setActiveDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hotelPage, setHotelPage] = useState(1);
  const [restaurantPage, setRestaurantPage] = useState(1);
  const [emailLoading, setEmailLoading] = useState(false);
  
  // Weather state
  const [weather, setWeather] = useState<any>(null);
  
  // Recommendations lists
  const [hotelsList, setHotelsList] = useState<any[]>([]);
  const [restaurantsList, setRestaurantsList] = useState<any[]>([]);
  const [activitiesList, setActivitiesList] = useState<any[]>([]);

  // Dialog / Edit states
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActTime, setNewActTime] = useState('09:00 AM - 10:30 AM');
  const [newActTitle, setNewActTitle] = useState('');
  const [newActDesc, setNewActDesc] = useState('');
  const [newActCost, setNewActCost] = useState('0');
  const [newActCat, setNewActCat] = useState<'lodging' | 'dining' | 'transit' | 'activity'>('activity');
  const [newActLoc, setNewActLoc] = useState('');

  // Expense forms
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCat, setExpCat] = useState('food');
  
  // Collaborators form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('viewer');

  // AI Assistant chat states
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([
    { role: 'assistant', content: 'Hello! I am your AI Travel Assistant. Ask me to modify dates, rearrange days, or change hotels.' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Socket.IO sync states
  const socketRef = useRef<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const [cursors, setCursors] = useState<Record<string, { name: string; x: number; y: number }>>({});
  const [groupMessages, setGroupMessages] = useState<any[]>([]);
  const [groupInput, setGroupInput] = useState('');

  // Fetch initial details
  useEffect(() => {
    if (!id) return;
    
    const fetchAllDetails = async () => {
      setLoading(true);
      try {
        const res = await tripAPI.getById(id);
        if (res.success) {
          setTrip(res.trip);
          setItinerary(res.itinerary);
          setExpenses(res.expenses || []);
          setCollaborators(res.collaborators || []);
          
          // Fetch Weather
          const w = await externalAPI.getWeather(res.trip.destination);
          setWeather(w);
          
          // Fetch recommendation engines
          const h = await externalAPI.getHotels(res.trip.destination, res.trip.budget);
          const r = await externalAPI.getRestaurants(res.trip.destination);
          const a = await externalAPI.getActivities(res.trip.destination);
          setHotelsList(h.hotels || []);
          setRestaurantsList(r.restaurants || []);
          setActivitiesList(a.activities || []);

          // Fetch Chat Messages
          try {
            const chatRes = await collabAPI.getChat(id);
            if (chatRes.success) {
              setGroupMessages(chatRes.messages || []);
            }
          } catch (chatErr) {
            console.error('Error fetching chat history:', chatErr);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllDetails();
  }, [id]);

  // Socket.IO connection flow for live pointer & board edits sync
  useEffect(() => {
    if (!id || !user) return;

    // Connect to Node.js socket server
    const socket = io('http://127.0.0.1:5000');
    socketRef.current = socket;

    socket.emit('join-trip-board', {
      tripId: id,
      userName: user.name,
      userAvatar: user.avatar
    });

    socket.on('user-joined', (data) => {
      console.log('User joined session:', data);
      setOnlineUsers(prev => {
        if (prev.find(u => u.socketId === data.socketId)) return prev;
        return [...prev, data];
      });
    });

    socket.on('mouse-moved', (data) => {
      setCursors(prev => ({
        ...prev,
        [data.socketId]: { name: data.userName, x: data.x, y: data.y }
      }));
    });

    socket.on('itinerary-updated', (data) => {
      // Sync other user's schedule modifications
      setItinerary(data.itinerary);
    });

    socket.on('receive-message', (data) => {
      setGroupMessages(prev => [...prev, data]);
    });

    socket.on('user-left', (data) => {
      setCursors(prev => {
        const next = { ...prev };
        delete next[data.socketId];
        return next;
      });
      setOnlineUsers(prev => prev.filter(u => u.socketId !== data.socketId));
    });

    return () => {
      socket.disconnect();
    };
  }, [id, user]);

  // Track cursor pointer move events to broadcast coordinates
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!socketRef.current || !id || !user) return;
    
    // Normalize coordinates relative to viewport bounds
    const x = e.clientX;
    const y = e.clientY;
    
    socketRef.current.emit('mouse-move', {
      tripId: id,
      userName: user.name,
      x,
      y
    });
  };

  // Dispatch Socket.IO chat message
  const handleSendGroupMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupInput.trim() || !socketRef.current || !id) return;
    
    socketRef.current.emit('send-message', {
      tripId: id,
      sender: user?.name || 'Friend',
      content: groupInput
    });
    setGroupInput('');
  };

  // Itinerary CRUD - Move Day-Activity block orders
  const moveActivity = (dayNum: number, currentIdx: number, direction: 'up' | 'down') => {
    if (!itinerary) return;
    
    const dayIdx = itinerary.days.findIndex((d: any) => d.dayNumber === dayNum);
    if (dayIdx === -1) return;
    
    const day = itinerary.days[dayIdx];
    const newIdx = direction === 'up' ? currentIdx - 1 : currentIdx + 1;
    
    if (newIdx < 0 || newIdx >= day.activities.length) return;
    
    const updatedActivities = [...day.activities];
    const temp = updatedActivities[currentIdx];
    updatedActivities[currentIdx] = updatedActivities[newIdx];
    updatedActivities[newIdx] = temp;
    
    const updatedDays = [...itinerary.days];
    updatedDays[dayIdx] = { ...day, activities: updatedActivities };
    
    const updatedItinerary = { ...itinerary, days: updatedDays };
    setItinerary(updatedItinerary);
    
    // Broadcast changes to active room collaborators
    if (socketRef.current && id) {
      socketRef.current.emit('edit-itinerary', { tripId: id, itinerary: updatedItinerary });
    }
    
    // Persist to server
    tripAPI.update(id!, { itinerary: updatedItinerary }).catch(err => console.error(err));
  };

  // Add Custom Activity Day Form
  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActTitle.trim() || !itinerary) return;

    const dayIdx = itinerary.days.findIndex((d: any) => d.dayNumber === activeDay);
    if (dayIdx === -1) return;

    const newActivity = {
      timeBlock: newActTime,
      title: newActTitle,
      description: newActDesc,
      cost: Number(newActCost) || 0,
      category: newActCat,
      locationName: newActLoc || trip.destination,
      coordinates: { lat: 48.8566, lng: 2.3522 } // general coords
    };

    const updatedActivities = [...itinerary.days[dayIdx].activities, newActivity];
    const updatedDays = [...itinerary.days];
    updatedDays[dayIdx] = { ...itinerary.days[dayIdx], activities: updatedActivities };

    // Update estimates
    const totalCost = itinerary.estimatedTotalCost + (Number(newActCost) || 0);
    const budgetKey = newActCat === 'lodging' ? 'accommodation' : (newActCat === 'dining' ? 'food' : (newActCat === 'transit' ? 'transport' : 'activities'));
    const updatedBreakdown = {
      ...itinerary.budgetBreakdown,
      [budgetKey]: (itinerary.budgetBreakdown[budgetKey] || 0) + (Number(newActCost) || 0)
    };

    const updatedItinerary = { 
      ...itinerary, 
      days: updatedDays, 
      estimatedTotalCost: totalCost,
      budgetBreakdown: updatedBreakdown
    };
    
    setItinerary(updatedItinerary);
    setShowAddActivity(false);
    
    // Reset forms
    setNewActTitle('');
    setNewActDesc('');
    setNewActCost('0');
    setNewActLoc('');

    if (socketRef.current && id) {
      socketRef.current.emit('edit-itinerary', { tripId: id, itinerary: updatedItinerary });
    }

    tripAPI.update(id!, { itinerary: updatedItinerary }).catch(err => console.error(err));
  };

  // Delete activity Day block
  const handleDeleteActivity = (dayNum: number, activityIdx: number) => {
    if (!itinerary || !confirm('Remove this activity from your schedule?')) return;
    
    const dayIdx = itinerary.days.findIndex((d: any) => d.dayNumber === dayNum);
    if (dayIdx === -1) return;

    const targetCost = itinerary.days[dayIdx].activities[activityIdx].cost || 0;
    const cat = itinerary.days[dayIdx].activities[activityIdx].category;

    const updatedActivities = itinerary.days[dayIdx].activities.filter((_: any, idx: number) => idx !== activityIdx);
    const updatedDays = [...itinerary.days];
    updatedDays[dayIdx] = { ...itinerary.days[dayIdx], activities: updatedActivities };

    const totalCost = Math.max(0, itinerary.estimatedTotalCost - targetCost);
    const budgetKey = cat === 'lodging' ? 'accommodation' : (cat === 'dining' ? 'food' : (cat === 'transit' ? 'transport' : 'activities'));
    const updatedBreakdown = {
      ...itinerary.budgetBreakdown,
      [budgetKey]: Math.max(0, (itinerary.budgetBreakdown[budgetKey] || 0) - targetCost)
    };

    const updatedItinerary = { 
      ...itinerary, 
      days: updatedDays, 
      estimatedTotalCost: totalCost,
      budgetBreakdown: updatedBreakdown
    };

    setItinerary(updatedItinerary);

    if (socketRef.current && id) {
      socketRef.current.emit('edit-itinerary', { tripId: id, itinerary: updatedItinerary });
    }

    tripAPI.update(id!, { itinerary: updatedItinerary }).catch(err => console.error(err));
  };

  // Pin a recommended hotel or restaurant to the schedule
  const handlePinRecommendation = (item: any, type: 'hotel' | 'restaurant') => {
    if (!itinerary) return;

    const dayIdx = itinerary.days.findIndex((d: any) => d.dayNumber === activeDay);
    if (dayIdx === -1) return;

    const newActivity = {
      timeBlock: type === 'hotel' ? '03:00 PM - Check-in' : '01:00 PM - Lunch',
      title: item.name,
      description: type === 'hotel' 
        ? `Lodging booked at ${item.name}. Rating: ${item.rating} stars.`
        : `Dining reservations at ${item.name}. Cuisine: ${item.cuisine}.`,
      cost: item.pricePerNight || item.price || 50,
      category: type === 'hotel' ? 'lodging' as const : 'dining' as const,
      locationName: item.distance || item.name,
      coordinates: item.coordinates || { lat: 48.8566, lng: 2.3522 }
    };

    const updatedActivities = [...itinerary.days[dayIdx].activities, newActivity];
    const updatedDays = [...itinerary.days];
    updatedDays[dayIdx] = { ...itinerary.days[dayIdx], activities: updatedActivities };

    const totalCost = itinerary.estimatedTotalCost + newActivity.cost;
    const key = type === 'hotel' ? 'accommodation' : 'food';
    const updatedBreakdown = {
      ...itinerary.budgetBreakdown,
      [key]: (itinerary.budgetBreakdown[key] || 0) + newActivity.cost
    };

    const updatedItinerary = { 
      ...itinerary, 
      days: updatedDays, 
      estimatedTotalCost: totalCost,
      budgetBreakdown: updatedBreakdown
    };

    setItinerary(updatedItinerary);
    alert(`Pinned ${item.name} into Day ${activeDay}!`);

    if (socketRef.current && id) {
      socketRef.current.emit('edit-itinerary', { tripId: id, itinerary: updatedItinerary });
    }

    tripAPI.update(id!, { itinerary: updatedItinerary }).catch(err => console.error(err));
  };

  // Select transportation option & recalculate estimates/budget
  const handleSelectTransport = (option: any) => {
    if (!itinerary) return;

    const prevTransportCost = itinerary.budgetBreakdown?.transport || 0;
    const newTransportCost = option.cost;
    const diff = newTransportCost - prevTransportCost;

    const updatedBreakdown = {
      ...itinerary.budgetBreakdown,
      transport: newTransportCost
    };

    const updatedItinerary = {
      ...itinerary,
      estimatedTotalCost: itinerary.estimatedTotalCost + diff,
      budgetBreakdown: updatedBreakdown,
      selectedTransport: option
    };

    setItinerary(updatedItinerary);

    if (socketRef.current && id) {
      socketRef.current.emit('edit-itinerary', { tripId: id, itinerary: updatedItinerary });
    }

    tripAPI.update(id!, { itinerary: updatedItinerary })
      .then(() => {
        alert(`Successfully selected ${option.provider} (${option.type}) as your transportation mode.`);
      })
      .catch(err => console.error('Failed to update itinerary transport:', err));
  };

  // Add Expense Log
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount || isNaN(Number(expAmount))) return;

    try {
      const res = await expenseAPI.create({
        tripId: id,
        title: expTitle,
        amount: Number(expAmount),
        category: expCat
      });
      if (res.success) {
        setExpenses(prev => [res.expense, ...prev]);
        setExpTitle('');
        setExpAmount('');
      }
    } catch (err) {
      alert("Failed to save expense log");
    }
  };

  // Delete Expense Log
  const handleDeleteExpense = async (expId: string) => {
    try {
      await expenseAPI.delete(expId, id!);
      setExpenses(prev => prev.filter(e => e._id !== expId));
    } catch (err) {
      alert("Failed to delete expense");
    }
  };

  // Send Collaboration Invite
  const handleInviteCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    try {
      const res = await collabAPI.share({
        tripId: id,
        email: inviteEmail,
        role: inviteRole
      });
      if (res.success) {
        setCollaborators(prev => [...prev, res.collaborator]);
        setInviteEmail('');
        alert("Collaborator invitation dispatched!");
      }
    } catch (err) {
      alert("Email is already invited or system offline.");
    }
  };

  // Remove Collaborator
  const handleRemoveCollaborator = async (collabId: string) => {
    if (!confirm('Are you sure you want to remove this collaborator?')) return;
    try {
      const res = await collabAPI.remove(collabId, id!);
      if (res.success) {
        setCollaborators(prev => prev.filter(c => c._id !== collabId));
      }
    } catch (err) {
      alert("Failed to remove collaborator");
    }
  };

  // AI Chat assistant re-planning endpoint invocation
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !itinerary) return;

    const userMsg = { role: 'user', content: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');
    setAiLoading(true);

    try {
      // Fetch response from FastAPI AI service
      const res = await fetch('http://localhost:8000/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.content,
          itinerary: itinerary,
          history: chatHistory.slice(-5) // Send last 5 entries for memory
        })
      });

      const replyData = await res.json();
      setChatHistory(prev => [...prev, { role: 'assistant', content: replyData.reply }]);

      // If AI recommended structural changes in metadata
      if (replyData.action) {
        const action = replyData.action;
        if (action.action === 'move_activity' && action.details) {
          alert(`AI Suggestion detected: Relocated "${action.details.activityTitle}" activity to Day ${action.details.targetDay}.`);
          // Shift activity order in state automatically!
          const title = action.details.activityTitle;
          const target = action.details.targetDay;
          
          let foundAct: any = null;
          let sourceDay = 0;
          let sourceIdx = 0;
          
          itinerary.days.forEach((day: any) => {
            const idx = day.activities.findIndex((a: any) => a.title.toLowerCase().includes(title.toLowerCase()));
            if (idx !== -1) {
              foundAct = day.activities[idx];
              sourceDay = day.dayNumber;
              sourceIdx = idx;
            }
          });
          
          if (foundAct && sourceDay !== target) {
            const updatedDays = itinerary.days.map((day: any) => {
              if (day.dayNumber === sourceDay) {
                return { ...day, activities: day.activities.filter((_: any, idx: number) => idx !== sourceIdx) };
              }
              if (day.dayNumber === target) {
                return { ...day, activities: [...day.activities, foundAct] };
              }
              return day;
            });
            
            const nextItin = { ...itinerary, days: updatedDays };
            setItinerary(nextItin);
            tripAPI.update(id!, { itinerary: nextItin });
          }
        }
      }
    } catch (err) {
      console.warn("AI Chat Assistant API failed. Generating simulated reply.");
      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: `I've analyzed your itinerary. In offline mode, I've logged your request: "${userMsg.content}". I recommend checking out restaurants and activities in the side panels and pinning them to Day ${activeDay}.` 
      }]);
    } finally {
      setAiLoading(false);
    }
  };

  const triggerPdfDownload = () => {
    if (!id || !trip) return;
    pdfAPI.downloadPdf(id, trip.destination);
  };

  const triggerEmailPdf = async () => {
    if (!id || !trip) return;
    setEmailLoading(true);
    try {
      const res = await pdfAPI.sendEmailPdf(id);
      if (res.success) {
        alert(res.message || "PDF brochure successfully sent to your email!");
      } else {
        alert("Failed to send email.");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error occurred while sending the PDF via email.");
    } finally {
      setEmailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slatebg flex flex-col items-center justify-center">
        <Compass className="h-12 w-12 text-brand-500 animate-spin" />
        <p className="text-slate-400 text-sm mt-4">Loading your trip board...</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-slatebg flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-white text-xl font-bold mt-4">Trip Not Found</h2>
          <button onClick={() => navigate('/dashboard')} className="mt-4 text-brand-400 font-bold hover:underline">
            Go back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Budget charts data
  const chartData = [
    { name: 'Accommodation', value: itinerary?.budgetBreakdown?.accommodation || 0 },
    { name: 'Food & Dining', value: itinerary?.budgetBreakdown?.food || 0 },
    { name: 'Transport', value: itinerary?.budgetBreakdown?.transport || 0 },
    { name: 'Activities', value: itinerary?.budgetBreakdown?.activities || 0 }
  ].filter(d => d.value > 0);

  const COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444'];

  const expenseCategorySums = expenses.reduce((acc: Record<string, number>, curr: any) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const barChartData = Object.keys(expenseCategorySums).map(key => ({
    category: key.toUpperCase(),
    amount: expenseCategorySums[key]
  }));

  const activeDayActivities = itinerary?.days?.find((d: any) => d.dayNumber === activeDay)?.activities || [];

  return (
    <div className="min-h-screen bg-slatebg relative overflow-hidden" onMouseMove={handleMouseMove}>
      <Navbar />

      {/* Render collaborator cursor coordinates (Wow factor!) */}
      {Object.keys(cursors).map(socketId => {
        const c = cursors[socketId];
        return (
          <div 
            key={socketId}
            style={{ left: c.x, top: c.y, position: 'fixed', pointerEvents: 'none', zIndex: 9999 }}
            className="flex flex-col items-start transition-all duration-75"
          >
            <Compass className="h-4 w-4 text-accent-400 rotate-45 transform fill-current" />
            <span className="bg-slatebg-card border border-slatebg-border text-[9px] font-bold text-white px-1.5 py-0.5 rounded shadow-sm opacity-80 select-none">
              {c.name}
            </span>
          </div>
        );
      })}

      {/* Top Banner details */}
      <header className="bg-slatebg-card bg-opacity-40 border-b border-slatebg-border py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start space-x-2 text-xs text-brand-400 font-bold uppercase tracking-wider">
              <span>{trip.travelStyle} Trip</span>
              <span>•</span>
              <span>{trip.travelers} traveler(s)</span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1 leading-tight">{trip.destination} Planner Board</h1>
          </div>

          <div className="flex items-center space-x-3">
            {/* Live indicators */}
            <div className="flex items-center space-x-1.5 bg-slatebg border border-slatebg-border px-3 py-1.5 rounded-xl text-[10px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-accent-500 animate-ping" />
              <span>{onlineUsers.length + 1} Editor(s) online</span>
            </div>
            
            <button 
              onClick={triggerPdfDownload}
              className="bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-neon flex items-center space-x-1.5 transition"
            >
              <Download className="h-4 w-4" />
              <span>Export PDF brochure</span>
            </button>

            <button 
              onClick={triggerEmailPdf}
              disabled={emailLoading}
              className="bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-neon flex items-center space-x-1.5 transition"
            >
              <Mail className="h-4 w-4" />
              <span>{emailLoading ? 'Sending...' : 'Send to Email'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column Navigation Tabs */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="glass-panel p-2.5 flex flex-row overflow-x-auto lg:flex-col lg:space-y-1 space-x-2 lg:space-x-0 no-scrollbar">
            <button 
              onClick={() => setActiveTab('itinerary')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'itinerary' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <Map className="h-4.5 w-4.5" />
              <span>Itinerary Board</span>
            </button>

            <button 
              onClick={() => setActiveTab('transport')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'transport' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <PlaneTakeoff className="h-4.5 w-4.5" />
              <span>Transportation</span>
            </button>

            <button 
              onClick={() => setActiveTab('hotels')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'hotels' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <BedDouble className="h-4.5 w-4.5" />
              <span>Hotel Guide</span>
            </button>

            <button 
              onClick={() => setActiveTab('restaurants')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'restaurants' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <UtensilsCrossed className="h-4.5 w-4.5" />
              <span>Dining Ideas</span>
            </button>

            <button 
              onClick={() => setActiveTab('budget')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'budget' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <PieIcon className="h-4.5 w-4.5" />
              <span>Budget Planner</span>
            </button>

            <button 
              onClick={() => setActiveTab('collab')}
              className={`shrink-0 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 transition lg:w-full text-left ${
                activeTab === 'collab' ? 'bg-brand-500 text-white shadow-neon' : 'text-slate-400 hover:bg-slatebg hover:text-white'
              }`}
            >
              <Users2 className="h-4.5 w-4.5" />
              <span>Collaborators</span>
            </button>
          </div>

          {/* Quick Weather forecast */}
          {weather && (
            <div className="glass-panel p-4 text-xs space-y-2">
              <span className="text-slate-500 font-bold uppercase tracking-wider block">Forecast Summary</span>
              <div className="flex justify-between items-center bg-slatebg bg-opacity-30 p-2.5 rounded-xl border border-slatebg-border">
                <div>
                  <span className="text-lg font-black text-white">{weather.temperature}°C</span>
                  <span className="text-[10px] text-slate-400 block capitalize">{weather.description}</span>
                </div>
                <span className="text-xl">🌤</span>
              </div>
              <p className="text-[9px] text-slate-500">{weather.packingSuggestions}</p>
            </div>
          )}
        </aside>

        {/* Center Main Tab View */}
        <section className="lg:col-span-2 space-y-6">
          
          {/* TAB 1: ITINERARY Day schedule board */}
          {activeTab === 'itinerary' && itinerary && (
            <div className="space-y-6 fade-in">
              {/* Day Nav tabs */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-slatebg-border">
                {itinerary.days.map((d: any) => (
                  <button
                    key={d.dayNumber}
                    onClick={() => setActiveDay(d.dayNumber)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
                      activeDay === d.dayNumber 
                        ? 'bg-slatebg-border text-white border border-brand-500' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Day {d.dayNumber}
                  </button>
                ))}
              </div>

              {/* Day header info */}
              <div className="flex justify-between items-center bg-slatebg-card bg-opacity-40 p-4 rounded-xl border border-slatebg-border">
                <div>
                  <span className="text-[10px] text-brand-400 uppercase font-black block">Curated Theme</span>
                  <h3 className="text-white font-bold text-base mt-0.5">
                    {itinerary.days.find((d: any) => d.dayNumber === activeDay)?.theme || `Day ${activeDay}`}
                  </h3>
                </div>
                <button
                  onClick={() => setShowAddActivity(true)}
                  className="bg-brand-500 bg-opacity-10 hover:bg-brand-500 border border-brand-500 border-opacity-30 hover:text-white text-brand-400 font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center space-x-1"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add schedule block</span>
                </button>
              </div>

              {/* Add Activity block form dialog */}
              {showAddActivity && (
                <form onSubmit={handleAddActivity} className="glass-panel p-5 space-y-4 border border-brand-500 relative fade-in">
                  <div className="flex justify-between items-center border-b border-slatebg-border pb-2">
                    <span className="text-xs font-extrabold text-white uppercase tracking-wider">New Itinerary Block</span>
                    <button type="button" onClick={() => setShowAddActivity(false)} className="text-slate-500 text-xs">Cancel</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Time range</label>
                      <input type="text" value={newActTime} onChange={(e) => setNewActTime(e.target.value)} className="w-full glass-input text-xs" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Activity title</label>
                      <input type="text" value={newActTitle} onChange={(e) => setNewActTitle(e.target.value)} className="w-full glass-input text-xs" placeholder="e.g. Visit Eiffel Tower" required />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 uppercase font-semibold">Description</label>
                    <textarea value={newActDesc} onChange={(e) => setNewActDesc(e.target.value)} className="w-full glass-input text-xs h-16 resize-none" placeholder="Provide helpful walking routes, booking details or historical snippets..." />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Estimated Cost (₹)</label>
                      <input type="number" value={newActCost} onChange={(e) => setNewActCost(e.target.value)} className="w-full glass-input text-xs" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Category</label>
                      <select value={newActCat} onChange={(e) => setNewActCat(e.target.value as any)} className="w-full glass-input text-xs">
                        <option value="activity">Activity 🎟</option>
                        <option value="lodging">Hotel 🛏</option>
                        <option value="dining">Dining 🍴</option>
                        <option value="transit">Transit 🚆</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Location / Address</label>
                      <input type="text" value={newActLoc} onChange={(e) => setNewActLoc(e.target.value)} className="w-full glass-input text-xs" placeholder="e.g. Champs de Mars" />
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-2 rounded-xl text-xs shadow-neon transition">
                    Pin to Day {activeDay} schedule
                  </button>
                </form>
              )}

              {/* Time blocks lists */}
              <div className="space-y-4">
                {activeDayActivities.length === 0 ? (
                  <p className="text-slate-500 text-xs text-center py-6">No scheduled activities for Day {activeDay}. Pin some recommended items or add custom blocks!</p>
                ) : (
                  activeDayActivities.map((act: any, idx: number) => (
                    <div 
                      key={idx}
                      className="glass-panel p-5 flex items-start space-x-4 border-l-4 border-brand-500 relative group"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-brand-400 font-black tracking-widest">{act.timeBlock}</span>
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slatebg-border text-slate-300 font-bold">{act.category}</span>
                        </div>
                        <h4 className="text-white font-bold mt-1 text-sm">{act.title}</h4>
                        <p className="text-slate-400 text-xs mt-1 leading-relaxed">{act.description}</p>
                        
                        <div className="flex items-center space-x-4 mt-3 text-[10px] text-slate-500">
                          <span className="flex items-center space-x-1"><MapPin className="h-3 w-3" /> <span>{act.locationName}</span></span>
                          <span className="flex items-center space-x-1"><span className="text-[11px] font-bold text-brand-400">₹</span> <span>{act.cost > 0 ? `${act.cost}` : 'Free'}</span></span>
                        </div>
                      </div>

                      {/* Sorting / Swapping controls */}
                      <div className="flex flex-col items-center space-y-1">
                        <button 
                          onClick={() => moveActivity(activeDay, idx, 'up')}
                          disabled={idx === 0}
                          className="text-slate-600 hover:text-white disabled:opacity-30 transition p-1"
                          title="Move block up"
                        >
                          ▲
                        </button>
                        <button 
                          onClick={() => moveActivity(activeDay, idx, 'down')}
                          disabled={idx === activeDayActivities.length - 1}
                          className="text-slate-600 hover:text-white disabled:opacity-30 transition p-1"
                          title="Move block down"
                        >
                          ▼
                        </button>
                        <button 
                          onClick={() => handleDeleteActivity(activeDay, idx)}
                          className="text-slate-600 hover:text-red-400 transition p-1 mt-2"
                          title="Delete activity"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: TRANSPORTATION Options */}
          {activeTab === 'transport' && (
            <div className="space-y-6 fade-in">
              <h2 className="text-lg font-bold text-white">Suggested Transportation Plans</h2>
              <p className="text-slate-400 text-xs">AI-generated travel options from {trip.sourceCity} to {trip.destination}. Select an option to update the trip budget.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {itinerary?.transportationOptions && itinerary.transportationOptions.length > 0 ? (
                  itinerary.transportationOptions.map((opt: any, idx: number) => {
                    const isSelected = itinerary.selectedTransport && 
                      itinerary.selectedTransport.type === opt.type && 
                      itinerary.selectedTransport.provider === opt.provider && 
                      itinerary.selectedTransport.cost === opt.cost;
                    
                    const getTransportIcon = (type: string) => {
                      switch (type.toLowerCase()) {
                        case 'flight':
                          return <PlaneTakeoff className="h-5 w-5 text-brand-400" />;
                        case 'train':
                          return <Train className="h-5 w-5 text-brand-400" />;
                        case 'bus':
                          return <Bus className="h-5 w-5 text-brand-400" />;
                        case 'cab':
                        case 'self-drive':
                          return <Car className="h-5 w-5 text-brand-400" />;
                        default:
                          return <Compass className="h-5 w-5 text-brand-400" />;
                      }
                    };
                    
                    return (
                      <div 
                        key={idx} 
                        className={`glass-panel p-5 flex flex-col justify-between border-2 transition-all ${
                          isSelected 
                            ? 'border-brand-500 bg-brand-500 bg-opacity-10 shadow-neon' 
                            : 'border-slatebg-border hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                              {getTransportIcon(opt.type)}
                              <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slatebg-border text-brand-400 font-extrabold tracking-wider">
                                {opt.type}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-white">
                              ₹{opt.cost}
                            </span>
                          </div>
                          
                          <h4 className="text-white font-extrabold text-sm">{opt.provider}</h4>
                          <p className="text-slate-400 text-xs">{opt.details}</p>
                          
                          <div className="text-[10px] text-slate-500 font-semibold flex items-center space-x-1.5 mt-2">
                            <span>Duration: {opt.duration}</span>
                          </div>
                        </div>

                        <button 
                          onClick={() => handleSelectTransport(opt)}
                          className={`mt-4 w-full font-bold text-xs py-2 rounded-xl transition ${
                            isSelected 
                              ? 'bg-brand-500 text-white shadow-neon cursor-default' 
                              : 'bg-slatebg-border hover:bg-brand-500 text-slate-300 hover:text-white'
                          }`}
                          disabled={isSelected}
                        >
                          {isSelected ? '✓ Selected Plan' : 'Select Plan'}
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-2 glass-panel p-8 text-center text-slate-500 text-xs">
                    No transportation options generated for this itinerary.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: HOTELS Recommendation */}
          {activeTab === 'hotels' && (() => {
            const currentHotels = hotelsList.slice((hotelPage - 1) * 5, hotelPage * 5);
            return (
              <div className="space-y-6 fade-in">
                <h2 className="text-lg font-bold text-white">Recommended Hotels in {trip.destination}</h2>
                <p className="text-slate-400 text-xs">Curated lodging options within or near your budget. Pin to add directly to schedule.</p>
                
                <div className="space-y-4">
                  {currentHotels.map((hotel, idx) => (
                    <div key={idx} className="glass-panel p-5 flex flex-col sm:flex-row gap-5 items-start">
                      <img src={hotel.image} alt={hotel.name} className="w-full sm:w-28 h-28 object-cover rounded-xl shrink-0 bg-slate-800" />
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-white font-bold text-sm leading-tight">{hotel.name}</h4>
                            <span className="text-[10px] text-slate-500 block">{hotel.distance}</span>
                          </div>
                          <div className="flex flex-col items-end space-y-1.5">
                            <span className="bg-brand-500 bg-opacity-15 text-brand-400 font-black text-xs px-2 py-0.5 rounded-lg border border-brand-500 border-opacity-20">₹{hotel.pricePerNight}/night</span>
                            <a 
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' ' + trip.destination)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-brand-400 hover:underline flex items-center space-x-1"
                            >
                              <span>📍 Map Link</span>
                            </a>
                          </div>
                        </div>
                        
                        <div className="text-[10px] text-slate-400 flex items-center space-x-1.5 mt-2">
                          <span>Rating: <strong className="text-yellow-500">{hotel.rating} ⭐</strong></span>
                          <span>•</span>
                          <span>Facilities: {hotel.facilities?.join(', ')}</span>
                        </div>

                        <button 
                          onClick={() => handlePinRecommendation(hotel, 'hotel')}
                          className="mt-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
                        >
                          Pin to Day {activeDay} schedule
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination controls */}
                {hotelsList.length > 5 && (
                  <div className="flex justify-center items-center space-x-2 mt-6">
                    <button 
                      onClick={() => setHotelPage(prev => Math.max(1, prev - 1))}
                      disabled={hotelPage === 1}
                      className="px-3 py-1.5 text-xs font-bold bg-slatebg-border text-slate-300 hover:text-white rounded-lg disabled:opacity-30 transition"
                    >
                      Prev
                    </button>
                    {Array.from({ length: Math.ceil(hotelsList.length / 5) }).map((_, pageIdx) => (
                      <button
                        key={pageIdx}
                        onClick={() => setHotelPage(pageIdx + 1)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                          hotelPage === pageIdx + 1 
                            ? 'bg-brand-500 text-white' 
                            : 'bg-slatebg-border text-slate-400 hover:text-white'
                        }`}
                      >
                        {pageIdx + 1}
                      </button>
                    ))}
                    <button 
                      onClick={() => setHotelPage(prev => Math.min(Math.ceil(hotelsList.length / 5), prev + 1))}
                      disabled={hotelPage === Math.ceil(hotelsList.length / 5)}
                      className="px-3 py-1.5 text-xs font-bold bg-slatebg-border text-slate-300 hover:text-white rounded-lg disabled:opacity-30 transition"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 3: RESTAURANTS Recommendation */}
          {activeTab === 'restaurants' && (() => {
            const currentRestaurants = restaurantsList.slice((restaurantPage - 1) * 5, restaurantPage * 5);
            return (
              <div className="space-y-6 fade-in">
                <h2 className="text-lg font-bold text-white">Dining recommendations near {trip.destination}</h2>
                
                <div className="space-y-4">
                  {currentRestaurants.map((rest, idx) => (
                    <div key={idx} className="glass-panel p-5 flex flex-col sm:flex-row gap-5 items-start">
                      <img src={rest.image} alt={rest.name} className="w-full sm:w-28 h-28 object-cover rounded-xl shrink-0 bg-slate-800" />
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-white font-bold text-sm leading-tight">{rest.name}</h4>
                            <span className="text-[10px] text-slate-500 block">{rest.cuisine} • {rest.distance}</span>
                          </div>
                          <div className="flex flex-col items-end space-y-1.5">
                            <span className="bg-accent-500 bg-opacity-15 text-accent-400 font-bold text-xs px-2 py-0.5 rounded-lg border border-accent-500 border-opacity-20">{rest.priceRange}</span>
                            <a 
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.name + ' ' + trip.destination)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-brand-400 hover:underline flex items-center space-x-1"
                            >
                              <span>📍 Map Link</span>
                            </a>
                          </div>
                        </div>
                        
                        <span className="text-[10px] text-slate-400 block mt-2">Rating: {rest.rating} / 5.0 ⭐</span>

                        <button 
                          onClick={() => handlePinRecommendation(rest, 'restaurant')}
                          className="mt-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
                        >
                          Pin to Day {activeDay} schedule
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination controls */}
                {restaurantsList.length > 5 && (
                  <div className="flex justify-center items-center space-x-2 mt-6">
                    <button 
                      onClick={() => setRestaurantPage(prev => Math.max(1, prev - 1))}
                      disabled={restaurantPage === 1}
                      className="px-3 py-1.5 text-xs font-bold bg-slatebg-border text-slate-300 hover:text-white rounded-lg disabled:opacity-30 transition"
                    >
                      Prev
                    </button>
                    {Array.from({ length: Math.ceil(restaurantsList.length / 5) }).map((_, pageIdx) => (
                      <button
                        key={pageIdx}
                        onClick={() => setRestaurantPage(pageIdx + 1)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                          restaurantPage === pageIdx + 1 
                            ? 'bg-brand-500 text-white' 
                            : 'bg-slatebg-border text-slate-400 hover:text-white'
                        }`}
                      >
                        {pageIdx + 1}
                      </button>
                    ))}
                    <button 
                      onClick={() => setRestaurantPage(prev => Math.min(Math.ceil(restaurantsList.length / 5), prev + 1))}
                      disabled={restaurantPage === Math.ceil(restaurantsList.length / 5)}
                      className="px-3 py-1.5 text-xs font-bold bg-slatebg-border text-slate-300 hover:text-white rounded-lg disabled:opacity-30 transition"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 4: BUDGET & Expense tracker */}
          {activeTab === 'budget' && (
            <div className="space-y-6 fade-in">
              <h2 className="text-lg font-bold text-white">Interactive Budget & Expenses</h2>

              {/* Charts grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Allocation Pie Chart */}
                <div className="glass-panel p-4 flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase mb-2">Estimated Costs Allocation</span>
                  {chartData.length > 0 ? (
                    <div className="w-full h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie 
                            data={chartData} 
                            cx="50%" 
                            cy="50%" 
                            innerRadius={45} 
                            outerRadius={65} 
                            paddingAngle={5} 
                            dataKey="value"
                          >
                            {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 text-center py-12">No itinerary items registered yet.</p>
                  )}
                  <div className="flex flex-wrap justify-center gap-3 mt-2 text-[9px] font-bold text-slate-400">
                    {chartData.map((d, index) => (
                      <span key={d.name} className="flex items-center space-x-1">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                        <span>{d.name}: ₹{d.value}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expenditure Bar Chart */}
                <div className="glass-panel p-4 flex flex-col items-center">
                  <span className="text-[10px] text-slate-500 font-bold uppercase mb-2">Logged Expenditure Categories</span>
                  {barChartData.length > 0 ? (
                    <div className="w-full h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barChartData}>
                          <XAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 8 }} />
                          <YAxis tick={{ fill: '#64748b', fontSize: 8 }} />
                          <Tooltip />
                          <Bar dataKey="amount" fill="#10B981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 text-center py-12">No expenses logged in tracking table yet.</p>
                  )}
                </div>

              </div>

              {/* Expense logger form */}
              <form onSubmit={handleAddExpense} className="glass-panel p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Expense item</label>
                  <input type="text" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} className="w-full glass-input text-xs" placeholder="e.g. Flight tickets" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Amount (₹)</label>
                  <input type="number" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} className="w-full glass-input text-xs" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase font-semibold">Category</label>
                  <select value={expCat} onChange={(e) => setExpCat(e.target.value)} className="w-full glass-input text-xs">
                    <option value="food">Food & Dining 🍕</option>
                    <option value="hotels">Lodging 🏨</option>
                    <option value="tickets">Activities 🎟</option>
                    <option value="transit">Transportation ✈</option>
                    <option value="shopping">Shopping 🛍</option>
                  </select>
                </div>
                <button type="submit" className="bg-accent-500 hover:bg-accent-600 text-white font-bold py-2 rounded-xl text-xs shadow-neon-emerald transition">
                  Log Expense
                </button>
              </form>

              {/* Expense list table */}
              <div className="glass-panel overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="bg-slatebg-card bg-opacity-40 text-slate-400 uppercase text-[10px] border-b border-slatebg-border">
                      <tr>
                        <th className="px-5 py-3">Item</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Amount</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center py-6 text-slate-500">No logged expenses found.</td>
                        </tr>
                      ) : (
                        expenses.map((e, idx) => (
                          <tr key={idx} className="border-b border-slatebg-border border-opacity-50">
                            <td className="px-5 py-3 font-semibold text-white">{e.title}</td>
                            <td className="px-5 py-3 capitalize">{e.category}</td>
                            <td className="px-5 py-3 font-bold text-accent-400">₹{e.amount}</td>
                            <td className="px-5 py-3 text-right">
                              <button onClick={() => handleDeleteExpense(e._id)} className="text-red-400 hover:underline">Delete</button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: COLLABORATION Invite board */}
          {activeTab === 'collab' && (
            <div className="space-y-6 fade-in">
              <h2 className="text-lg font-bold text-white">Vacation Collaboration Workspace</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                {/* Invite friends Form */}
                <div className="sm:col-span-2 glass-panel p-5 space-y-4">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Invite travel mates</span>
                  <form onSubmit={handleInviteCollaborator} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Friend Email address</label>
                      <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="w-full glass-input text-xs" placeholder="friend@example.com" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 uppercase font-semibold">Permission level</label>
                      <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full glass-input text-xs">
                        <option value="viewer">Viewer (Read trip details)</option>
                        <option value="editor">Editor (Modify itineraries & budgets)</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-neon">
                      Dispatch Invite Link
                    </button>
                  </form>
                </div>

                {/* Collaborators list */}
                <div className="glass-panel p-5">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-3">Invite Log</span>
                  <div className="space-y-3">
                    {collaborators.length === 0 ? (
                      <p className="text-[10px] text-slate-500">No collaborators added yet.</p>
                    ) : (
                      collaborators.map((c, idx) => (
                        <div key={c._id || idx} className="text-xs border-b border-slatebg-border border-opacity-50 pb-2 flex items-center justify-between">
                          <div className="flex-1 min-w-0 pr-2">
                            <span className="text-white font-bold block overflow-ellipsis overflow-hidden">{c.email}</span>
                            <div className="flex justify-between text-[10px] text-slate-500 mt-1 capitalize">
                              <span>Role: {c.role}</span>
                              <span className="text-brand-400 font-bold">{c.status}</span>
                            </div>
                          </div>
                          {c._id && (
                            <button 
                              onClick={() => handleRemoveCollaborator(c._id)}
                              className="text-slate-500 hover:text-red-400 p-1 transition shrink-0"
                              title="Remove collaborator"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Real-time group chat room */}
              <div className="glass-panel p-5 space-y-4">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center space-x-1.5">
                  <MessageSquare className="h-4 w-4 text-brand-500" />
                  <span>Real-time Group Chat sync</span>
                </span>
                
                <div className="bg-slatebg bg-opacity-50 border border-slatebg-border rounded-xl p-4 h-48 overflow-y-auto space-y-3 text-xs">
                  {groupMessages.length === 0 ? (
                    <p className="text-slate-600 text-center py-16">No messages in collaborative thread. Start chatting!</p>
                  ) : (
                    groupMessages.map((msg, index) => (
                      <div key={index} className="space-y-0.5">
                        <span className="text-brand-400 font-bold block text-[10px]">{msg.sender} <span className="text-slate-600 font-medium text-[8px]">{new Date(msg.timestamp).toLocaleTimeString()}</span></span>
                        <p className="text-slate-300 pl-1">{msg.content}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendGroupMessage} className="flex items-center space-x-2">
                  <input 
                    type="text" 
                    value={groupInput} 
                    onChange={(e) => setGroupInput(e.target.value)} 
                    className="flex-1 glass-input text-xs" 
                    placeholder="Type message to sync with team..." 
                  />
                  <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-white p-2.5 rounded-xl transition shadow-neon">
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>

            </div>
          )}

        </section>

        {/* Right Column AI Chat Assistant panel */}
        <aside className="lg:col-span-1 space-y-6">
          
          <div className="glass-panel p-5 flex flex-col h-[520px] justify-between relative border border-brand-500 border-opacity-35 shadow-neon">
            <div>
              <div className="flex items-center justify-between border-b border-slatebg-border pb-3 mb-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-brand-500" />
                  <span>AI Planner Copilot</span>
                </h3>
                <span className="bg-brand-500 bg-opacity-15 text-brand-400 text-[9px] font-black uppercase px-2 py-0.5 rounded-md border border-brand-500 border-opacity-30">Active</span>
              </div>

              {/* Chat log */}
              <div className="space-y-4 h-[350px] overflow-y-auto pr-1 text-xs">
                {chatHistory.map((item, index) => (
                  <div 
                    key={index}
                    className={`p-3 rounded-xl max-w-[90%] leading-relaxed ${
                      item.role === 'user' 
                        ? 'bg-brand-500 bg-opacity-10 border border-brand-500 border-opacity-20 text-white ml-auto text-right' 
                        : 'bg-slatebg bg-opacity-50 border border-slatebg-border text-slate-300'
                    }`}
                  >
                    {item.content}
                  </div>
                ))}
                {aiLoading && (
                  <div className="bg-slatebg bg-opacity-50 border border-slatebg-border p-3 rounded-xl max-w-[90%] flex items-center space-x-2 text-slate-400">
                    <Compass className="h-3.5 w-3.5 text-brand-500 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Input form */}
            <form onSubmit={handleSendChatMessage} className="flex items-center space-x-2 mt-3 pt-3 border-t border-slatebg-border">
              <input 
                type="text" 
                value={chatMessage} 
                onChange={(e) => setChatMessage(e.target.value)} 
                className="flex-1 glass-input text-[11px]" 
                placeholder="Ask AI to restructure days..." 
                disabled={aiLoading}
              />
              <button 
                type="submit" 
                className="bg-brand-500 hover:bg-brand-600 text-white p-2 rounded-xl transition shadow-neon disabled:opacity-50"
                disabled={aiLoading}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </aside>

      </main>
    </div>
  );
}
