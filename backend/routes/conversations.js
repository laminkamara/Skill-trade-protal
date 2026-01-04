const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Get conversations for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user role
    const users = await query('SELECT role FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const userRole = users[0].role;
    let sql, params;

    if (userRole === 'customer') {
      sql = `
        SELECT c.*, 
               u.name as participant_name,
               u.avatar as participant_avatar,
               r.id as request_id
        FROM conversations c
        LEFT JOIN users u ON c.worker_id = u.id
        LEFT JOIN requests r ON c.request_id = r.id
        WHERE c.customer_id = ?
        ORDER BY c.last_message_time DESC
      `;
      params = [userId];
    } else if (userRole === 'worker') {
      sql = `
        SELECT c.*, 
               u.name as participant_name,
               u.avatar as participant_avatar,
               r.id as request_id
        FROM conversations c
        LEFT JOIN users u ON c.customer_id = u.id
        LEFT JOIN requests r ON c.request_id = r.id
        WHERE c.worker_id = ?
        ORDER BY c.last_message_time DESC
      `;
      params = [userId];
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid user role'
      });
    }

    const conversations = await query(sql, params);

    res.json({
      success: true,
      conversations: conversations.map(conv => ({
        id: conv.id,
        participantName: conv.participant_name,
        participantAvatar: conv.participant_avatar,
        lastMessage: conv.last_message,
        time: conv.last_message_time ? new Date(conv.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        unread: conv.unread_count || 0,
        requestId: conv.request_id,
        customerId: userRole === 'customer' ? userId : conv.customer_id,
        workerId: userRole === 'worker' ? userId : conv.worker_id
      }))
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch conversations'
    });
  }
});

// Get or create conversation
router.post('/get-or-create', async (req, res) => {
  try {
    const { customerId, workerId, requestId } = req.body;

    if (!customerId || !workerId) {
      return res.status(400).json({
        success: false,
        error: 'Customer ID and Worker ID are required'
      });
    }

    // Check if conversation exists
    let conversations = await query(
      'SELECT * FROM conversations WHERE customer_id = ? AND worker_id = ?',
      [customerId, workerId]
    );

    let conversation;

    if (conversations.length > 0) {
      conversation = conversations[0];
    } else {
      // Create new conversation
      const conversationId = `conv${Date.now()}`;
      await query(
        `INSERT INTO conversations (id, customer_id, worker_id, request_id, last_message, last_message_time, unread_count)
         VALUES (?, ?, ?, ?, '', NOW(), 0)`,
        [conversationId, customerId, workerId, requestId || null]
      );

      conversations = await query('SELECT * FROM conversations WHERE id = ?', [conversationId]);
      conversation = conversations[0];
    }

    // Get participant info
    const participantId = conversation.customer_id === customerId ? conversation.worker_id : conversation.customer_id;
    const participants = await query('SELECT name, avatar FROM users WHERE id = ?', [participantId]);
    const participant = participants[0];

    res.json({
      success: true,
      conversation: {
        id: conversation.id,
        participantName: participant.name,
        participantAvatar: participant.avatar,
        lastMessage: conversation.last_message,
        time: conversation.last_message_time ? new Date(conversation.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        unread: conversation.unread_count || 0,
        requestId: conversation.request_id,
        customerId: conversation.customer_id,
        workerId: conversation.worker_id
      }
    });
  } catch (error) {
    console.error('Get or create conversation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get or create conversation'
    });
  }
});

module.exports = router;

