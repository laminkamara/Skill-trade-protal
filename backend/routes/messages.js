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

    if (!conversationId || !senderId || !messageText) {
      return res.status(400).json({
        success: false,
        error: 'Required fields are missing (conversationId, senderId, messageText)'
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

    // If receiverId is not provided, get it from the conversation
    let finalReceiverId = receiverId;
    if (!finalReceiverId) {
      const conversations = await query(
        'SELECT customer_id, worker_id FROM conversations WHERE id = ?',
        [conversationId]
      );
      
      if (conversations.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Conversation not found'
        });
      }
      
      const conversation = conversations[0];
      // Determine receiver based on sender
      if (conversation.customer_id === senderId) {
        finalReceiverId = conversation.worker_id;
      } else if (conversation.worker_id === senderId) {
        finalReceiverId = conversation.customer_id;
      } else {
        return res.status(400).json({
          success: false,
          error: 'Sender is not part of this conversation'
        });
      }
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
        finalReceiverId,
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

    // Get the created message with full details
    const createdMessages = await query(
      `SELECT m.*, 
              u1.name as sender_name,
              u2.name as receiver_name
       FROM messages m
       LEFT JOIN users u1 ON m.sender_id = u1.id
       LEFT JOIN users u2 ON m.receiver_id = u2.id
       WHERE m.id = ?`,
      [messageId]
    );

    const createdMessage = createdMessages[0];

    // Emit real-time message to all users in the conversation room
    const io = req.app.get('io');
    if (io) {
      const messageData = {
        id: createdMessage.id,
        conversationId: conversationId,
        text: createdMessage.message_text,
        time: createdMessage.created_at,
        isFromWorker: createdMessage.is_from_worker,
        messageType: createdMessage.message_type || 'text',
        fileUrl: createdMessage.file_url,
        fileName: createdMessage.file_name,
        senderId: createdMessage.sender_id,
        receiverId: createdMessage.receiver_id,
        isRead: createdMessage.is_read
      };

      // Emit to all sockets in the conversation room (using conversation: prefix as per server.js)
      io.to(`conversation:${conversationId}`).emit('new-message', messageData);
      // Also emit to user rooms for conversation updates
      io.to(finalReceiverId).emit('new-conversation-update', { 
        conversationId, 
        lastMessage: messageText, 
        lastMessageTime: new Date().toISOString() 
      });
      io.to(senderId).emit('new-conversation-update', { 
        conversationId, 
        lastMessage: messageText, 
        lastMessageTime: new Date().toISOString() 
      });
      console.log(`📨 Emitted new message to conversation ${conversationId}`);
    }

    res.status(201).json({
      success: true,
      messageId,
      message: 'Message sent successfully',
      messageData: {
        id: createdMessage.id,
        text: createdMessage.message_text,
        time: createdMessage.created_at,
        isFromWorker: createdMessage.is_from_worker,
        messageType: createdMessage.message_type || 'text',
        fileUrl: createdMessage.file_url,
        fileName: createdMessage.file_name
      }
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

