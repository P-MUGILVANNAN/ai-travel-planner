import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import User from '../models/User.js';
import { getDBState } from '../config/db.js';
import { mockDb } from '../services/mockDb.js';
import { sendOTPEmail } from '../services/emailService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey_aitravelplanner_12345';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide name, email and password' });
  }
  
  try {
    let userExists;
    if (getDBState()) {
      userExists = await User.findOne({ email });
    } else {
      userExists = await mockDb.users.findOne({ email });
    }
    
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
    
    let user;
    if (getDBState()) {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        avatar,
        role: 'user'
      });
    } else {
      user = await mockDb.users.create({
        name,
        email,
        password: hashedPassword,
        avatar,
        role: 'user'
      });
    }
    
    return res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }
  
  try {
    let user;
    if (getDBState()) {
      user = await User.findOne({ email });
    } else {
      user = await mockDb.users.findOne({ email });
    }
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials (email not found)' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials (incorrect password)' });
    }
    
    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Google OAuth Mock/Real endpoint
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ success: false, message: 'Google credential token is required' });
  }
  
  try {
    // 1. Verify Google ID token via tokeninfo API
    const response = await axios.get(`https://oauth2.googleapis.com/tokeninfo?id_token=${token}`);
    const payload = response.data;

    const clientId = process.env.GOOGLE_CLIENT_ID || '832028381235-0q70a0i4gs799uu3ki1c3r48nal9htb6.apps.googleusercontent.com';

    // 2. Validate audience match to prevent token spoofing
    if (payload.aud !== clientId) {
      return res.status(400).json({ success: false, message: 'Invalid token audience client ID' });
    }

    const { email, name, picture } = payload;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Google email is not present in token payload' });
    }

    let user;
    if (getDBState()) {
      user = await User.findOne({ email });
    } else {
      user = await mockDb.users.findOne({ email });
    }
    
    if (!user) {
      // Create user if they don't exist
      const mockPassword = await bcrypt.hash(Math.random().toString(36), 10);
      const userAvatar = picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name || email)}`;
      
      if (getDBState()) {
        user = await User.create({
          name: name || email.split('@')[0],
          email,
          password: mockPassword,
          avatar: userAvatar,
          role: 'user'
        });
      } else {
        user = await mockDb.users.create({
          name: name || email.split('@')[0],
          email,
          password: mockPassword,
          avatar: userAvatar,
          role: 'user'
        });
      }
    }
    
    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Google Auth Token Verification Error:', error.message);
    return res.status(400).json({ success: false, message: 'Google authentication token verification failed' });
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email required' });
  
  try {
    let user;
    if (getDBState()) {
      user = await User.findOne({ email });
    } else {
      user = await mockDb.users.findOne({ email });
    }
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found with this email' });
    }
    
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Save to user
    if (getDBState()) {
      await User.findByIdAndUpdate(user._id, { resetOTP: otp, resetOTPExpires: otpExpires });
    } else {
      await mockDb.users.findByIdAndUpdate(user._id || user.id, { resetOTP: otp, resetOTPExpires: otpExpires });
    }

    // Send OTP via SMTP
    await sendOTPEmail(email, otp);

    return res.status(200).json({
      success: true,
      message: 'verification OTP code has been sent to your email.'
    });
  } catch (error) {
    console.error('Forgot Password SMTP Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send verification email.' });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, otp, password } = req.body;
  if (!email || !otp || !password) {
    return res.status(400).json({ success: false, message: 'Email, OTP, and password are required' });
  }
  
  try {
    let user;
    if (getDBState()) {
      user = await User.findOne({ email });
    } else {
      user = await mockDb.users.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check OTP and Expiration
    if (!user.resetOTP || user.resetOTP !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid verification OTP code' });
    }

    if (new Date(user.resetOTPExpires) < new Date()) {
      return res.status(400).json({ success: false, message: 'Verification OTP code has expired' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    if (getDBState()) {
      await User.findByIdAndUpdate(user._id, { 
        password: hashedPassword,
        resetOTP: null,
        resetOTPExpires: null
      });
    } else {
      await mockDb.users.findByIdAndUpdate(user._id || user.id, { 
        password: hashedPassword,
        resetOTP: null,
        resetOTPExpires: null
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ success: false, message: 'Server error resetting password' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user
  });
};
