import { isDBConnected } from '../config/db.js';
import User from '../models/User.js';
import { mockStore } from '../data/mockStore.js';
import { buildDefaultUser, DEFAULT_USER_EMAIL } from '../data/defaultUser.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { getPasswordErrors } from '../utils/passwordPolicy.js';
import { signToken } from '../utils/token.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/**
 * @desc   Create a workspace account
 * @route  POST /api/auth/register
 * @access Public
 */
export const register = async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }
    const passwordErrors = getPasswordErrors(password);
    if (passwordErrors.length) {
      return res.status(400).json({
        error: 'Password does not meet the security baseline',
        requirements: passwordErrors,
      });
    }

    const existing = isDBConnected()
      ? await User.findOne({ email })
      : mockStore.getUserByEmail(email);

    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const userData = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: 'Researcher',
      createdAt: new Date().toISOString(),
    };

    const created = isDBConnected()
      ? await User.create(userData)
      : mockStore.createUser(userData);

    const token = signToken({
      sub: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
    });

    return res.status(201).json({ token, user: publicUser(created) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    return res.status(500).json({ error: 'Server error during registration', message: error.message });
  }
};

/**
 * @desc   Sign in to the workspace
 * @route  POST /api/auth/login
 * @access Public
 */
export const login = async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = isDBConnected()
      ? await User.findOne({ email }).select('+passwordHash')
      : mockStore.getUserByEmail(email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return res.status(200).json({ token, user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ error: 'Server error during sign in', message: error.message });
  }
};

/**
 * @desc   Return the signed-in account
 * @route  GET /api/auth/me
 * @access Private
 */
export const getCurrentUser = async (req, res) => {
  try {
    if (!req.auth) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = isDBConnected()
      ? await User.findOne({ id: req.auth.sub })
      : mockStore.getUserById(req.auth.sub);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ error: 'Server error retrieving account', message: error.message });
  }
};

/**
 * @desc   Sign out (stateless token; client discards it)
 * @route  POST /api/auth/logout
 * @access Public
 */
export const logout = async (req, res) => {
  return res.status(200).json({ message: 'Signed out successfully' });
};

/**
 * Create the seeded demo account when MongoDB is connected and the account is missing.
 */
export const ensureDefaultUser = async () => {
  if (!isDBConnected()) return;
  try {
    const existing = await User.findOne({ email: DEFAULT_USER_EMAIL });
    if (existing) return;
    await User.create(buildDefaultUser());
    console.log(`[Auth]: Seeded default workspace account (${DEFAULT_USER_EMAIL})`);
  } catch (error) {
    console.warn(`[Auth]: Could not seed default account: ${error.message}`);
  }
};
