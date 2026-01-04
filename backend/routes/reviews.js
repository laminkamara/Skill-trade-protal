const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Get reviews for a worker
router.get('/worker/:workerId', async (req, res) => {
  try {
    const { workerId } = req.params;

    // Get all reviews for this worker with customer information
    const reviews = await query(
      `SELECT r.*, 
              u.name as reviewer_name,
              u.avatar as reviewer_avatar,
              req.service_type
       FROM reviews r
       LEFT JOIN users u ON r.customer_id = u.id
       LEFT JOIN requests req ON r.request_id = req.id
       WHERE r.worker_id = ?
       ORDER BY r.created_at DESC`,
      [workerId]
    );

    res.json({
      success: true,
      reviews: reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        reviewerName: review.reviewer_name,
        reviewerAvatar: review.reviewer_avatar,
        serviceType: review.service_type,
        date: review.created_at ? new Date(review.created_at).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        }) : ''
      }))
    });
  } catch (error) {
    console.error('Get worker reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews'
    });
  }
});

// Get reviews for a customer (reviews they gave)
router.get('/customer/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;

    const reviews = await query(
      `SELECT r.*, 
              u.name as worker_name,
              u.avatar as worker_avatar,
              req.service_type
       FROM reviews r
       LEFT JOIN users u ON r.worker_id = u.id
       LEFT JOIN requests req ON r.request_id = req.id
       WHERE r.customer_id = ?
       ORDER BY r.created_at DESC`,
      [customerId]
    );

    res.json({
      success: true,
      reviews: reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        workerName: review.worker_name,
        workerAvatar: review.worker_avatar,
        serviceType: review.service_type,
        date: review.created_at ? new Date(review.created_at).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        }) : ''
      }))
    });
  } catch (error) {
    console.error('Get customer reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch reviews'
    });
  }
});

module.exports = router;

