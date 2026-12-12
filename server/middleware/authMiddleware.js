
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Verify login token and check the user's current database role
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Please log in to continue.'
    });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        message: 'Invalid or expired login session.'
      });
    }

    db.query(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [decoded.id],
      (dbError, results) => {
        if (dbError) {
          return res.status(500).json({
            message: 'Unable to verify user account.'
          });
        }

        if (results.length === 0) {
          return res.status(401).json({
            message: 'User account not found.'
          });
        }

        req.user = results[0];
        next();
      }
    );
  });
};

// Allow only admin accounts
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Access denied. Admin permission required.'
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
};
