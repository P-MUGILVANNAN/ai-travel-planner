import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema({
  timeBlock: String,
  title: String,
  description: String,
  cost: Number,
  category: {
    type: String,
    enum: ['lodging', 'dining', 'transit', 'activity'],
    default: 'activity'
  },
  locationName: String,
  coordinates: {
    lat: Number,
    lng: Number
  }
});

const DaySchema = new mongoose.Schema({
  dayNumber: Number,
  theme: String,
  activities: [ActivitySchema]
});

const TransportationOptionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['flight', 'train', 'bus', 'cab', 'self-drive']
  },
  provider: String,
  details: String,
  cost: Number,
  duration: String
});

const ItinerarySchema = new mongoose.Schema({
  tripId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true,
    unique: true
  },
  destination: String,
  duration: Number,
  travelStyle: String,
  estimatedTotalCost: Number,
  currency: {
    type: String,
    default: 'USD'
  },
  packingList: [String],
  budgetBreakdown: {
    accommodation: Number,
    food: Number,
    transport: Number,
    activities: Number
  },
  transportationOptions: [TransportationOptionSchema],
  selectedTransport: TransportationOptionSchema,
  days: [DaySchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Itinerary || mongoose.model('Itinerary', ItinerarySchema);
