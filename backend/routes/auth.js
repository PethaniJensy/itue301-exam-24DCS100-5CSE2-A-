const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!password) {
    return res.status(400).json({ success: false, message: 'Password is required' });
  }

  const hashed = await bcrypt.hash(password, 10);

  // role is NOT taken from req.body - a new user is always a customer
  const customer = await Customer.create({ name, email, password: hashed, phone, role: 'customer' });

  res.status(201).json({
    success: true,
    customer: { id: customer._id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role }
  });
});

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // password has select:false, so we ask for it with +password
  const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!customer) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const ok = await bcrypt.compare(password || '', customer.password);
  if (!ok) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

  res.status(200).json({
    success: true,
    token,
    customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
  });
});

module.exports = router;
