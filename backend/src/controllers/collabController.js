import Collaborator from '../models/Collaborator.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Chat from '../models/Chat.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

// @desc    Invite friend to collaborate on trip
// @route   POST /api/share
// @access  Private
export const shareTrip = async (req, res) => {
  const { tripId, email, role = 'viewer' } = req.body;
  
  if (!tripId || !email) {
    return res.status(400).json({ success: false, message: 'Please provide trip ID and email address' });
  }
  
  try {
    // Check if collaborator already exists
    let existingCollab;
    if (getDBState()) {
      existingCollab = await Collaborator.findOne({ tripId, email });
    } else {
      existingCollab = storage.collaborators?.find(c => c.tripId === tripId && c.email === email);
    }
    
    if (existingCollab) {
      return res.status(400).json({ success: false, message: 'This email is already invited or collaborating' });
    }
    
    // Add record
    let newCollab;
    if (getDBState()) {
      newCollab = await Collaborator.create({
        tripId,
        email,
        role,
        status: 'pending'
      });
      
      // Look up target user to dispatch in-app notification
      const targetUser = await User.findOne({ email });
      if (targetUser) {
        await Notification.create({
          userId: targetUser._id,
          title: 'Trip Invitation',
          message: `You have been invited to collaborate on a trip by ${req.user.name || 'a friend'}.`
        });
      }
    } else {
      newCollab = await mockDb.collaborators.create({
        tripId,
        email,
        role,
        status: 'pending'
      });
      
      // Dispatch mock notification to user-1 if friend invited them
      await mockDb.notifications.create({
        userId: 'user-1',
        title: 'Trip Invitation Recipient Added',
        message: `Your invitation to collaborate has been sent to ${email}.`
      });
    }
    
    return res.status(201).json({
      success: true,
      message: 'Invitation sent successfully',
      collaborator: newCollab
    });
  } catch (error) {
    console.error('Share Trip Error:', error);
    return res.status(500).json({ success: false, message: 'Server error sending collaboration invite' });
  }
};

// @desc    Get collaborators
// @route   GET /api/share/:tripId
// @access  Private
export const getCollaborators = async (req, res) => {
  const { tripId } = req.params;
  
  try {
    let collaborators;
    if (getDBState()) {
      collaborators = await Collaborator.find({ tripId });
    } else {
      collaborators = await mockDb.collaborators.find({ tripId }).exec();
    }
    
    return res.status(200).json({
      success: true,
      collaborators
    });
  } catch (error) {
    console.error('Get Collaborators Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading collaborators' });
  }
};

// @desc    Remove collaborator
// @route   DELETE /api/share/:id
// @access  Private
export const removeCollaborator = async (req, res) => {
  const collabId = req.params.id;
  
  try {
    let collab;
    if (getDBState()) {
      collab = await Collaborator.findByIdAndDelete(collabId);
    } else {
      collab = await mockDb.collaborators.findByIdAndDelete(collabId);
    }
    
    if (!collab) {
      return res.status(404).json({ success: false, message: 'Collaborator not found' });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Collaborator removed successfully'
    });
  } catch (error) {
    console.error('Remove Collaborator Error:', error);
    return res.status(500).json({ success: false, message: 'Server error removing collaborator' });
  }
};

// @desc    Get pending trip invitations
// @route   GET /api/collaboration/invitations
// @access  Private
export const getPendingInvitations = async (req, res) => {
  try {
    let pending;
    if (getDBState()) {
      pending = await Collaborator.find({ email: req.user.email, status: 'pending' })
        .populate({
          path: 'tripId',
          select: 'destination startDate endDate user',
          populate: { path: 'user', select: 'name email' }
        });
    } else {
      const allCollabs = await mockDb.collaborators.find().exec();
      const userCollabs = allCollabs.filter(c => c.email === req.user.email && c.status === 'pending');
      
      pending = [];
      const allTrips = await mockDb.trips.find().exec();
      const allUsers = await mockDb.users.find().exec();
      
      for (const collab of userCollabs) {
        const trip = allTrips.find(t => String(t._id) === String(collab.tripId));
        if (trip) {
          const owner = allUsers.find(u => String(u._id) === String(trip.user));
          pending.push({
            ...collab,
            tripId: {
              ...trip,
              user: owner ? { name: owner.name, email: owner.email } : null
            }
          });
        }
      }
    }
    return res.status(200).json({ success: true, invitations: pending });
  } catch (error) {
    console.error('Get Pending Invitations Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading pending invitations' });
  }
};

// @desc    Accept trip invitation
// @route   POST /api/collaboration/accept
// @access  Private
export const acceptInvite = async (req, res) => {
  const { tripId } = req.body;
  try {
    if (getDBState()) {
      await Collaborator.findOneAndUpdate(
        { tripId, email: req.user.email },
        { status: 'accepted' }
      );
    } else {
      const allCollabs = await mockDb.collaborators.find().exec();
      const collab = allCollabs.find(c => String(c.tripId) === String(tripId) && c.email === req.user.email);
      if (collab) collab.status = 'accepted';
    }
    return res.status(200).json({ success: true, message: 'Invitation accepted successfully' });
  } catch (error) {
    console.error('Accept Invite Error:', error);
    return res.status(500).json({ success: false, message: 'Server error accepting invitation' });
  }
};

// @desc    Decline trip invitation
// @route   POST /api/collaboration/decline
// @access  Private
export const declineInvite = async (req, res) => {
  const { tripId } = req.body;
  try {
    if (getDBState()) {
      await Collaborator.findOneAndDelete({ tripId, email: req.user.email });
    } else {
      const allCollabs = await mockDb.collaborators.find().exec();
      const nextCollabs = allCollabs.filter(c => !(String(c.tripId) === String(tripId) && c.email === req.user.email));
      // Re-assign in mock storage
      mockDb.collaborators.setData(nextCollabs);
    }
    return res.status(200).json({ success: true, message: 'Invitation declined successfully' });
  } catch (error) {
    console.error('Decline Invite Error:', error);
    return res.status(500).json({ success: false, message: 'Server error declining invitation' });
  }
};

// @desc    Get historical chat messages for trip
// @route   GET /api/collaboration/chat/:tripId
// @access  Private
export const getChatMessages = async (req, res) => {
  const { tripId } = req.params;
  try {
    let messages;
    if (getDBState()) {
      messages = await Chat.find({ tripId }).sort({ timestamp: 1 });
    } else {
      const allChats = await mockDb.chats.find().exec();
      messages = allChats.filter(c => String(c.tripId) === String(tripId));
      messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }
    return res.status(200).json({ success: true, messages });
  } catch (error) {
    console.error('Get Chat Messages Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading chat messages' });
  }
};
