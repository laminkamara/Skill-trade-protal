const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const {
  notifyWorkerAssigned,
  notifyCustomerWorkerAssigned,
  notifyWorkerVerification
} = require('../utils/smsService');

// Get all users (for admin)
router.get('/users', async (req, res) => {
  try {
    const { role, status, search } = req.query;

    let sql = `
      SELECT id, name, email, role, status, verification, rating, review_count
      FROM users
      WHERE role != 'admin'
    `;
    const params = [];

    if (role && role !== 'All Roles') {
      sql += ' AND role = ?';
      params.push(role.toLowerCase());
    }

    if (status && status !== 'All Statuses') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    sql += ' ORDER BY created_at DESC';

    const users = await query(sql, params);

    res.json({
      success: true,
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
        status: user.status,
        verification: user.verification,
        rating: user.rating != null ? parseFloat(user.rating) : null,
        reviewCount: user.review_count || 0
      }))
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

// Verify/Approve worker
router.put('/users/:userId/verify', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get worker details before updating
    const workers = await query('SELECT id, name, phone FROM users WHERE id = ?', [userId]);
    if (workers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Worker not found'
      });
    }
    const worker = workers[0];

    await query(
      'UPDATE users SET verification = ?, status = ? WHERE id = ?',
      ['Verified', 'Active', userId]
    );

    // Send SMS notification (non-blocking)
    try {
      if (worker.phone) {
        await notifyWorkerVerification(worker, 'Approved');
      }
    } catch (smsError) {
      console.error('SMS notification error (non-blocking):', smsError);
      // Don't fail the request if SMS fails
    }

    res.json({
      success: true,
      message: 'Worker approved successfully'
    });
  } catch (error) {
    console.error('Verify worker error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to verify worker'
    });
  }
});

// Reject worker
router.put('/users/:userId/reject', async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    // Get worker details before updating
    const workers = await query('SELECT id, name, phone FROM users WHERE id = ?', [userId]);
    if (workers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Worker not found'
      });
    }
    const worker = workers[0];

    await query(
      'UPDATE users SET verification = ?, status = ? WHERE id = ?',
      ['Rejected', 'Blocked', userId]
    );

    // Send SMS notification (non-blocking)
    try {
      if (worker.phone) {
        await notifyWorkerVerification(worker, 'Rejected');
      }
    } catch (smsError) {
      console.error('SMS notification error (non-blocking):', smsError);
      // Don't fail the request if SMS fails
    }

    res.json({
      success: true,
      message: 'Worker rejected successfully'
    });
  } catch (error) {
    console.error('Reject worker error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to reject worker'
    });
  }
});

// Block/Unblock user
router.put('/users/:userId/block', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get current status
    const users = await query('SELECT status FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const newStatus = users[0].status === 'Blocked' ? 'Active' : 'Blocked';

    await query('UPDATE users SET status = ? WHERE id = ?', [newStatus, userId]);

    res.json({
      success: true,
      message: `User ${newStatus === 'Blocked' ? 'blocked' : 'unblocked'} successfully`,
      status: newStatus
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user status'
    });
  }
});

// Get all requests (for admin)
router.get('/requests', async (req, res) => {
  try {
    const { status, search } = req.query;

    let sql = `
      SELECT r.*, 
             u1.name as customer_name,
             u2.name as worker_name,
             sc.name as category_name
      FROM requests r
      LEFT JOIN users u1 ON r.customer_id = u1.id
      LEFT JOIN users u2 ON r.worker_id = u2.id
      LEFT JOIN service_categories sc ON r.category_id = sc.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'All Statuses') {
      sql += ' AND r.status = ?';
      params.push(status.toLowerCase());
    }

    if (search) {
      sql += ' AND (r.service_type LIKE ? OR u1.name LIKE ? OR r.location LIKE ? OR r.description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    sql += ' ORDER BY r.created_at DESC';

    const requests = await query(sql, params);

    res.json({
      success: true,
      requests: requests.map(req => ({
        id: req.id,
        service: req.service_type,
        customer: req.customer_name,
        customerId: req.customer_id,
        location: req.location,
        date: req.date,
        time: req.time,
        description: req.description,
        status: req.status.charAt(0).toUpperCase() + req.status.slice(1),
        workerId: req.worker_id,
        workerName: req.worker_name,
        categoryName: req.category_name
      }))
    });
  } catch (error) {
    console.error('Get admin requests error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch requests'
    });
  }
});

// Assign worker to request
router.post('/requests/:requestId/assign', async (req, res) => {
  try {
    const { requestId } = req.params;
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({
        success: false,
        error: 'Worker ID is required'
      });
    }

    // Get request details
    const requests = await query('SELECT * FROM requests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    const request = requests[0];

    // Get worker details
    const workers = await query('SELECT id, name, phone FROM users WHERE id = ? AND role = ?', [workerId, 'worker']);
    if (workers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Worker not found'
      });
    }
    const worker = workers[0];

    // Get customer details for SMS notification
    const customers = await query('SELECT id, name, phone FROM users WHERE id = ?', [request.customer_id]);
    const customer = customers.length > 0 ? customers[0] : null;

    // Update request
    await query(
      'UPDATE requests SET status = ?, worker_id = ? WHERE id = ?',
      ['assigned', workerId, requestId]
    );

    // Create job
    const jobId = `job${Date.now()}`;
    await query(
      `INSERT INTO jobs (id, request_id, worker_id, customer_id, service_type, date, location, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'assigned')`,
      [jobId, requestId, workerId, request.customer_id, request.service_type, request.date, request.location]
    );

    // Create conversation if it doesn't exist
    const existingConvs = await query(
      'SELECT id FROM conversations WHERE customer_id = ? AND worker_id = ? AND request_id = ?',
      [request.customer_id, workerId, requestId]
    );

    if (existingConvs.length === 0) {
      const conversationId = `conv${Date.now()}`;
      await query(
        `INSERT INTO conversations (id, customer_id, worker_id, request_id, last_message, last_message_time, unread_count)
         VALUES (?, ?, ?, ?, '', NOW(), 0)`,
        [conversationId, request.customer_id, workerId, requestId]
      );
    }

    // Update worker stats
    await query(
      'UPDATE users SET jobs_assigned = jobs_assigned + 1 WHERE id = ?',
      [workerId]
    );

    // Send SMS notifications to both worker and customer (non-blocking)
    // Send them independently so one failure doesn't prevent the other
    const smsPromises = [];
    
    if (worker.phone) {
      smsPromises.push(
        notifyWorkerAssigned(worker, customer, request)
          .catch(error => {
            console.error(`Failed to send SMS to worker ${worker.name} (${worker.id}):`, error);
            return { success: false, error: error.message };
          })
      );
    } else {
      console.warn(`Worker ${worker.name} (${worker.id}) does not have a phone number - skipping SMS`);
    }
    
    if (customer && customer.phone) {
      smsPromises.push(
        notifyCustomerWorkerAssigned(customer, worker, request)
          .catch(error => {
            console.error(`Failed to send SMS to customer ${customer.name} (${customer.id}):`, error);
            return { success: false, error: error.message };
          })
      );
    } else {
      console.warn(`Customer ${customer?.name || 'Unknown'} (${request.customer_id}) does not have a phone number - skipping SMS`);
    }
    
    // Wait for all SMS to complete (but don't fail the request if they fail)
    if (smsPromises.length > 0) {
      Promise.all(smsPromises)
        .then(results => {
          const successCount = results.filter(r => r && r.success).length;
          console.log(`📱 SMS notifications sent: ${successCount}/${smsPromises.length} successful`);
        })
        .catch(error => {
          console.error('Error in SMS notification batch:', error);
        });
    }

    // Return conversation ID so frontend can navigate directly to chat
    const finalConvs = await query(
      'SELECT id FROM conversations WHERE customer_id = ? AND worker_id = ? AND request_id = ?',
      [request.customer_id, workerId, requestId]
    );
    const conversationId = finalConvs.length > 0 ? finalConvs[0].id : null;

    res.json({
      success: true,
      message: 'Worker assigned successfully',
      jobId,
      conversationId, // Include conversation ID for frontend
      customerId: request.customer_id,
      workerId: workerId
    });
  } catch (error) {
    console.error('Assign worker error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to assign worker'
    });
  }
});

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
}

// Helper function to extract coordinates from location string (format: "address|lat,lon" or just address)
function parseLocation(locationString) {
  if (!locationString) return { address: '', lat: null, lon: null };
  
  // Check if location contains coordinates (format: "address|lat,lon")
  if (locationString.includes('|')) {
    const [address, coords] = locationString.split('|');
    if (coords && coords.includes(',')) {
      const [lat, lon] = coords.split(',').map(Number);
      if (!isNaN(lat) && !isNaN(lon)) {
        return { address: address.trim(), lat, lon };
      }
    }
  }
  
  // Try to parse as "lat,lon" directly
  if (locationString.includes(',') && !locationString.includes(' ')) {
    const parts = locationString.split(',');
    if (parts.length === 2) {
      const lat = parseFloat(parts[0]);
      const lon = parseFloat(parts[1]);
      if (!isNaN(lat) && !isNaN(lon)) {
        return { address: '', lat, lon };
      }
    }
  }
  
  return { address: locationString, lat: null, lon: null };
}

// Get available workers (for assignment)
router.get('/workers', async (req, res) => {
  try {
    const { search, categoryId, requestLocation } = req.query;

    let sql = `
      SELECT u.id, u.name, u.avatar, u.rating, u.review_count,
             u.location as worker_location,
             STRING_AGG(DISTINCT ws.skill_name, ',' ORDER BY ws.skill_name) as skills
      FROM users u
      LEFT JOIN worker_skills ws ON u.id = ws.worker_id
      WHERE u.role = ? AND u.status = ? AND u.verification = ?
    `;
    const params = ['worker', 'Active', 'Verified'];

    if (search) {
      sql += ' AND (u.name LIKE ? OR ws.skill_name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    // Filter by category if provided (match skills to category name)
    if (categoryId) {
      // Get category name
      const categories = await query('SELECT name FROM service_categories WHERE id = ?', [categoryId]);
      if (categories.length > 0) {
        const categoryName = categories[0].name;
        sql += ' AND ws.skill_name ILIKE ?';
        params.push(`%${categoryName}%`);
      }
    }

    sql += ' GROUP BY u.id, u.name, u.avatar, u.rating, u.review_count, u.location ORDER BY u.rating DESC, u.name ASC';

    const workers = await query(sql, params);

    // Parse request location if provided
    let requestCoords = null;
    if (requestLocation) {
      const parsed = parseLocation(requestLocation);
      if (parsed.lat !== null && parsed.lon !== null) {
        requestCoords = { lat: parsed.lat, lon: parsed.lon };
      }
    }

    // Calculate distances and add to worker data
    const workersWithDistance = workers.map(worker => {
      let distance = null;
      let distanceText = 'Location not set';
      
      if (requestCoords && worker.worker_location) {
        const workerLocation = parseLocation(worker.worker_location);
        if (workerLocation.lat !== null && workerLocation.lon !== null) {
          distance = calculateDistance(
            requestCoords.lat,
            requestCoords.lon,
            workerLocation.lat,
            workerLocation.lon
          );
          if (distance !== null) {
            if (distance < 1) {
              distanceText = `${Math.round(distance * 1000)}m away`;
            } else {
              distanceText = `${distance.toFixed(1)}km away`;
            }
          }
        } else if (workerLocation.address) {
          distanceText = workerLocation.address;
        }
      } else if (worker.worker_location) {
        const workerLocation = parseLocation(worker.worker_location);
        distanceText = workerLocation.address || 'Location available';
      }

      return {
        id: worker.id,
        name: worker.name,
        avatar: worker.avatar,
        skills: worker.skills ? worker.skills.split(',') : [],
        rating: worker.rating,
        reviewCount: worker.review_count,
        verified: true,
        availability: 'Available',
        location: worker.worker_location || '',
        distance: distance,
        distanceText: distanceText
      };
    });

    // Sort by distance if available, then by rating
    workersWithDistance.sort((a, b) => {
      if (a.distance !== null && b.distance !== null) {
        return a.distance - b.distance;
      }
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      return (b.rating || 0) - (a.rating || 0);
    });

    res.json({
      success: true,
      workers: workersWithDistance
    });
  } catch (error) {
    console.error('Get workers error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch workers'
    });
  }
});

// Get admin stats
router.get('/stats', async (req, res) => {
  try {
    // Always calculate stats in real-time from the database
    const [totalUsers] = await query('SELECT COUNT(*) as count FROM users WHERE role != ?', ['admin']);
    const [pendingRequests] = await query('SELECT COUNT(*) as count FROM requests WHERE status = ?', ['pending']);
    const [activeJobs] = await query('SELECT COUNT(*) as count FROM jobs WHERE status = ?', ['assigned']);
    const [completedJobs] = await query('SELECT COUNT(*) as count FROM jobs WHERE status = ?', ['completed']);
    const [cancelledRequests] = await query('SELECT COUNT(*) as count FROM requests WHERE status = ?', ['cancelled']);

    const adminStats = {
      total_users: totalUsers.count,
      pending_requests: pendingRequests.count,
      active_jobs: activeJobs.count,
      completed_jobs: completedJobs.count,
      cancelled_requests: cancelledRequests.count
    };

    res.json({
      success: true,
      stats: {
        totalUsers: adminStats.total_users,
        pendingRequests: adminStats.pending_requests,
        activeJobs: adminStats.active_jobs,
        completedJobs: adminStats.completed_jobs,
        cancelledRequests: adminStats.cancelled_requests
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats'
    });
  }
});

module.exports = router;

