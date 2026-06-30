import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Itinerary from '../models/Itinerary.js';
import Expense from '../models/Expense.js';
import Collaborator from '../models/Collaborator.js';
import Chat from '../models/Chat.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

// @desc    Retrieve all system user accounts (Admin Only)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    let users;
    if (getDBState()) {
      users = await User.find().select('-password');
    } else {
      users = await mockDb.users.find().exec();
    }

    const cleanUsers = users.map(u => {
      // Handle MongoDB Mongoose object vs plain JS objects in mockDb
      const userObj = typeof u.toObject === 'function' ? u.toObject() : { ...u };
      delete userObj.password;
      return userObj;
    });

    return res.status(200).json({
      success: true,
      users: cleanUsers
    });
  } catch (error) {
    console.error('Admin getAllUsers Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving user accounts' });
  }
};

// @desc    Delete system user account (Admin Only)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  // Prevent admin self-deletion
  const currentUserId = req.user._id || req.user.id;
  if (String(id) === String(currentUserId)) {
    return res.status(400).json({ success: false, message: 'You cannot remove your own administrative account' });
  }

  try {
    let deletedUser;
    if (getDBState()) {
      deletedUser = await User.findByIdAndDelete(id);
    } else {
      deletedUser = await mockDb.users.findByIdAndDelete(id);
    }

    if (!deletedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'User account removed successfully'
    });
  } catch (error) {
    console.error('Admin deleteUser Error:', error);
    return res.status(500).json({ success: false, message: 'Server error removing user' });
  }
};

// @desc    Retrieve aggregated system metrics (Admin Only)
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = async (req, res) => {
  try {
    let usersCount = 0;
    let trips = [];

    if (getDBState()) {
      usersCount = await User.countDocuments();
      trips = await Trip.find();
    } else {
      const users = await mockDb.users.find().exec();
      usersCount = users.length;
      trips = await mockDb.trips.find().exec();
    }

    // Calculate sum of budgets
    const totalBudget = trips.reduce((sum, t) => sum + (t.budget || 0), 0);

    // Identify most frequent destination
    const destinations = {};
    trips.forEach(t => {
      if (t.destination) {
        destinations[t.destination] = (destinations[t.destination] || 0) + 1;
      }
    });

    let popularDestination = 'N/A';
    let maxCount = 0;
    Object.entries(destinations).forEach(([dest, count]) => {
      if (count > maxCount) {
        maxCount = count;
        popularDestination = dest;
      }
    });

    // Simulated trip growth datasets up to current database numbers
    const growthData = [
      { month: 'Jan', trips: Math.max(1, Math.round(trips.length * 0.1)) },
      { month: 'Feb', trips: Math.max(2, Math.round(trips.length * 0.25)) },
      { month: 'Mar', trips: Math.max(4, Math.round(trips.length * 0.4)) },
      { month: 'Apr', trips: Math.max(6, Math.round(trips.length * 0.6)) },
      { month: 'May', trips: Math.max(8, Math.round(trips.length * 0.8)) },
      { month: 'Jun', trips: trips.length }
    ];

    return res.status(200).json({
      success: true,
      analytics: {
        totalUsers: usersCount,
        totalTrips: trips.length,
        totalBudget,
        popularDestination,
        growthData
      }
    });
  } catch (error) {
    console.error('Admin getAnalytics Error:', error);
    return res.status(500).json({ success: false, message: 'Server error compiling analytics metrics' });
  }
};

// @desc    Retrieve all system trips (Admin Only)
// @route   GET /api/admin/trips
// @access  Private/Admin
export const getAllTrips = async (req, res) => {
  try {
    let trips;
    if (getDBState()) {
      trips = await Trip.find().populate('user', 'name email').sort({ createdAt: -1 });
    } else {
      const rawTrips = await mockDb.trips.find().exec();
      trips = [];
      for (const t of rawTrips) {
        const u = await mockDb.users.findById(t.user);
        trips.push({
          ...t,
          user: u ? { _id: u._id, name: u.name, email: u.email } : null
        });
      }
    }

    return res.status(200).json({
      success: true,
      count: trips.length,
      trips
    });
  } catch (error) {
    console.error('Admin getAllTrips Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving system trips' });
  }
};

// @desc    Modify any system trip (Admin Only)
// @route   PUT /api/admin/trips/:id
// @access  Private/Admin
export const updateTripByAdmin = async (req, res) => {
  const { id } = req.params;
  const { trip } = req.body;

  try {
    let updatedTrip;
    if (getDBState()) {
      updatedTrip = await Trip.findByIdAndUpdate(id, trip, { new: true }).populate('user', 'name email');
    } else {
      updatedTrip = await mockDb.trips.findByIdAndUpdate(id, trip);
      if (updatedTrip) {
        const u = await mockDb.users.findById(updatedTrip.user);
        updatedTrip = {
          ...updatedTrip,
          user: u ? { _id: u._id, name: u.name, email: u.email } : null
        };
      }
    }

    if (!updatedTrip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Trip details modified successfully',
      trip: updatedTrip
    });
  } catch (error) {
    console.error('Admin updateTrip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error modifying trip details' });
  }
};

// @desc    Delete any user trip (Admin Only)
// @route   DELETE /api/admin/trips/:id
// @access  Private/Admin
export const deleteTripByAdmin = async (req, res) => {
  const { id } = req.params;

  try {
    let deletedTrip;
    if (getDBState()) {
      deletedTrip = await Trip.findByIdAndDelete(id);
      if (deletedTrip) {
        await Itinerary.findOneAndDelete({ tripId: id });
        await Expense.deleteMany({ tripId: id });
        await Collaborator.deleteMany({ tripId: id });
        await Chat.deleteMany({ tripId: id });
      }
    } else {
      deletedTrip = await mockDb.trips.findByIdAndDelete(id);
    }

    if (!deletedTrip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Trip and all its related plans removed successfully'
    });
  } catch (error) {
    console.error('Admin deleteTrip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error removing trip' });
  }
};
