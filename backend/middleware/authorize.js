// Role check. Usage: authorize('agent') or authorize('customer', 'admin')
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You are not allowed to do this' });
    }
    next();
  };
}

module.exports = authorize;
