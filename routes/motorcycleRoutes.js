import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getMotorcycles,
  getMotorcycle,
  createMotorcycle,
  updateMotorcycle,
  deleteMotorcycle,
} from '../controllers/motorcycleController.js';

const router = express.Router();

// Apply JWT protection to every route below
router.use(protect);

router.route('/').get(getMotorcycles).post(createMotorcycle);

router
  .route('/:id')
  .get(getMotorcycle)
  .put(updateMotorcycle)
  .delete(deleteMotorcycle);

export default router;
