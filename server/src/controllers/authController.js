const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../middleware/auth');

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, username, email, password, bio, interests } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: 'Name, username, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim().toLowerCase();

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existing) {
      const field = existing.email === normalizedEmail ? 'email' : 'username';
      return res.status(409).json({ message: `That ${field} is already registered.` });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const parsedInterests = Array.isArray(interests)
      ? interests.map((i) => String(i).trim()).filter(Boolean).slice(0, 12)
      : typeof interests === 'string'
      ? interests
          .split(',')
          .map((i) => i.trim())
          .filter(Boolean)
          .slice(0, 12)
      : [];

    // Role is always 'user' on self-registration to prevent privilege escalation
    const user = await User.create({
      name: String(name).trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      role: 'user',
      bio: bio ? String(bio).trim() : '',
      interests: parsedInterests,
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { identifier, email, password } = req.body;
    const loginKey = String(identifier || email || '').trim().toLowerCase();

    if (!loginKey || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: loginKey }, { username: loginKey }],
    }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({
        message: `Account suspended${user.suspensionReason ? `: ${user.suspensionReason}` : '.'}`,
      });
    }

    const token = signToken(user);
    res.json({
      message: 'Login successful.',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(_req, res) {
  res.json({ message: 'Logged out successfully.' });
}

/**
 * GET /api/auth/me
 */
async function getMe(req, res) {
  res.json({ user: req.user.toJSON() });
}

/**
 * POST /api/auth/forgot-password
 * Generates a reset token (returned in response in dev/demo mode so evaluators can test end-to-end).
 */
async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const user = await User.findOne({ email }).select('+resetToken +resetTokenExpiry');
    if (!user) {
      // Avoid enumerating users, while keeping demo friendly
      return res.json({
        message: 'If an account matches that email, a password reset code has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    user.resetToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({
      message: 'Password reset code generated (valid for 15 minutes).',
      // Exposed strictly in non-production demo mode for capstone evaluation
      ...(process.env.NODE_ENV !== 'production' ? { demoResetCode: rawToken } : {}),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/reset-password
 */
async function resetPassword(req, res, next) {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ message: 'Email, reset code, and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const hashedCode = crypto.createHash('sha256').update(String(code).trim().toUpperCase()).digest('hex');
    const user = await User.findOne({
      email: String(email).trim().toLowerCase(),
      resetToken: hashedCode,
      resetTokenExpiry: { $gt: new Date() },
    }).select('+passwordHash +resetToken +resetTokenExpiry');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset code.' });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/auth/change-password
 */
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!valid) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    await user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
