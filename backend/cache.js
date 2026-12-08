const NodeCache = require('node-cache');

// One shared cache for the whole app. Every key lives for 60 seconds (TTL).
module.exports = new NodeCache({ stdTTL: 60 });
