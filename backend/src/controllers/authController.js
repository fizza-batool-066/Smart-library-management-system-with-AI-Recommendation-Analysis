import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import { generateToken } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';
import { validateBase64Image } from '../utils/imageValidator.js';
import { emitUserUpdate, emitActivity } from '../utils/emitRealtime.js';

// User ka clean data return karne ke liye helper function
const userPayload = (user, token) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  favoriteGenres: user.favoriteGenres,
  ...(token ? { token } : {}),
});

// ==========================================
// 1. REGISTER / SIGNUP USER
// ==========================================
export const register = asyncHandler(async (req, res) => {
  // Express Validator ke errors check karein
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, email, password, favoriteGenres, avatar } = req.body;

  // Profile Image validation (agar bhei ho toh)
  if (avatar) {
    const imgErr = validateBase64Image(avatar, { fieldName: 'Profile image' });
    if (imgErr) return res.status(400).json({ success: false, message: imgErr });
  }

  // Check karein user pehle se register toh nahi hai
  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  // Database mein naya user create aur save karein
  const user = await User.create({
    name,
    email,
    password,
    favoriteGenres: favoriteGenres || [],
    avatar: avatar || '',
  });

  // Token generate karein
  const token = generateToken(user._id);

  // Success Response
  res.status(201).json({ success: true, data: userPayload(user, token) });
});

// ==========================================
// 2. LOGIN USER / ADMIN
// ==========================================
export const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;

  // Pehle check karein ke login karne wala Admin toh nahi hai
  let user = await Admin.findOne({ email }).select('+password');
  
  // Agar admin nahi hai, toh User collection mein dhoondein
  if (!user) {
    user = await User.findOne({ email }).select('+password');
  }

  // Agar dono mein nahi mila ya password galat hai
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  // Login ka waqt update karein aur save karein
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id);
  res.json({ success: true, data: userPayload(user, token) });
});

// ==========================================
// 3. GET CURRENT USER PROFILE (GET ME)
// ==========================================
export const getMe = asyncHandler(async (req, res) => {
  // User ki history aur borrowed books ka data bhi sath nikalein (Populate)
  let user = await User.findById(req.user._id)
    .populate('readingHistory', 'title author genre coverImage')
    .populate('borrowedBooks', 'title author genre coverImage');

  // Agar user nahi mila, toh check karein admin toh nahi hai
  if (!user) {
    user = await Admin.findById(req.user._id).select('-password');
  }

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: user });
});

// ==========================================
// 4. UPDATE USER PROFILE
// ==========================================
export const updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, favoriteGenres, avatar } = req.body;

  if (avatar) {
    const imgErr = validateBase64Image(avatar, { fieldName: 'Profile image' });
    if (imgErr) return res.status(400).json({ success: false, message: imgErr });
  }

  // Role ke mutabiq sahi model chunna (Admin ya User)
  const model = req.user?.role === 'admin' ? Admin : User;
  
  const updatePayload = { name, ...(favoriteGenres !== undefined ? { favoriteGenres } : {}) };
  if (avatar !== undefined) {
    updatePayload.avatar = avatar;
  }

  // Database mein data update karein
  const user = await model.findByIdAndUpdate(
    req.user._id,
    updatePayload,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Real-time updates socket ke zariye bhein (Realtime Features)
  const io = req.app.get('io');
  emitUserUpdate(io, user._id, 'profile_updated', { user });
  emitActivity(io, { type: 'profile_updated', userName: user.name, message: `${user.name} updated their profile` });

  res.json({ success: true, data: user });
});