import mongoose from 'mongoose';

const CollaboratorSchema = new mongoose.Schema({
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  email: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['viewer', 'editor'],
    default: 'viewer'
  },
  status: {
    type: String,
    enum: ['pending', 'accepted'],
    default: 'pending'
  }
});

export default mongoose.models.Collaborator || mongoose.model('Collaborator', CollaboratorSchema);
