import mongoose from 'mongoose';

const maintenanceLogSchema = new mongoose.Schema(
  {
    motorcycleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Motorcycle',
      required: [true, 'A log must belong to a motorcycle'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    mileage: {
      type: Number,
      required: [true, 'Mileage at time of maintenance is required'],
      min: [0, 'Mileage cannot be negative'],
    },
    cost: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Cost cannot be negative'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('MaintenanceLog', maintenanceLogSchema);
