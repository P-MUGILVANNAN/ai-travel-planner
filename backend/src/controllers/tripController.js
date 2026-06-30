import axios from 'axios';
import Trip from '../models/Trip.js';
import Itinerary from '../models/Itinerary.js';
import Expense from '../models/Expense.js';
import Collaborator from '../models/Collaborator.js';
import Chat from '../models/Chat.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// @desc    Create a new trip and generate AI itinerary
// @route   POST /api/trips
// @access  Private
export const createTrip = async (req, res) => {
  const {
    sourceCity,
    destination,
    startDate,
    endDate,
    travelers,
    budget,
    travelStyle,
    interests,
    foodPreference,
    pace
  } = req.body;
  
  if (!sourceCity || !destination || !startDate || !endDate || !travelStyle) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields' });
  }
  
  try {
    // 1. Create and save Trip record
    let newTrip;
    if (getDBState()) {
      newTrip = await Trip.create({
        user: req.user.id,
        sourceCity,
        destination,
        startDate,
        endDate,
        travelers: travelers || 1,
        budget: budget || 0,
        travelStyle,
        interests: interests || [],
        foodPreference: foodPreference || '',
        pace: pace || 'moderate'
      });
    } else {
      newTrip = await mockDb.trips.create({
        user: req.user.id,
        sourceCity,
        destination,
        startDate,
        endDate,
        travelers: travelers || 1,
        budget: budget || 0,
        travelStyle,
        interests: interests || [],
        foodPreference: foodPreference || '',
        pace: pace || 'moderate'
      });
    }
    
    // Calculate duration in days
    const startDt = new Date(startDate);
    const endDt = new Date(endDate);
    const durationDays = Math.max(1, Math.round((endDt - startDt) / (1000 * 60 * 60 * 24)) + 1);
    
    // 2. Fetch Itinerary from AI Service
    let itineraryData;
    try {
      const resolvedAIUrl = AI_SERVICE_URL.replace('localhost', '127.0.0.1');
      console.log(`Connecting to AI service at: ${resolvedAIUrl}/api/ai/generate`);
      const aiResponse = await axios.post(`${resolvedAIUrl}/api/ai/generate`, {
        sourceCity,
        destination,
        startDate,
        endDate,
        travelers: travelers || 1,
        budget: budget || 0,
        travelStyle,
        interests: interests || [],
        foodPreference: foodPreference || '',
        pace: pace || 'moderate'
      }, { timeout: 45000 }); // 45 seconds timeout
      
      itineraryData = aiResponse.data;
    } catch (aiError) {
      console.error('AI Service failed or timed out:', aiError.message);
      // Clean up the created trip record if the itinerary generation failed
      if (getDBState()) {
        await Trip.findByIdAndDelete(newTrip._id);
      } else {
        await mockDb.trips.findByIdAndDelete(newTrip._id);
      }
      return res.status(500).json({ 
        success: false, 
        message: `AI Itinerary Generation failed: ${aiError.response?.data?.detail || aiError.message}` 
      });
    }
    
    // 3. Save Itinerary record
    let newItinerary;
    if (getDBState()) {
      newItinerary = await Itinerary.create({
        tripId: newTrip._id,
        ...itineraryData
      });
    } else {
      newItinerary = await mockDb.itineraries.create({
        tripId: newTrip._id,
        ...itineraryData
      });
    }
    
    // Create first chat greeting if mock db or real
    if (!getDBState()) {
      await mockDb.chats.create({
        tripId: newTrip._id,
        sender: 'AI Assistant',
        content: `Hi! I have designed your ${travelStyle} trip to ${destination}. Let me know if you would like me to modify any schedules!`
      });
    } else {
      await Chat.create({
        tripId: newTrip._id,
        sender: 'AI Assistant',
        content: `Hi! I have designed your ${travelStyle} trip to ${destination}. Let me know if you would like me to modify any schedules!`
      });
    }
    
    return res.status(201).json({
      success: true,
      trip: newTrip,
      itinerary: newItinerary
    });
  } catch (error) {
    console.error('Create Trip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during trip creation' });
  }
};

// @desc    Get all user trips
// @route   GET /api/trips
// @access  Private
export const getTrips = async (req, res) => {
  try {
    let trips;
    if (getDBState()) {
      const userCollabs = await Collaborator.find({ email: req.user.email, status: 'accepted' });
      const sharedTripIds = userCollabs.map(c => c.tripId);
      trips = await Trip.find({
        $or: [
          { user: req.user.id },
          { _id: { $in: sharedTripIds } }
        ]
      }).sort({ createdAt: -1 });
    } else {
      const allCollabs = await mockDb.collaborators.find().exec();
      const userCollabs = allCollabs.filter(c => c.email === req.user.email && c.status === 'accepted');
      const sharedTripIds = userCollabs.map(c => String(c.tripId));
      
      const allTrips = await mockDb.trips.find().exec();
      trips = allTrips.filter(t => String(t.user) === String(req.user.id) || sharedTripIds.includes(String(t._id)));
    }
    
    return res.status(200).json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error('Get Trips Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching trips' });
  }
};

// @desc    Get single trip details (with itinerary, expenses, collaborators)
// @route   GET /api/trips/:id
// @access  Private
export const getTripById = async (req, res) => {
  const tripId = req.params.id;
  
  try {
    let trip;
    let itinerary;
    let expenses = [];
    let collaborators = [];
    let chatHistory = [];
    
    if (getDBState()) {
      trip = await Trip.findById(tripId);
      if (trip) {
        itinerary = await Itinerary.findOne({ tripId });
        expenses = await Expense.find({ tripId });
        collaborators = await Collaborator.find({ tripId });
        chatHistory = await Chat.find({ tripId }).sort({ timestamp: 1 });
      }
    } else {
      trip = await mockDb.trips.findById(tripId);
      if (trip) {
        itinerary = await mockDb.itineraries.findOne({ tripId });
        expenses = await mockDb.expenses.find({ tripId }).exec();
        collaborators = await mockDb.collaborators.find({ tripId }).exec();
        chatHistory = await mockDb.chats.find({ tripId }).exec();
      }
    }
    
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    
    return res.status(200).json({
      success: true,
      trip,
      itinerary,
      expenses,
      collaborators,
      chatHistory
    });
  } catch (error) {
    console.error('Get Trip By ID Error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching trip details' });
  }
};

// @desc    Update trip details (or edit day-by-day itinerary schedule)
// @route   PUT /api/trips/:id
// @access  Private
export const updateTrip = async (req, res) => {
  const tripId = req.params.id;
  const { trip, itinerary } = req.body; // Expecting either/both update payloads
  
  try {
    let updatedTrip = null;
    let updatedItinerary = null;
    
    if (trip) {
      if (getDBState()) {
        updatedTrip = await Trip.findByIdAndUpdate(tripId, trip, { new: true });
      } else {
        updatedTrip = await mockDb.trips.findByIdAndUpdate(tripId, trip);
      }
    }
    
    if (itinerary) {
      if (getDBState()) {
        updatedItinerary = await Itinerary.findOneAndUpdate({ tripId }, itinerary, { new: true });
      } else {
        updatedItinerary = await mockDb.itineraries.findOneAndUpdate({ tripId }, itinerary);
      }
    }
    
    return res.status(200).json({
      success: true,
      message: 'Trip updated successfully',
      trip: updatedTrip,
      itinerary: updatedItinerary
    });
  } catch (error) {
    console.error('Update Trip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating trip' });
  }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
// @access  Private
export const deleteTrip = async (req, res) => {
  const tripId = req.params.id;
  
  try {
    let trip;
    if (getDBState()) {
      trip = await Trip.findByIdAndDelete(tripId);
      if (trip) {
        await Itinerary.findOneAndDelete({ tripId });
        await Expense.deleteMany({ tripId });
        await Collaborator.deleteMany({ tripId });
        await Chat.deleteMany({ tripId });
      }
    } else {
      trip = await mockDb.trips.findByIdAndDelete(tripId);
    }
    
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Trip and all planning assets deleted successfully'
    });
  } catch (error) {
    console.error('Delete Trip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting trip' });
  }
};
