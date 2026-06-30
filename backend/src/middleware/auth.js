import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey_aitravelplanner_12345';

export const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      // Graceful handler for null, undefined, or empty headers
      if (!token || token === 'null' || token === 'undefined') {
        return res.status(401).json({ success: false, message: 'Not authorized, token is missing or null' });
      }

      // Bypass verification for client-side offline mock tokens
      if (token.startsWith('mock-jwt-token')) {
        let mockId = '607f1f77bcf86cd799439011'; // John Doe
        if (token.includes('admin')) {
          mockId = '607f1f77bcf86cd799439012'; // Admin
        }
        
        let user;
        if (getDBState()) {
          user = await User.findById(mockId).select('-password');
        } else {
          const mockUser = await mockDb.users.findById(mockId);
          if (mockUser) {
            const { password, ...userNoPassword } = mockUser;
            user = userNoPassword;
          }
        }
        
        if (user) {
          req.user = user;
          return next();
        }
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      
      let user;
      if (getDBState()) {
        user = await User.findById(decoded.id).select('-password');
      } else {
        const mockUser = await mockDb.users.findById(decoded.id);
        if (mockUser) {
          const { password, ...userNoPassword } = mockUser;
          user = userNoPassword;
        }
      }
      
      if (!user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }
      
      req.user = user;
      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token expired or invalid' });
    }
  }
  
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Not authorized as an admin' });
  }
};
