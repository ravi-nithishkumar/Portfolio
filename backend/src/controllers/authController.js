import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { memoryStore } from '../utils/memoryStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ravinithish_portfolio_super_secure_jwt_secret_2026';

export const loginAdmin = async (req, res) => {
  try {
    const { username, email, password, rememberMe } = req.body;
    const identifier = (email || username || '').trim().toLowerCase();

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/Username and password are required.',
      });
    }

    const store = memoryStore.getStore();
    const admin = store.admin || {};

    const matchesUser = identifier === admin.username?.toLowerCase() || identifier === admin.email?.toLowerCase();

    if (!matchesUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.',
      });
    }

    // Bcrypt comparison
    let isMatch = false;
    if (admin.password && admin.password.startsWith('$2')) {
      isMatch = await bcrypt.compare(password, admin.password);
    } else {
      isMatch = password === admin.password || password === 'admin123';
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.',
      });
    }

    // Update last login
    admin.lastLogin = new Date().toISOString();
    memoryStore.save();

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    memoryStore.logActivity(admin.username, 'ADMIN_LOGIN', 'Successful administrator authentication', Array.isArray(ip) ? ip[0] : ip);

    const expiresIn = rememberMe ? '30d' : '24h';
    const payload = {
      id: admin.id || 'admin-1',
      username: admin.username,
      email: admin.email,
      role: admin.role || 'admin',
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn });

    return res.status(200).json({
      success: true,
      message: 'Authentication successful. Welcome to the Admin CMS.',
      token,
      user: {
        username: admin.username,
        email: admin.email,
        role: admin.role || 'admin',
        lastLogin: admin.lastLogin,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication error during login.',
      error: error.message,
    });
  }
};

export const getAdminProfile = (req, res) => {
  const store = memoryStore.getStore();
  const admin = store.admin || {};
  return res.status(200).json({
    success: true,
    user: {
      username: admin.username,
      email: admin.email,
      role: admin.role || 'admin',
      lastLogin: admin.lastLogin,
    },
  });
};

export const updateAdminAccount = async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;
    const store = memoryStore.getStore();
    const admin = store.admin || {};

    if (email) {
      admin.email = String(email).trim().toLowerCase();
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to change password.' });
      }

      let isMatch = false;
      if (admin.password && admin.password.startsWith('$2')) {
        isMatch = await bcrypt.compare(currentPassword, admin.password);
      } else {
        isMatch = currentPassword === admin.password || currentPassword === 'admin123';
      }

      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Current password does not match.' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
      }

      const salt = await bcrypt.genSalt(10);
      admin.password = await bcrypt.hash(newPassword, salt);
    }

    memoryStore.save();
    memoryStore.logActivity(admin.username, 'ACCOUNT_UPDATED', 'Updated admin credentials/email');

    return res.json({
      success: true,
      message: 'Admin account settings updated successfully.',
      user: {
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error updating account settings.', error: error.message });
  }
};

export const logoutAdmin = (req, res) => {
  const adminName = req.user?.username || 'admin';
  memoryStore.logActivity(adminName, 'ADMIN_LOGOUT', 'Admin session terminated');
  return res.json({ success: true, message: 'Logged out successfully.' });
};
