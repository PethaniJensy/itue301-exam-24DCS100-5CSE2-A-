const express = require('express');
const Hub = require('../models/Hub');
const cache = require('../cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/hubs  (public, cached for 60 seconds)
router.get('/', async (req, res) => {
  const cached = cache.get('hubs:all');

  if (cached) {
    res.set('X-Cache', 'HIT'); // served from memory
    return res.status(200).json({ success: true, hubs: cached });
  }

  const hubs = await Hub.find();
  cache.set('hubs:all', hubs);
  res.set('X-Cache', 'MISS'); // served from MongoDB
  res.status(200).json({ success: true, hubs });
});

// PATCH /api/v1/hubs/:id  (agent only) - toggle isOperational
router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  cache.del('hubs:all'); // old list is now wrong, so next GET is a MISS

  res.status(200).json({ success: true, hub });
});

module.exports = router;
