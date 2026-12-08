require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// register the background listener once, when the server starts
require('./listeners/notificationListener');

const app = express();

app.use(requestLogger);   // 1. log every request
app.use(cors());          //    allow the React app (different port) to call us
app.use(express.json());  // 2. read JSON bodies

app.use('/api/v1/auth', require('./routes/auth'));     // 3. routers
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));

app.use(notFound);        // 4. unknown route -> 404
app.use(errorHandler);    // 5. any error -> clean JSON (must be last)

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => console.error('DB connection failed:', err.message));
