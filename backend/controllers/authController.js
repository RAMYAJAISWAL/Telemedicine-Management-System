const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @desc    Register a new user (Patient or Doctor)
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      gender,
      age,
      bloodGroup,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      bio,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const assignedRole = role === 'doctor' ? 'doctor' : 'patient';

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      phone,
      gender,
      age,
      bloodGroup,
      specialization: assignedRole === 'doctor' ? specialization : '',
      qualification: assignedRole === 'doctor' ? qualification : '',
      experienceYears: assignedRole === 'doctor' ? Number(experienceYears) || 1 : 0,
      consultationFee: assignedRole === 'doctor' ? Number(consultationFee) || 500 : 0,
      bio: assignedRole === 'doctor' ? bio : '',
      isVerified: assignedRole === 'doctor' ? false : true,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      specialization: user.specialization,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        specialization: user.specialization,
        consultationFee: user.consultationFee,
        token: generateToken(user._id),
      });
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json(req.user);
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const updatableFields = [
      'name',
      'phone',
      'gender',
      'age',
      'bloodGroup',
      'medicalHistory',
      'specialization',
      'qualification',
      'experienceYears',
      'consultationFee',
      'bio',
      'availableSlots',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isVerified: updatedUser.isVerified,
      specialization: updatedUser.specialization,
      consultationFee: updatedUser.consultationFee,
      availableSlots: updatedUser.availableSlots,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
