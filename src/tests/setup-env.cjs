const crypto = require('node:crypto');
process.env.JWT_SECRET ||= crypto.randomBytes(32).toString('hex');
process.env.IP ||= '127.0.0.1';
process.env.PORT ||= '3000';
