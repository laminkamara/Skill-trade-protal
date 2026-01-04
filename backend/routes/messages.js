const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Get messages for a conversation
router.get('/conversation/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await query(
      `SELECT m.*, 
              u1.name as sender_name,
              u2.name as receiver_name
       FROM messages m
       LEFT JOIN users u1 ON m.sender_id = u1.id
       LEFT JOIN users u2 ON m.receiver_id = u2.id
       WHERE m.conversation_id = ?
       ORDER BY m.created_at ASC`,
      [conversationId]
    );

    res.json({
      success: true,
      messages: messages.map(msg => ({
        id: msg.id,
        text: msg.message_text,
        time: msg.created_at,
        isFromWorker: msg.is_from_worker,
        messageType: msg.message_type,
        fileUrl: msg.file_url,
        fileName: msg.file_name,
        isRead: msg.is_read
      }))
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch messages'
    });
  }
});

// Send message
router.post('/', async (req, res) => {
  try {
    const { conversationId, senderId, receiverId, messageText, messageType, fileUrl, fileName } = req.body;

    if (!conversationId || !senderId || !receiverId || !messageText) {
      return res.status(400).json({
        success: false,
        error: 'Required fields are missing'
      });
    }

    // Get sender role to determine isFromWorker
    const senders = await query('SELECT role FROM users WHERE id = ?', [senderId]);
    if (senders.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Sender not found'
      });
    }

    const isFromWorker = senders[0].role === 'worker';
    const messageId = `msg${Date.now()}`;

    // Insert message
    await query(
      `INSERT INTO messages (id, conversation_id, sender_id, receiver_id, message_text, message_type, file_url, file_name, is_from_worker, is_read)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
      [
        messageId,
        conversationId,
        senderId,
        receiverId,
        messageText,
        messageType || 'text',
        fileUrl || null,
        fileName || null,
        isFromWorker
      ]
    );

    // Update conversation
    await query(
      `UPDATE conversations 
       SET last_message = ?, 
           last_message_time = NOW(),
           unread_count = CASE WHEN ? = FALSE THEN unread_count + 1 ELSE unread_count END
       WHERE id = ?`,
      [messageText, isFromWorker, conversationId]
    );

    res.status(201).json({
      success: true,
      messageId,
      message: 'Message sent successfully'
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send message'
    });
  }
});

// Mark messages as read
router.put('/conversation/:conversationId/read', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;

    // Mark messages as read
    await query(
      'UPDATE messages SET is_read = TRUE WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE',
      [conversationId, userId]
    );

    // Reset unread count
    await query(
      'UPDATE conversations SET unread_count = 0 WHERE id = ?',
      [conversationId]
    );

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark messages read error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to mark messages as read'
    });
  }
});

module.exports = router;

