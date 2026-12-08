const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs in the background whenever a parcel is booked
parcelEvents.on('parcel-booked', async (data) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} - SMS for ${data.trackingId} (${data.destinationCity}) to ${data.email}`);
    await delay(2000); // pretend we are sending an SMS (takes 2 seconds)
    console.log(`[NOTIFY] done ${new Date().toISOString()} - ${data.trackingId}`);
  } catch (err) {
    // never crash the server because of a notification
    console.error('[NOTIFY] error:', err.message);
  }
});
