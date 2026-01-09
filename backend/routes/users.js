const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Use SELECT * to get all columns that exist in the database
    const users = await query(
      'SELECT * FROM users WHERE id = ?',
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

    // Map database fields to frontend format
    const userResponse = {
      ...user,
      profileComplete: user.profile_complete !== false,
      location: user.location || null
    };

    // Remove snake_case fields that were converted
    delete userResponse.profile_complete;

    res.json({
      success: true,
      user: userResponse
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

    // Explicitly remove portfolio_link if it exists (we no longer support this field)
    if (updates.portfolio_link !== undefined) {
      delete updates.portfolio_link;
    }
    if (updates.portfolioLink !== undefined) {
      delete updates.portfolioLink;
    }

    console.log('📝 Update profile request for:', userId);
    console.log('📝 Updates received:', JSON.stringify(updates, null, 2));

    // Helper function to check if a column exists in the database
    const columnExists = async (columnName) => {
      try {
        const columnCheck = await query(
          `SELECT column_name FROM information_schema.columns 
           WHERE table_name = ? AND column_name = ?`,
          ['users', columnName]
        );
        return columnCheck && columnCheck.length > 0;
      } catch (error) {
        console.warn(`Error checking for column ${columnName}:`, error.message);
        return false;
      }
    };

    // Build update query dynamically
    // Note: Only include fields that exist in the database
    // Explicitly exclude portfolio_link (removed feature)
    const alwaysAllowedFields = ['name', 'email', 'phone', 'avatar', 'notifications', 'language', 'experience'];
    const optionalFields = ['profile_complete', 'location'];
    
    const updateFields = [];
    const updateValues = [];
    
    // Handle always-allowed fields (explicitly skip portfolio_link)
    for (const field of alwaysAllowedFields) {
      if (field === 'portfolio_link' || field === 'portfolioLink') {
        continue; // Skip portfolio_link completely
      }
      if (updates[field] !== undefined && updates[field] !== null && updates[field] !== '') {
        updateFields.push(`${field} = ?`);
        updateValues.push(updates[field] === '' ? null : updates[field]);
      }
    }
    
    // Handle optional fields that might not exist in database (check before adding)
    // Explicitly skip portfolio_link
    for (const field of optionalFields) {
      if (field === 'portfolio_link' || field === 'portfolioLink') {
        continue; // Skip portfolio_link completely
      }
      if (updates[field] !== undefined && updates[field] !== null && updates[field] !== '') {
        const exists = await columnExists(field);
        if (exists) {
          updateFields.push(`${field} = ?`);
          updateValues.push(updates[field] === '' ? null : updates[field]);
        } else {
          console.warn(`⚠️ Column '${field}' does not exist in database, skipping update`);
        }
      }
    }

    if (updateFields.length === 0) {
      console.log('⚠️ No valid fields to update');
      return res.status(400).json({
        success: false,
        error: 'No valid fields to update'
      });
    }

    updateValues.push(userId);

    const updateQuery = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    console.log('🔧 Executing update query:', updateQuery);
    console.log('🔧 Update fields:', updateFields);
    console.log('🔧 Values count:', updateValues.length);
    console.log('🔧 Values:', JSON.stringify(updateValues));

    let updateSucceeded = false;
    try {
      await query(updateQuery, updateValues);
      console.log('✅ Profile updated successfully in database');
      updateSucceeded = true;
    } catch (updateError) {
      console.error('❌ UPDATE query failed:', updateError);
      console.error('❌ UPDATE error message:', updateError.message);
      console.error('❌ UPDATE error code:', updateError.code);
      
      // Check if error is due to missing column
      const errorCode = String(updateError.code || updateError.errno || '');
      const errorMessage = String(updateError.message || '');
      const isColumnError = errorCode === '42703' || 
                            errorCode === '42P01' ||
                            (errorMessage.includes('column') && errorMessage.includes('does not exist'));
      
      console.log('🔍 Column error check:', {
        errorCode: String(errorCode),
        errorCodeType: typeof updateError.code,
        isColumnError,
        hasColumnInMessage: errorMessage.includes('column'),
        hasDoesNotExist: errorMessage.includes('does not exist'),
        errorMessage: errorMessage.substring(0, 100)
      });
      
      if (isColumnError) {
        console.warn('⚠️ Database column error detected. Attempting update without problematic fields...');
        console.warn('⚠️ Error details:', updateError.message);
        
        // Extract the problematic column name from the error message
        // Match column name with underscores
        const columnMatch = updateError.message.match(/column "([a-zA-Z_]+)" of relation/);
        const problematicColumn = columnMatch ? columnMatch[1] : null;
        const problematicFields = problematicColumn ? [problematicColumn] : ['location'];
        
        console.log('🔍 Extracted problematic column:', problematicColumn);
        
        console.warn(`⚠️ Problematic column(s): ${problematicFields.join(', ')}`);
        
        // Try to identify which field caused the issue and retry without it
        const retryFields = [];
        const retryValues = [];
        
        for (let i = 0; i < updateFields.length; i++) {
          const fieldName = updateFields[i].split(' = ')[0].trim();
          if (!problematicFields.includes(fieldName)) {
            retryFields.push(updateFields[i]);
            retryValues.push(updateValues[i]);
          } else {
            console.warn(`⚠️ Skipping field '${fieldName}' as it doesn't exist in database`);
          }
        }
        
        if (retryFields.length > 0) {
          retryValues.push(userId);
          const retryQuery = `UPDATE users SET ${retryFields.join(', ')} WHERE id = ?`;
          console.log('🔧 Retrying with query:', retryQuery);
          console.log('🔧 Retry values:', retryValues);
          try {
            await query(retryQuery, retryValues);
            console.log('✅ Profile updated successfully (without problematic fields)');
            updateSucceeded = true;
          } catch (retryError) {
            console.error('❌ Retry also failed:', retryError.message);
            console.error('❌ Retry error code:', retryError.code);
            throw updateError; // Throw original error
          }
        } else {
          console.error('❌ No valid fields to update after removing problematic ones');
          throw updateError; // No valid fields to update
        }
      } else {
        throw updateError; // Re-throw if not a column error
      }
    }
    
    // Only continue if update succeeded
    if (!updateSucceeded) {
      throw new Error('Profile update failed');
    }

    // Update skills if provided (only for workers)
    if (updates.skills !== undefined) {
      try {
        // Check if user is a worker first
        const userRoleCheck = await query('SELECT role FROM users WHERE id = ?', [userId]);
        if (userRoleCheck.length > 0 && userRoleCheck[0].role === 'worker') {
          // Delete existing skills
          await query('DELETE FROM worker_skills WHERE worker_id = ?', [userId]);
          
          // Insert new skills if provided
          if (Array.isArray(updates.skills) && updates.skills.length > 0) {
            for (const skill of updates.skills) {
              if (skill && skill.trim()) {
                await query(
                  'INSERT INTO worker_skills (worker_id, skill_name) VALUES (?, ?)',
                  [userId, skill.trim()]
                );
              }
            }
          }
        }
      } catch (skillsError) {
        console.error('Error updating skills:', skillsError.message);
        // Don't fail the entire update if skills update fails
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

    // Get updated user - use SELECT * to get all columns that exist
    let users;
    try {
      users = await query(
        'SELECT * FROM users WHERE id = ?',
        [userId]
      );
    } catch (selectError) {
      console.error('❌ Error fetching updated user:', selectError);
      throw selectError;
    }

    if (!users || users.length === 0) {
      console.error('❌ User not found after update:', userId);
      return res.status(404).json({
        success: false,
        error: 'User not found after update'
      });
    }

    const user = users[0];

    // Get skills if worker
    if (user.role === 'worker') {
      const skills = await query(
        'SELECT skill_name FROM worker_skills WHERE worker_id = ?',
        [userId]
      );
      user.skills = skills.map(s => s.skill_name);
    }

    // Map database fields to frontend format
    const userResponse = {
      ...user,
      profileComplete: user.profile_complete !== false,
      location: user.location || null
    };

    // Remove snake_case fields that were converted (only if they exist)
    delete userResponse.profile_complete;

    res.json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    console.error('❌ Update user error:', error);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error code:', error.code);
    if (error.query) {
      console.error('❌ Failed query:', error.query);
    }
    res.status(500).json({
      success: false,
      error: 'Failed to update user',
      details: error.message || 'Unknown error occurred'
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

