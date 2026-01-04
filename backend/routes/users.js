const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const users = await query(
      'SELECT id, name, email, phone, role, avatar, notifications, language, status, verification, experience, rating, review_count, jobs_assigned, jobs_completed, location, portfolio_link, profile_complete FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const user = users[0];

    // Get worker skills if worker
    if (user.role === 'worker') {
      const skills = await query(
        'SELECT skill_name FROM worker_skills WHERE worker_id = ?',
        [userId]
      );
      user.skills = skills.map(s => s.skill_name);
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user'
    });
  }
});

// Update user profile
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const updates = req.body;

    // Build update query dynamically
    const allowedFields = ['name', 'email', 'phone', 'avatar', 'notifications', 'language', 'experience', 'location', 'portfolio_link', 'profile_complete'];
    const updateFields = [];
    const updateValues = [];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        updateValues.push(updates[field]);
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update'
      });
    }

    updateValues.push(userId);

    await query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Update skills if provided
    if (updates.skills && Array.isArray(updates.skills)) {
      // Delete existing skills
      await query('DELETE FROM worker_skills WHERE worker_id = ?', [userId]);
      
      // Insert new skills
      for (const skill of updates.skills) {
        await query(
          'INSERT INTO worker_skills (worker_id, skill_name) VALUES (?, ?)',
          [userId, skill]
        );
      }
    }

    // If profile_complete is set to true, ensure verification is set to Pending (for both workers and customers)
    if (updates.profile_complete === true) {
      const userCheck = await query('SELECT role FROM users WHERE id = ?', [userId]);
      if (userCheck.length > 0) {
        const role = userCheck[0].role;
        if (role === 'worker') {
          await query(
            'UPDATE users SET verification = ?, status = ? WHERE id = ?',
            ['Pending', 'Pending', userId]
          );
        } else if (role === 'customer') {
          await query(
            'UPDATE users SET verification = ? WHERE id = ?',
            ['Pending', userId]
          );
        }
      }
    }

    // Get updated user
    const users = await query(
      'SELECT id, name, email, phone, role, avatar, notifications, language, status, verification, experience, rating, review_count, jobs_assigned, jobs_completed, location, portfolio_link, profile_complete FROM users WHERE id = ?',
      [userId]
    );

    const user = users[0];

    // Get skills if worker
    if (user.role === 'worker') {
      const skills = await query(
        'SELECT skill_name FROM worker_skills WHERE worker_id = ?',
        [userId]
      );
      user.skills = skills.map(s => s.skill_name);
    }

    res.json({
      success: true,
      user: {
        ...user,
        profileComplete: user.profile_complete !== false,
        portfolioLink: user.portfolio_link || null
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user'
    });
  }
});

// Get worker reviews
router.get('/:userId/reviews', async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user is a worker
    const users = await query('SELECT role FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (users[0].role !== 'worker') {
      return res.status(400).json({
        success: false,
        error: 'Reviews are only available for workers'
      });
    }

    const reviews = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.name as customer_name, u.avatar as customer_avatar,
              req.service_type, req.date as request_date
       FROM reviews r
       JOIN users u ON r.customer_id = u.id
       JOIN requests req ON r.request_id = req.id
       WHERE r.worker_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      reviews: reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        date: review.created_at.toISOString().split('T')[0],
        reviewerName: review.customer_name,
        reviewerAvatar: review.customer_avatar,
        serviceType: review.service_type,
        requestDate: review.request_date
      }))
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews'
    });
  }
});

// Change password
router.post('/:userId/change-password', async (req, res) => {
  try {
    const { userId } = req.params;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Current password and new password are required'
      });
    }

    // Get user
    const users = await query('SELECT password FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Verify current password
    const user = users[0];
    const isTestUser = ['jane.doe@example.com', 'alex.t@example.com', 'admin@skilltradeportal.com'].includes(userId);
    let passwordValid = false;

    if (isTestUser) {
      // For test users, skip password check (in production, always verify)
      passwordValid = true;
    } else {
      passwordValid = await bcrypt.compare(currentPassword, user.password);
    }

    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to change password'
    });
  }
});

module.exports = router;

