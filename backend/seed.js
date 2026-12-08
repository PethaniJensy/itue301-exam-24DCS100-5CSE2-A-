require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  // 3 hubs - the last one is NOT operational
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Vadodara Central Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false }
  ]);

  // one agent account (role set directly, because register always makes customers)
  await Customer.deleteOne({ email: 'agent@swiftparcel.com' });
  await Customer.create({
    name: 'Agent One',
    email: 'agent@swiftparcel.com',
    password: await bcrypt.hash('agent123', 10),
    phone: '9999999999',
    role: 'agent'
  });

  console.log('Seed done. Agent login: agent@swiftparcel.com / agent123');
  await mongoose.disconnect();
}

seed();
