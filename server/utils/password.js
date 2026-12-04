import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;

/**
 * Hash a plain-text password with a unique random salt.
 * Format: scrypt$<salt-hex>$<hash-hex>
 */
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

/**
 * Compare a plain-text password against a stored scrypt hash.
 */
export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;

  const [algorithm, salt, hash] = storedHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !hash) return false;

  const stored = Buffer.from(hash, 'hex');
  const candidate = scryptSync(password, salt, stored.length);
  return stored.length === candidate.length && timingSafeEqual(stored, candidate);
}
