import mongoose from 'mongoose';

const motorcycleSchema = new mongoose.Schema(
  {
    // Owner scoping: every bike belongs to the authenticated user
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    model: {
      type: String,
      required: [true, 'Motorcycle model is required'],
      trim: true,
    },
    totalMileage: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Mileage cannot be negative'],
    },
    nextMaintenanceDue: {
      type: Number,
      required: true,
      min: [0, 'Next maintenance mileage cannot be negative'],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Motorcycle', motorcycleSchema);
