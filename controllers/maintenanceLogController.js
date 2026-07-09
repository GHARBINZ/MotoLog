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
    const { motorcycleId, serviceType, date, mileage, cost, notes } = req.body;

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
      serviceType,
      date,
      mileage,
      cost,
      notes,
    });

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
    const { serviceType, date, mileage, cost, notes } = req.body;
    const updates = {};
    if (serviceType !== undefined) updates.serviceType = serviceType;
    if (date !== undefined) updates.date = date;
    if (mileage !== undefined) updates.mileage = mileage;
    if (cost !== undefined) updates.cost = cost;
    if (notes !== undefined) updates.notes = notes;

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
