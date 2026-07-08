import MaintenanceLog from '../models/MaintenanceLog.js';
import Motorcycle from '../models/Motorcycle.js';

// @desc    Get all logs for the user (optionally filtered by motorcycle)
// @route   GET /api/logs?motorcycleId=<id>
// @access  Private
export const getLogs = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.motorcycleId) {
      filter.motorcycleId = req.query.motorcycleId;
    }

    const logs = await MaintenanceLog.find(filter)
      .populate('motorcycleId', 'model')
      .sort('-date');

    res.status(200).json(logs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single maintenance log
// @route   GET /api/logs/:id
// @access  Private
export const getLog = async (req, res, next) => {
  try {
    const log = await MaintenanceLog.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('motorcycleId', 'model');

    if (!log) {
      return res.status(404).json({ message: 'Maintenance log not found' });
    }

    res.status(200).json(log);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a maintenance log
// @route   POST /api/logs
// @access  Private
export const createLog = async (req, res, next) => {
  try {
    const { motorcycleId, type, date, mileage, cost } = req.body;

    // Verify the motorcycle exists AND belongs to this user
    const motorcycle = await Motorcycle.findOne({
      _id: motorcycleId,
      user: req.user._id,
    });
    if (!motorcycle) {
      return res.status(404).json({ message: 'Motorcycle not found' });
    }

    const log = await MaintenanceLog.create({
      motorcycleId,
      user: req.user._id,
      type,
      date,
      mileage,
      cost,
    });

    // Keep the bike's mileage in sync if this log is more recent
    if (mileage > motorcycle.totalMileage) {
      motorcycle.totalMileage = mileage;
      await motorcycle.save();
    }

    res.status(201).json(log);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a maintenance log
// @route   PUT /api/logs/:id
// @access  Private
export const updateLog = async (req, res, next) => {
  try {
    const { type, date, mileage, cost } = req.body;
    const updates = {};
    if (type !== undefined) updates.type = type;
    if (date !== undefined) updates.date = date;
    if (mileage !== undefined) updates.mileage = mileage;
    if (cost !== undefined) updates.cost = cost;

    const log = await MaintenanceLog.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!log) {
      return res.status(404).json({ message: 'Maintenance log not found' });
    }

    res.status(200).json(log);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a maintenance log
// @route   DELETE /api/logs/:id
// @access  Private
export const deleteLog = async (req, res, next) => {
  try {
    const log = await MaintenanceLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!log) {
      return res.status(404).json({ message: 'Maintenance log not found' });
    }

    res.status(200).json({ message: 'Maintenance log deleted', id: log._id });
  } catch (error) {
    next(error);
  }
};
