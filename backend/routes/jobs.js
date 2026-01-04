const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { notifyJobCompleted } = require('../utils/smsService');

// Get all jobs for a worker
router.get('/worker/:workerId', async (req, res) => {
  try {
    const { workerId } = req.params;
    const { status } = req.query;

    let sql = `
      SELECT j.*, u.name as customer_name
      FROM jobs j
      LEFT JOIN users u ON j.customer_id = u.id
      WHERE j.worker_id = ?
    `;
    const params = [workerId];

    if (status && status !== 'all') {
      sql += ' AND j.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY j.date DESC, j.created_at DESC';

    const jobs = await query(sql, params);

    res.json({
      success: true,
      jobs: jobs.map(job => ({
        id: job.id,
        requestId: job.request_id,
        customerId: job.customer_id,
        customerName: job.customer_name,
        serviceType: job.service_type,
        date: job.date,
        location: job.location,
        status: job.status
      }))
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs'
    });
  }
});

// Complete job
router.put('/:jobId/complete', async (req, res) => {
  try {
    const { jobId } = req.params;

    // Get job details
    const jobs = await query('SELECT * FROM jobs WHERE id = ?', [jobId]);
    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    const job = jobs[0];

    // Get customer and worker details for notification
    const customers = await query('SELECT id, name, phone FROM users WHERE id = ?', [job.customer_id]);
    const workers = await query('SELECT id, name, phone FROM users WHERE id = ?', [job.worker_id]);
    const customer = customers.length > 0 ? customers[0] : null;
    const worker = workers.length > 0 ? workers[0] : null;

    // Get request details
    const requests = await query('SELECT service_type FROM requests WHERE id = ?', [job.request_id]);
    const request = requests.length > 0 ? requests[0] : null;

    // Update job status
    await query('UPDATE jobs SET status = ? WHERE id = ?', ['completed', jobId]);

    // Update request status
    await query('UPDATE requests SET status = ? WHERE id = ?', ['completed', job.request_id]);

    // Update worker stats
    await query(
      'UPDATE users SET jobs_completed = jobs_completed + 1 WHERE id = ?',
      [job.worker_id]
    );

    // Send SMS notification to customer (non-blocking)
    try {
      if (customer && customer.phone && worker && request) {
        await notifyJobCompleted(customer, worker, request);
      }
    } catch (smsError) {
      console.error('SMS notification error (non-blocking):', smsError);
      // Don't fail the request if SMS fails
    }

    res.json({
      success: true,
      message: 'Job marked as completed'
    });
  } catch (error) {
    console.error('Complete job error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete job'
    });
  }
});

module.exports = router;

