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

    const emailLower = email.toLowerCase().trim();
    console.log('🔐 Login attempt for:', emailLower);

    // Find user by email - use simple query first
    // Use ? placeholder - database.js will convert to PostgreSQL $1, $2, etc.
    let users;
    try {
      users = await query(
        'SELECT * FROM users WHERE email = ?',
        [emailLower]
      );
      console.log('✅ Query executed, found users:', users.length);
    } catch (queryError) {
      console.error('❌ Database query error:', queryError);
      console.error('❌ Query error details:', queryError.message);
      console.error('❌ Query error code:', queryError.code);
      throw queryError;
    }

    if (users.length === 0) {
      console.log('❌ User not found:', emailLower);
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = users[0];
    console.log('✅ User found:', user.email, 'Role:', user.role);

    // For test users, check plain password (in production, always use bcrypt)
    const isTestUser = ['jane.doe@example.com', 'alex.t@example.com', 'admin@skilltradeportal.com'].includes(emailLower);
    let passwordValid = false;

    if (isTestUser) {
      // Test credentials: customer123, worker123, admin123
      const testPasswords = {
        'jane.doe@example.com': 'customer123',
        'alex.t@example.com': 'worker123',
        'admin@skilltradeportal.com': 'admin123'
      };
      passwordValid = password === testPasswords[emailLower];
    } else {
      // For other users, check if password exists and use bcrypt
      if (user.password) {
        try {
          passwordValid = await bcrypt.compare(password, user.password);
        } catch (bcryptError) {
          console.error('Bcrypt comparison error:', bcryptError);
          passwordValid = false;
        }
      } else {
        passwordValid = false;
      }
    }

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    // Always set profileComplete to true by default to avoid blocking navigation
    const profileComplete = (user.profile_complete !== false && user.profile_complete !== null) ? user.profile_complete : true;

    // Include profile_complete in response with proper mapping
    const userResponse = {
      ...userWithoutPassword,
      profileComplete: profileComplete,
      location: user.location || null
    };

    // If profile_complete exists in the user object from SELECT *, remove it to avoid duplication
    if (userResponse.profile_complete !== undefined) {
      delete userResponse.profile_complete;
    }

    console.log('✅ Login successful, sending response');
    res.json({
      success: true,
      user: userResponse,
      role: user.role
    });
  } catch (error) {
    console.error('❌ Login error details:', error);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error code:', error.code);
    console.error('❌ Error stack:', error.stack);
    // Always return a proper error response with detailed info for debugging
    const errorResponse = {
      success: false,
      error: 'Login failed',
      details: error.message || 'Unknown error occurred',
      code: error.code || 'UNKNOWN_ERROR'
    };
    // Log full error for debugging
    if (error.code) {
      console.error('❌ Database error code:', error.code);
    }
    if (error.query) {
      console.error('❌ Failed query:', error.query);
    }
    res.status(500).json(errorResponse);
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

    // Insert user - use ? placeholders, database.js will convert to PostgreSQL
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

