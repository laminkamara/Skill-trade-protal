const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Find user by email (include profile_complete and portfolio_link)
    const users = await query(
      'SELECT id, name, email, password, phone, role, avatar, notifications, language, status, verification, experience, rating, review_count, jobs_assigned, jobs_completed, location, portfolio_link, profile_complete, created_at, updated_at FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = users[0];

    // For test users, check plain password (in production, always use bcrypt)
    const isTestUser = ['jane.doe@example.com', 'alex.t@example.com', 'admin@skilltradeportal.com'].includes(email.toLowerCase());
    let passwordValid = false;

    if (isTestUser) {
      // Test credentials: customer123, worker123, admin123
      const testPasswords = {
        'jane.doe@example.com': 'customer123',
        'alex.t@example.com': 'worker123',
        'admin@skilltradeportal.com': 'admin123'
      };
      passwordValid = password === testPasswords[email.toLowerCase()];
    } else {
      // For other users, use bcrypt
      passwordValid = await bcrypt.compare(password, user.password);
    }

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Include profile_complete and portfolio_link in response
    res.json({
      success: true,
      user: {
        ...userWithoutPassword,
        profileComplete: user.profile_complete !== false, // Default to true if null
        portfolioLink: user.portfolio_link || null
      },
      role: user.role
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, phone, password, role } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        error: 'All required fields must be provided'
      });
    }

    // Check if user already exists
    const existingUsers = await query(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate user ID
    const userId = `${role.charAt(0)}${Date.now()}`;

    // Insert user
    await query(
      `INSERT INTO users (id, name, email, password, phone, role, status, verification) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        fullName,
        email.toLowerCase().trim(),
        hashedPassword,
        phone || null,
        role,
        role === 'worker' ? 'Pending' : 'Active',
        role === 'worker' ? 'Pending' : null
      ]
    );

    // If worker, add default fields
    if (role === 'worker') {
      await query(
        'UPDATE users SET experience = ?, rating = 0, review_count = 0, jobs_assigned = 0, jobs_completed = 0 WHERE id = ?',
        ['', userId]
      );
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      userId
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed'
    });
  }
});

// Forgot Password (placeholder - implement email service)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    // Check if user exists
    const users = await query(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (users.length === 0) {
      // Don't reveal if user exists for security
      return res.json({
        success: true,
        message: 'If the email exists, a password reset link has been sent'
      });
    }

    // TODO: Implement email service to send reset link
    res.json({
      success: true,
      message: 'Password reset link sent to email'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process request'
    });
  }
});

module.exports = router;

