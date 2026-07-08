import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getLogs,
  getLog,
  createLog,
  updateLog,
  deleteLog,
} from '../controllers/maintenanceLogController.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getLogs).post(createLog);

router.route('/:id').get(getLog).put(updateLog).delete(deleteLog);

export default router;
