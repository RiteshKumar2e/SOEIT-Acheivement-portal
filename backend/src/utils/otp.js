const crypto = require('crypto');

/**
 * 6-digit numeric one-time code from a cryptographically secure source.
 */
const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

module.exports = { generateOTP };
