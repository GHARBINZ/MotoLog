import Motorcycle from '../models/Motorcycle.js';
import MaintenanceLog from '../models/MaintenanceLog.js';

// @desc    Get all motorcycles for the logged-in user
// @route   GET /api/motorcycles
// @access  Private
export const getMotorcycles = async (req, res, next) => {
  try {
    const motorcycles = await Motorcycle.find({ user: req.user._id }).sort('-createdAt');
    res.status(200).json(motorcycles);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single motorcycle
// @route   GET /api/motorcycles/:id
// @access  Private
export const getMotorcycle = async (req, res, next) => {
  try {
    const motorcycle = await Motorcycle.findOne({
      _id: req.params.id,
      user: req.user._id, // ownership check baked into the query
    });

    if (!motorcycle) {
      return res.status(404).json({ message: 'Motorcycle not found' });
    }

    res.status(200).json(motorcycle);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a motorcycle
// @route   POST /api/motorcycles
// @access  Private
export const createMotorcycle = async (req, res, next) => {
  try {
    const { model, totalMileage, nextMaintenanceDue } = req.body;

    const motorcycle = await Motorcycle.create({
      user: req.user._id,
      model,
      totalMileage,
      nextMaintenanceDue,
    });

    res.status(201).json(motorcycle);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a motorcycle
// @route   PUT /api/motorcycles/:id
// @access  Private
export const updateMotorcycle = async (req, res, next) => {
  try {
    // Whitelist updatable fields — never spread req.body blindly
    const { model, totalMileage, nextMaintenanceDue } = req.body;
    const updates = {};
    if (model !== undefined) updates.model = model;
    if (totalMileage !== undefined) updates.totalMileage = totalMileage;
    if (nextMaintenanceDue !== undefined) updates.nextMaintenanceDue = nextMaintenanceDue;

    const motorcycle = await Motorcycle.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!motorcycle) {
      return res.status(404).json({ message: 'Motorcycle not found' });
    }

    res.status(200).json(motorcycle);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a motorcycle (and its maintenance logs)
// @route   DELETE /api/motorcycles/:id
// @access  Private
export const deleteMotorcycle = async (req, res, next) => {
  try {
    const motorcycle = await Motorcycle.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!motorcycle) {
      return res.status(404).json({ message: 'Motorcycle not found' });
    }

    // Cascade delete: remove orphaned logs
    await MaintenanceLog.deleteMany({ motorcycleId: motorcycle._id });

    res.status(200).json({ message: 'Motorcycle and its logs deleted', id: motorcycle._id });
  } catch (error) {
    next(error);
  }
};
