import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'ravinithish_portfolio_super_secure_jwt_secret_2026';

/**
 * Authentication Middleware to verify JWT token
 */
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied: Missing or malformed authorization token.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired authorization token.',
      error: error.message
    });
  }
};

/**
 * Ensures user possesses admin role
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Admin privileges required.'
    });
  }
  next();
};
