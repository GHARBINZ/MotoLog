import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect middleware — verifies the Bearer JWT and attaches the user
 * to req.user. Apply to any route that requires authentication.
 *
 * Expected header:  Authorization: Bearer <token>
 */
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm the user still exists (token could outlive the account)
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Session expired, please log in again'
        : 'Not authorized, invalid token';
    return res.status(401).json({ message });
  }
};
