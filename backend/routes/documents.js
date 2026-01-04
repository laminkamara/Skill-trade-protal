const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Get worker documents
router.get('/worker/:workerId', async (req, res) => {
  try {
    const { workerId } = req.params;

    const documents = await query(
      'SELECT * FROM worker_documents WHERE worker_id = ? ORDER BY uploaded_at DESC',
      [workerId]
    );

    res.json({
      success: true,
      documents: documents.map(doc => ({
        id: doc.id,
        name: doc.document_name,
        type: doc.document_type,
        url: doc.file_url,
        uploadedAt: doc.uploaded_at,
        date: doc.uploaded_at.toISOString().split('T')[0]
      }))
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch documents'
    });
  }
});

// Upload document (placeholder - implement file upload)
router.post('/worker/:workerId', async (req, res) => {
  try {
    const { workerId } = req.params;
    const { documentName, documentType, fileUrl } = req.body;

    if (!documentName || !fileUrl) {
      return res.status(400).json({
        success: false,
        error: 'Document name and file URL are required'
      });
    }

    await query(
      'INSERT INTO worker_documents (worker_id, document_name, document_type, file_url) VALUES (?, ?, ?, ?)',
      [workerId, documentName, documentType || 'document', fileUrl]
    );

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully'
    });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload document'
    });
  }
});

module.exports = router;

