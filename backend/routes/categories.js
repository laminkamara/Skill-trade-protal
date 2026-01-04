const express = require('express');
const router = express.Router();
const { query } = require('../config/database');

// Get all service categories
router.get('/', async (req, res) => {
  try {
    const categories = await query(
      'SELECT * FROM service_categories ORDER BY name ASC'
    );

    res.json({
      success: true,
      categories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon
      }))
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories'
    });
  }
});

// Admin: Create new service category
router.post('/', async (req, res) => {
  try {
    const { name, icon } = req.body;

    if (!name || !icon) {
      return res.status(400).json({
        success: false,
        error: 'Name and icon are required'
      });
    }

    // Generate ID from name (lowercase, replace spaces with underscores)
    const id = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    // Check if category already exists
    const existing = await query('SELECT id FROM service_categories WHERE id = $1 OR name = $2', [id, name]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Category with this name already exists'
      });
    }

    await query(
      'INSERT INTO service_categories (id, name, icon) VALUES ($1, $2, $3)',
      [id, name, icon]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: { id, name, icon }
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create category'
    });
  }
});

// Admin: Update service category
router.put('/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, icon } = req.body;

    if (!name || !icon) {
      return res.status(400).json({
        success: false,
        error: 'Name and icon are required'
      });
    }

    // Check if category exists
    const existing = await query('SELECT id FROM service_categories WHERE id = $1', [categoryId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // Check if name is being changed and conflicts with another category
    const nameConflict = await query('SELECT id FROM service_categories WHERE name = $1 AND id != $2', [name, categoryId]);
    if (nameConflict.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Another category with this name already exists'
      });
    }

    await query(
      'UPDATE service_categories SET name = $1, icon = $2 WHERE id = $3',
      [name, icon, categoryId]
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      category: { id: categoryId, name, icon }
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update category'
    });
  }
});

// Admin: Delete service category
router.delete('/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Check if category exists
    const existing = await query('SELECT id FROM service_categories WHERE id = $1', [categoryId]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // Check if category is being used by any requests
    const requests = await query('SELECT id FROM requests WHERE category_id = $1 LIMIT 1', [categoryId]);
    if (requests.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete category that is being used by requests'
      });
    }

    await query('DELETE FROM service_categories WHERE id = $1', [categoryId]);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete category'
    });
  }
});

module.exports = router;

