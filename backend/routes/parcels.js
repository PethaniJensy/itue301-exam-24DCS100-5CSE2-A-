const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// order in which a parcel can move
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels  (customer) - book a parcel
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  // (a) hub must exist and be operational
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
  }

  // (b) charge is calculated on the SERVER (client value is ignored)
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') charge = charge * 1.5;
  charge = Math.round(charge);

  // (c) unique tracking id
  const trackingId = 'SP' + Date.now() + Math.floor(100 + Math.random() * 900);

  // (d) save
  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
  });

  // tell the background listener (does NOT make the response wait)
  const customer = await Customer.findById(req.user.id);
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer.email
  });

  res.status(201).json({ success: true, parcel });
});

// GET /api/v1/parcels/my  (customer) - my parcels, newest first
router.get('/my', authGuard, authorize('customer'), async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, parcels });
});

// PATCH /api/v1/parcels/:id/cancel  (owner only)
router.patch('/:id/cancel', authGuard, authorize('customer'), async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  if (String(parcel.customerId) !== req.user.id) {
    return res.status(403).json({ success: false, message: 'This is not your parcel' });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }

  parcel.status = 'cancelled';
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});

// PATCH /api/v1/parcels/:id/status  (agent) - move forward by exactly one step
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' });
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  const newIndex = FLOW.indexOf(req.body.status);

  if (currentIndex === -1) {
    return res.status(400).json({ success: false, message: 'Cancelled parcel cannot be updated' });
  }

  // allowed only if new status is exactly the next one
  if (newIndex !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: `Invalid move. Next status must be ${FLOW[currentIndex + 1] || 'none (already delivered)'}` });
  }

  parcel.status = req.body.status;
  await parcel.save();

  res.status(200).json({ success: true, parcel });
});

module.exports = router;
