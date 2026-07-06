const crypto = require('crypto');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const AuditLog = require('../models/AuditLog');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    age,
    gender,
    phone,
    address,
    specialization,
    experience,
    department,
    consultationFee,
  } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Patient',
    });

    if (user) {
      // Create sub-profile based on role
      if (user.role === 'Patient') {
        await Patient.create({
          user: user._id,
          age: age || 30,
          gender: gender || 'Male',
          phone: phone || '0000000000',
          address: address || '',
        });
      } else if (user.role === 'Doctor') {
        await Doctor.create({
          user: user._id,
          specialization: specialization || 'General Medicine',
          experience: experience || 5,
          department: department || 'General Medicine',
          consultationFee: consultationFee || 50,
        });
      }

      // Log event
      await AuditLog.create({
        user: user._id,
        action: 'REGISTER',
        details: `Registered new user ${user.email} with role ${user.role}`,
        ipAddress: req.ip || '',
      });

      res.status(201).json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      // Log login action
      await AuditLog.create({
        user: user._id,
        action: 'LOGIN',
        details: `User ${user.email} successfully logged in`,
        ipAddress: req.ip || '',
      });

      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      let extraData = {};
      if (user.role === 'Patient') {
        extraData = await Patient.findOne({ user: user._id });
      } else if (user.role === 'Doctor') {
        extraData = await Doctor.findOne({ user: user._id });
      }

      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        profile: extraData,
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Forgot password request
// @route   POST /api/auth/forgotpassword
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'No account registered with this email' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Set expiration (10 minutes)
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Frontend Reset Password route (Vite Client default: localhost:5173)
    const clientResetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    const htmlMessage = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset the password for your HMS Care account.</p>
        <p>Please click the button below to set a new password:</p>
        <a href="${clientResetUrl}" target="_blank" style="display: inline-block; background-color: #0f766e; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 15px 0;">Reset Password</a>
        <p>Or copy and paste this link into your browser:</p>
        <p><a href="${clientResetUrl}">${clientResetUrl}</a></p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 11px; color: #777;">If you did not initiate this request, you can safely ignore this email.</p>
      </div>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Link - HMS Care',
        html: htmlMessage,
      });

      res.json({ success: true, message: 'Reset link emailed successfully' });
    } catch (err) {
      console.error(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset password
// @route   POST /api/auth/resetpassword/:resettoken
// @access  Public
const resetPassword = async (req, res) => {
  const { password } = req.body;

  try {
    // Hash token sent in URL parameter
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    // Set new password (pre-save hook hashes it automatically)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    // Log password change
    await AuditLog.create({
      user: user._id,
      action: 'PASSWORD_RESET',
      details: `User ${user.email} reset password successfully`,
      ipAddress: req.ip || '',
    });

    res.json({
      success: true,
      message: 'Password reset successful',
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
};
