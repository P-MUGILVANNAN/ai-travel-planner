import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Import Mongoose Models (needed for direct command-line seeding)
import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Itinerary from '../models/Itinerary.js';
import Expense from '../models/Expense.js';
import Collaborator from '../models/Collaborator.js';
import Chat from '../models/Chat.js';
import Notification from '../models/Notification.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-travel-planner';

const storage = {
  users: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439011'),
      name: 'John Doe',
      email: 'john@example.com',
      password: bcrypt.hashSync('password123', 10),
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      role: 'user',
      createdAt: new Date()
    },
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439012'),
      name: 'Admin User',
      email: 'admin@travelplanner.com',
      password: bcrypt.hashSync('admin123', 10),
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
      role: 'admin',
      createdAt: new Date()
    }
  ],
  trips: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      user: new mongoose.Types.ObjectId('607f1f77bcf86cd799439011'),
      sourceCity: 'Chennai',
      destination: 'Pondicherry',
      startDate: new Date(Date.now() + 86400000 * 5).toISOString(),
      endDate: new Date(Date.now() + 86400000 * 10).toISOString(),
      travelers: 2,
      budget: 35000,
      travelStyle: 'couple',
      interests: ['sightseeing', 'culture', 'food'],
      foodPreference: 'anything',
      pace: 'moderate',
      createdAt: new Date()
    }
  ],
  itineraries: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439014'),
      tripId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      destination: 'Pondicherry',
      duration: 6,
      travelStyle: 'couple',
      estimatedTotalCost: 28500,
      currency: 'INR',
      packingList: ['ID Card', 'Sunscreen', 'Umbrella', 'Cotton clothes', 'Indian Rupees'],
      budgetBreakdown: {
        accommodation: 12000,
        food: 6000,
        transport: 4000,
        activities: 6500
      },
      days: [
        {
          dayNumber: 1,
          theme: 'Arrival & French Quarter Walk',
          activities: [
            {
              timeBlock: '10:00 AM - 11:30 AM',
              title: 'Hotel Check-in',
              description: 'Check in at Villa Shanti Hotel, unpack, and refresh.',
              cost: 2000,
              category: 'lodging',
              locationName: 'Villa Shanti Heritage Hotel',
              coordinates: { lat: 11.9416, lng: 79.8083 }
            },
            {
              timeBlock: '01:00 PM - 02:30 PM',
              title: 'Lunch at Surguru Veg',
              description: 'Historic local restaurant serving soft idlis and traditional South Indian thali.',
              cost: 450,
              category: 'dining',
              locationName: 'Surguru Veg Restaurant',
              coordinates: { lat: 11.9425, lng: 79.8091 }
            },
            {
              timeBlock: '08:00 PM - 10:00 PM',
              title: 'Promenade Beach Walk',
              description: 'Enjoy panoramic night views along the illuminated rocky beach beachline.',
              cost: 0,
              category: 'activity',
              locationName: 'Promenade Beach road',
              coordinates: { lat: 11.9431, lng: 79.8105 }
            }
          ]
        }
      ],
      createdAt: new Date()
    }
  ],
  expenses: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439015'),
      tripId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      title: 'Auroville Entry Tour',
      amount: 500,
      category: 'activities',
      date: new Date().toISOString(),
      paidBy: new mongoose.Types.ObjectId('607f1f77bcf86cd799439011')
    },
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439016'),
      tripId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      title: 'Villa Shanti deposit',
      amount: 4000,
      category: 'hotels',
      date: new Date().toISOString(),
      paidBy: new mongoose.Types.ObjectId('607f1f77bcf86cd799439011')
    }
  ],
  collaborators: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439017'),
      tripId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      email: 'friend@example.com',
      role: 'viewer',
      status: 'pending'
    }
  ],
  chats: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439018'),
      tripId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439013'),
      sender: 'ai',
      content: 'Welcome to your travel plan for Pondicherry! Let me know if you would like to customize anything.',
      timestamp: new Date()
    }
  ],
  notifications: [
    {
      _id: new mongoose.Types.ObjectId('607f1f77bcf86cd799439019'),
      userId: new mongoose.Types.ObjectId('607f1f77bcf86cd799439011'),
      title: 'New Trip Created',
      message: 'Your itinerary for Pondicherry has been generated successfully!',
      read: false,
      createdAt: new Date()
    }
  ]
};

export const mockDb = {
  users: {
    find: () => ({
      exec: async () => storage.users
    }),
    findOne: (query) => {
      const key = Object.keys(query)[0];
      const val = query[key];
      const user = storage.users.find(u => u[key] === val || String(u[key]) === String(val));
      return user || null;
    },
    findById: async (id) => storage.users.find(u => String(u._id) === String(id)) || null,
    create: async (data) => {
      const newUser = {
        _id: new mongoose.Types.ObjectId(),
        avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
        role: data.role || 'user',
        createdAt: new Date(),
        ...data
      };
      storage.users.push(newUser);
      return newUser;
    },
    findByIdAndUpdate: async (id, update) => {
      const idx = storage.users.findIndex(u => String(u._id) === String(id));
      if (idx === -1) return null;
      storage.users[idx] = { ...storage.users[idx], ...update };
      return storage.users[idx];
    },
    findByIdAndDelete: async (id) => {
      const idx = storage.users.findIndex(u => String(u._id) === String(id));
      if (idx === -1) return null;
      const deleted = storage.users[idx];
      storage.users.splice(idx, 1);
      return deleted;
    }
  },
  trips: {
    find: (query = {}) => ({
      exec: async () => {
        if (query.user) {
          return storage.trips.filter(t => String(t.user) === String(query.user));
        }
        return storage.trips;
      }
    }),
    findById: async (id) => storage.trips.find(t => String(t._id) === String(id)) || null,
    create: async (data) => {
      const newTrip = {
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        ...data
      };
      storage.trips.push(newTrip);
      return newTrip;
    },
    findByIdAndUpdate: async (id, update) => {
      const idx = storage.trips.findIndex(t => String(t._id) === String(id));
      if (idx === -1) return null;
      storage.trips[idx] = { ...storage.trips[idx], ...update };
      return storage.trips[idx];
    },
    findByIdAndDelete: async (id) => {
      const idx = storage.trips.findIndex(t => String(t._id) === String(id));
      if (idx === -1) return null;
      const deleted = storage.trips[idx];
      storage.trips.splice(idx, 1);
      // Clean up itineraries and expenses
      storage.itineraries = storage.itineraries.filter(i => String(i.tripId) !== String(id));
      storage.expenses = storage.expenses.filter(e => String(e.tripId) !== String(id));
      return deleted;
    }
  },
  itineraries: {
    findOne: (query) => {
      const key = Object.keys(query)[0];
      const val = query[key];
      const item = storage.itineraries.find(i => String(i[key]) === String(val));
      return item || null;
    },
    create: async (data) => {
      const newItem = {
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        ...data
      };
      storage.itineraries.push(newItem);
      return newItem;
    },
    findOneAndUpdate: async (query, update) => {
      const key = Object.keys(query)[0];
      const val = query[key];
      const idx = storage.itineraries.findIndex(i => String(i[key]) === String(val));
      if (idx === -1) {
        // Create if it doesn't exist
        const newItem = {
          _id: new mongoose.Types.ObjectId(),
          createdAt: new Date(),
          ...query,
          ...update
        };
        storage.itineraries.push(newItem);
        return newItem;
      }
      storage.itineraries[idx] = { ...storage.itineraries[idx], ...update };
      return storage.itineraries[idx];
    }
  },
  expenses: {
    find: (query = {}) => ({
      exec: async () => {
        if (query.tripId) {
          return storage.expenses.filter(e => String(e.tripId) === String(query.tripId));
        }
        return storage.expenses;
      }
    }),
    create: async (data) => {
      const newItem = {
        _id: new mongoose.Types.ObjectId(),
        createdAt: new Date(),
        ...data
      };
      storage.expenses.push(newItem);
      return newItem;
    },
    findByIdAndDelete: async (id) => {
      const idx = storage.expenses.findIndex(e => String(e._id) === String(id));
      if (idx === -1) return null;
      const deleted = storage.expenses[idx];
      storage.expenses.splice(idx, 1);
      return deleted;
    }
  },
  collaborators: {
    find: (query = {}) => ({
      exec: async () => {
        if (query.tripId) {
          return storage.collaborators.filter(c => String(c.tripId) === String(query.tripId));
        }
        return storage.collaborators;
      }
    }),
    create: async (data) => {
      const newItem = {
        _id: new mongoose.Types.ObjectId(),
        status: data.status || 'pending',
        ...data
      };
      storage.collaborators.push(newItem);
      return newItem;
    },
    findByIdAndDelete: async (id) => {
      const idx = storage.collaborators.findIndex(c => String(c._id) === String(id));
      if (idx === -1) return null;
      const deleted = storage.collaborators[idx];
      storage.collaborators.splice(idx, 1);
      return deleted;
    }
  },
  chats: {
    find: (query = {}) => ({
      exec: async () => {
        if (query.tripId) {
          return storage.chats.filter(c => String(c.tripId) === String(query.tripId));
        }
        return storage.chats;
      }
    }),
    create: async (data) => {
      const newItem = {
        _id: new mongoose.Types.ObjectId(),
        timestamp: new Date(),
        ...data
      };
      storage.chats.push(newItem);
      return newItem;
    }
  },
  notifications: {
    find: (query = {}) => ({
      exec: async () => {
        if (query.userId) {
          return storage.notifications.filter(n => String(n.userId) === String(query.userId));
        }
        return storage.notifications;
      }
    }),
    create: async (data) => {
      const newItem = {
        _id: new mongoose.Types.ObjectId(),
        read: false,
        createdAt: new Date(),
        ...data
      };
      storage.notifications.push(newItem);
      return newItem;
    },
    findByIdAndUpdate: async (id, update) => {
      const idx = storage.notifications.findIndex(n => String(n._id) === String(id));
      if (idx === -1) return null;
      storage.notifications[idx] = { ...storage.notifications[idx], ...update };
      return storage.notifications[idx];
    }
  }
};

// --- Command Line Seeder Logic ---
async function seed() {
  console.log('\n>>> Starting Database Seeder from mockDb.js...');
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully.');

    // Clear existing data
    await User.deleteMany({});
    await Trip.deleteMany({});
    await Itinerary.deleteMany({});
    await Expense.deleteMany({});
    await Collaborator.deleteMany({});
    await Chat.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing MongoDB collections.');

    // Insert seeder records
    await User.insertMany(storage.users);
    await Trip.insertMany(storage.trips);
    await Itinerary.insertMany(storage.itineraries);
    await Expense.insertMany(storage.expenses);
    await Collaborator.insertMany(storage.collaborators);
    await Chat.insertMany(storage.chats);
    await Notification.insertMany(storage.notifications);

    console.log('>>> Database seeded successfully!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
}

// Execute seeder if run directly via Node command line
const currentFilePath = import.meta.url ? new URL(import.meta.url).pathname : '';
if (process.argv[1] && (process.argv[1].endsWith('mockDb.js') || process.argv[1].includes('mockDb'))) {
  seed();
}
