// Checks the booking form BEFORE we touch the database
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;

  if (!originHubId) {
    return res.status(400).json({ success: false, message: 'originHubId is required' });
  }
  if (!destinationCity || String(destinationCity).trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must not be empty' });
  }
  if (typeof weightKg !== 'number' || isNaN(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  next();
}

module.exports = validateParcel;
