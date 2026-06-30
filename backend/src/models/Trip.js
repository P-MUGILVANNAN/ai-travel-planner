import mongoose from 'mongoose';

const TripSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sourceCity: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  travelers: {
    type: Number,
    default: 1
  },
  budget: {
    type: Number,
    default: 0
  },
  travelStyle: {
    type: String,
    required: true
  },
  interests: [{
    type: String
  }],
  foodPreference: {
    type: String,
    default: ''
  },
  pace: {
    type: String,
    default: 'moderate'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Trip || mongoose.model('Trip', TripSchema);
