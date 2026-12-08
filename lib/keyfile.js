'use strict';
// A key file: the API keys, locked with a password, to move them to another computer or give them to a colleague.
// The same format is written and read by the page (Web Crypto, public/app.js) and by this server (node:crypto),
// so a file made online opens in the installed app and the other way round.
//   { kara: 'keys', v: 1, kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations, salt }, cipher: { name: 'AES-GCM', iv }, data }
// salt, iv and data are base64. data is the AES-256-GCM output (text then the 16-byte tag), of the JSON
// { keys: { provider: key }, made: ISO date }. A wrong password or a changed byte makes the tag check fail.

const crypto = require('node:crypto');

const ITERATIONS = 600000; // what OWASP asks for PBKDF2-SHA256 (2023): about half a second per try
const MIN_PASSWORD = 12;

const deriveKey = (password, salt, iterations) =>
  new Promise((resolve, reject) => crypto.pbkdf2(String(password).normalize('NFC'), salt, iterations, 32, 'sha256', (err, key) => (err ? reject(err) : resolve(key))));

// Only what can be a key: a short line without spaces. Anything else in a file is dropped.
function cleanKeys(keys) {
  const out = {};
  if (!keys || typeof keys !== 'object') return out;
  for (const [provider, raw] of Object.entries(keys)) {
    if (!/^[a-z0-9-]{1,30}$/.test(provider) || typeof raw !== 'string') continue;
    const key = raw.trim();
    if (key && key.length <= 300 && !/\s/.test(key)) out[provider] = key;
  }
  return out;
}

async function lock(keys, password) {
  if (String(password || '').length < MIN_PASSWORD) throw Object.assign(new Error(`The password needs at least ${MIN_PASSWORD} characters.`), { code: 'short' });
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = await deriveKey(password, salt, ITERATIONS);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const text = Buffer.from(JSON.stringify({ keys: cleanKeys(keys), made: new Date().toISOString() }), 'utf8');
  const data = Buffer.concat([cipher.update(text), cipher.final(), cipher.getAuthTag()]);
  return {
    kara: 'keys',
    v: 1,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS, salt: salt.toString('base64') },
    cipher: { name: 'AES-GCM', iv: iv.toString('base64') },
    data: data.toString('base64'),
  };
}

async function unlock(file, password) {
  const bad = () => Object.assign(new Error('This is not a Kara key file.'), { code: 'notfile' });
  if (!file || file.kara !== 'keys' || file.v !== 1 || !file.kdf || !file.cipher || typeof file.data !== 'string') throw bad();
  const iterations = Number(file.kdf.iterations);
  // A file cannot make this computer work for minutes, or make the lock trivially weak.
  if (file.kdf.name !== 'PBKDF2' || file.kdf.hash !== 'SHA-256' || file.cipher.name !== 'AES-GCM' || !(iterations >= 100000 && iterations <= 5000000)) throw bad();
  const salt = Buffer.from(String(file.kdf.salt || ''), 'base64');
  const iv = Buffer.from(String(file.cipher.iv || ''), 'base64');
  const data = Buffer.from(file.data, 'base64');
  if (salt.length < 16 || iv.length !== 12 || data.length < 17 || data.length > 64 * 1024) throw bad();
  const key = await deriveKey(password || '', salt, iterations);
  let text;
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(data.subarray(data.length - 16));
    text = Buffer.concat([decipher.update(data.subarray(0, data.length - 16)), decipher.final()]).toString('utf8');
  } catch (err) {
    throw Object.assign(new Error('Wrong password, or the file was changed.'), { code: 'password' });
  }
  let content;
  try {
    content = JSON.parse(text);
  } catch (err) {
    throw bad();
  }
  return { keys: cleanKeys(content.keys), made: typeof content.made === 'string' ? content.made : '' };
}

module.exports = { lock, unlock, cleanKeys, MIN_PASSWORD, ITERATIONS };
