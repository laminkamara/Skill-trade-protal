const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { notifyAdminNewRequest } = require('../utils/smsService');

// Get all requests for a customer
router.get('/customer/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    const { status } = req.query;

    let sql = `
      SELECT r.*, 
             u1.name as customer_name,
             u2.name as worker_name,
             sc.name as category_name
      FROM requests r
      LEFT JOIN users u1 ON r.customer_id = u1.id
      LEFT JOIN users u2 ON r.worker_id = u2.id
      LEFT JOIN service_categories sc ON r.category_id = sc.id
      WHERE r.customer_id = ?
    `;
    const params = [customerId];

    if (status && status !== 'all') {
      sql += ' AND r.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY r.created_at DESC';

    const requests = await query(sql, params);

    res.json({
      success: true,
      requests: requests.map(req => ({
        id: req.id,
        serviceType: req.service_type,
        category: req.category_id,
        categoryName: req.category_name,
        date: req.date,
        time: req.time,
        location: req.location,
        description: req.description,
        status: req.status,
        customerId: req.customer_id,
        customerName: req.customer_name,
        workerId: req.worker_id,
        workerName: req.worker_name,
        rating: req.rating,
        comment: req.comment,
        ratedAt: req.rated_at
      }))
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch requests'
    });
  }
});

// Create new request
router.post('/', async (req, res) => {
  try {
    const { customerId, serviceType, categoryId, date, time, location, description } = req.body;

    if (!customerId || !serviceType || !date || !time || !location) {
      return res.status(400).json({
        success: false,
        error: 'Required fields are missing'
      });
    }

    const requestId = `req${Date.now()}`;

    // Get customer details for notification
    const customers = await query('SELECT id, name, phone FROM users WHERE id = ?', [customerId]);
    const customer = customers.length > 0 ? customers[0] : null;

    await query(
      `INSERT INTO requests (id, customer_id, service_type, category_id, date, time, location, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [requestId, customerId, serviceType, categoryId || null, date, time, location, description || null]
    );

    // Create request object for notification
    const request = {
      id: requestId,
      service_type: serviceType,
      date,
      time,
      location
    };

    // Send SMS notification to admin (non-blocking)
    try {
      if (customer) {
        // Get first admin user
        const admins = await query('SELECT id, name, phone FROM users WHERE role = ? LIMIT 1', ['admin']);
        if (admins.length > 0 && admins[0].phone) {
          await notifyAdminNewRequest(admins[0], customer, request);
        }
      }
    } catch (smsError) {
      console.error('SMS notification error (non-blocking):', smsError);
      // Don't fail the request if SMS fails
    }

    res.status(201).json({
      success: true,
      requestId,
      message: 'Request created successfully'
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create request'
    });
  }
});

// Cancel request
router.put('/:requestId/cancel', async (req, res) => {
  try {
    const { requestId } = req.params;

    // Check if request exists and can be cancelled
    const requests = await query('SELECT status FROM requests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    if (requests[0].status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed request'
      });
    }

    // Update request status
    await query('UPDATE requests SET status = ? WHERE id = ?', ['cancelled', requestId]);

    // Cancel associated job if exists
    await query('UPDATE jobs SET status = ? WHERE request_id = ?', ['cancelled', requestId]);

    res.json({
      success: true,
      message: 'Request cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel request'
    });
  }
});

// Submit rating
router.post('/:requestId/rating', async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        error: 'Rating must be between 1 and 5'
      });
    }

    // Get request details
    const requests = await query('SELECT worker_id, customer_id FROM requests WHERE id = ?', [requestId]);
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Request not found'
      });
    }

    const request = requests[0];
    if (!request.worker_id) {
      return res.status(400).json({
        success: false,
        error: 'Request must have an assigned worker'
      });
    }

    // Update request with rating
    await query(
      'UPDATE requests SET rating = ?, comment = ?, rated_at = NOW() WHERE id = ?',
      [rating, comment || null, requestId]
    );

    // Create review
    await query(
      'INSERT INTO reviews (request_id, worker_id, customer_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [requestId, request.worker_id, request.customer_id, rating, comment || null]
    );

    // Update worker's average rating
    const reviews = await query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE worker_id = ?',
      [request.worker_id]
    );

    if (reviews.length > 0) {
      const avgRating = parseFloat(reviews[0].avg_rating).toFixed(2);
      const reviewCount = reviews[0].count;

      await query(
        'UPDATE users SET rating = ?, review_count = ? WHERE id = ?',
        [avgRating, reviewCount, request.worker_id]
      );
    }

    res.json({
      success: true,
      message: 'Rating submitted successfully'
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit rating'
    });
  }
});

module.exports = router;

