const express = require('express');
const router = express.Router();
const { db } = require('../models/database');
const { v4: uuidv4 } = require('uuid');

// 获取商品列表（支持分类筛选、搜索、排序）
router.get('/', (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 20 } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // 排序
    switch (sort) {
      case 'price_asc': sql += ' ORDER BY price ASC'; break;
      case 'price_desc': sql += ' ORDER BY price DESC'; break;
      case 'sales': sql += ' ORDER BY sales DESC'; break;
      case 'rating': sql += ' ORDER BY rating DESC'; break;
      default: sql += ' ORDER BY sales DESC, rating DESC'; break;
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const products = db.prepare(sql).all(...params);

    // 总数
    let countSql = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const countParams = [];
    if (category) {
      countSql += ' AND category = ?';
      countParams.push(category);
    }
    if (search) {
      countSql += ' AND (name LIKE ? OR description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }
    const total = db.prepare(countSql).get(...countParams)?.total || 0;

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取商品分类
router.get('/categories', (req, res) => {
  try {
    const categories = db.prepare(
      'SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC'
    ).all();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取单个商品详情
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: '商品不存在' });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
