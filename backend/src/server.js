import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import collabRoutes from './routes/collabRoutes.js';
import externalRoutes from './routes/externalRoutes.js';
import pdfRoutes from './routes/pdfRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import Chat from './models/Chat.js';
import { getDBState } from './config/db.js';
import { mockDb } from './services/mockDb.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // In production, replace with specific frontend URI
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/collaboration', collabRoutes);
app.use('/api/external', externalRoutes);
app.use('/api/export', pdfRoutes);
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Socket.IO Collaborative Event Flow
io.on('connection', (socket) => {
  console.log(`Socket Connected: ${socket.id}`);
  
  // User joins a shared trip session
  socket.on('join-trip-board', ({ tripId, userName, userAvatar }) => {
    socket.join(tripId);
    console.log(`User ${userName} (${socket.id}) joined room: ${tripId}`);
    
    // Broadcast arrival to other room participants
    socket.to(tripId).emit('user-joined', {
      socketId: socket.id,
      userName,
      userAvatar
    });
  });
  
  // Real-time cursor coordinates broadcast
  socket.on('mouse-move', ({ tripId, userName, x, y }) => {
    socket.to(tripId).emit('mouse-moved', {
      socketId: socket.id,
      userName,
      x,
      y
    });
  });
  
  // Real-time activity edits/schedule changes
  socket.on('edit-itinerary', ({ tripId, itinerary }) => {
    socket.to(tripId).emit('itinerary-updated', {
      itinerary,
      updater: socket.id
    });
  });
  
  // Live group chat messages
  socket.on('send-message', async ({ tripId, sender, content }) => {
    const timestamp = new Date();
    try {
      if (getDBState()) {
        await Chat.create({ tripId, sender, content, timestamp });
      } else {
        await mockDb.chats.create({ tripId, sender, content, timestamp });
      }
    } catch (err) {
      console.error('Error saving socket chat message:', err);
    }
    
    io.to(tripId).emit('receive-message', {
      sender,
      content,
      timestamp
    });
  });
  
  socket.on('disconnect', () => {
    console.log(`Socket Disconnected: ${socket.id}`);
    io.emit('user-left', { socketId: socket.id });
  });
});

server.listen(PORT, () => {
  console.log(`\n=================================================`);
  console.log(`>>> Express REST & Socket.IO server running on port ${PORT}`);
  console.log(`=================================================\n`);
});

// Triggered nodemon reload to refresh environment variables
