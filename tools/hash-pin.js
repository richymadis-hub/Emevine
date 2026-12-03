#!/usr/bin/env node
// Creates the SHA-256 value for one staff member's publishing PIN, so the PIN itself is never stored in Netlify.
// Usage:  node tools/hash-pin.js S0 482915
// Then paste the printed JSON entry into the UPLOAD_USERS environment variable.
const crypto = require('crypto');
const [id, pin, role = 'admin', ...nameParts] = process.argv.slice(2);
if (!id || !pin) { console.error('Usage: node tools/hash-pin.js <staffId> <pin> [admin|inventory] [Name]'); process.exit(1); }
if (pin.length < 6) console.warn('Warning: use at least 6 characters. Short PINs are easy to guess.');
const pinHash = crypto.createHash('sha256').update(id + ':' + pin).digest('hex');
console.log(JSON.stringify({ [id]: { name: nameParts.join(' ') || id, role, pinHash } }, null, 2));
