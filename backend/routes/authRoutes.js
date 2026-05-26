// ===== Auth Routes =====
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/pg');
const authMiddleware = require('../middleware/authMiddleware');

const SALT_ROUNDS = 12;
const JWT_EXPIRY = '7d';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, fullName: user.full_name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

// ========================================
// POST /api/auth/signup
// ========================================
router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, phone } = req.body;

    // Validate required fields
    if (!password || !fullName) {
      return res.status(400).json({ message: 'Password and full name are required' });
    }
    if (!email && !phone) {
      return res.status(400).json({ message: 'Email or phone number is required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    if (email) {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ message: 'An account with this email already exists' });
      }
    }
    if (phone) {
      const existing = await pool.query('SELECT id FROM users WHERE phone = $1', [phone]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ message: 'An account with this phone number already exists' });
      }
    }

    // Hash password with bcrypt (salt is auto-generated with SALT_ROUNDS)
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, phone, auth_provider)
       VALUES ($1, $2, $3, $4, 'local')
       RETURNING id, email, full_name, phone, role, created_at`,
      [email || null, passwordHash, fullName, phone || null]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// ========================================
// POST /api/auth/login
// ========================================
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required' });
    }

    // Check if identifier is email or phone
    const isEmail = identifier.includes('@');
    const query = isEmail
      ? 'SELECT * FROM users WHERE email = $1'
      : 'SELECT * FROM users WHERE phone = $1';

    const result = await pool.query(query, [identifier]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Google-only users can't login with password
    if (user.auth_provider === 'google' && !user.password_hash) {
      return res.status(401).json({ message: 'This account uses Google Sign-In. Please login with Google.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ========================================
// POST /api/auth/google
// ========================================
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: 'Google credential is required' });
    }

    // Decode Google JWT (the ID token from Google Identity Services)
    // In production, you should verify with Google's tokeninfo endpoint
    const parts = credential.split('.');
    if (parts.length !== 3) {
      return res.status(400).json({ message: 'Invalid Google token' });
    }

    let payload;
    try {
      payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    } catch (e) {
      return res.status(400).json({ message: 'Failed to decode Google token' });
    }

    const { sub: googleId, email, name, picture } = payload;

    if (!googleId || !email) {
      return res.status(400).json({ message: 'Invalid Google token payload' });
    }

    // Check if user exists by google_id
    let result = await pool.query('SELECT * FROM users WHERE google_id = $1', [googleId]);

    if (result.rows.length === 0) {
      // Check if email already exists (link accounts)
      result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

      if (result.rows.length > 0) {
        // Link Google ID to existing account
        await pool.query('UPDATE users SET google_id = $1, auth_provider = $2 WHERE email = $3', [
          googleId,
          result.rows[0].auth_provider === 'local' ? 'both' : 'google',
          email,
        ]);
        result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      } else {
        // Create new user
        result = await pool.query(
          `INSERT INTO users (email, full_name, google_id, auth_provider)
           VALUES ($1, $2, $3, 'google')
           RETURNING *`,
          [email, name, googleId]
        );
      }
    }

    const user = result.rows[0];
    const token = generateToken(user);

    res.json({
      message: 'Google login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ message: 'Server error during Google login' });
  }
});

// ========================================
// GET /api/auth/me (Protected)
// ========================================
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, full_name, phone, role, auth_provider, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      authProvider: user.auth_provider,
      createdAt: user.created_at,
    });
  } catch (err) {
    console.error('Get me error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
