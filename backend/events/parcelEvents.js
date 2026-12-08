const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// One shared instance - every file that requires this gets the same emitter
module.exports = new ParcelEvents();
