const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: [true, 'Destination city is required'] },
    weightKg: { type: Number, required: true, min: [0.1, 'Weight must be at least 0.1 kg'], max: [30, 'Weight cannot be more than 30 kg'] },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true }
);

// Makes "my parcels, newest first" queries fast
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
