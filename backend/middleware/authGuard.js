const jwt = require('jsonwebtoken');

// Checks the "Authorization: Bearer <token>" header and attaches req.user
function authGuard(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token missing' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    // invalid or expired token
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = authGuard;
