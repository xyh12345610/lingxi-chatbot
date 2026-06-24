const express = require('express');
const router = express.Router();
const { db } = require('../models/database');
const { v4: uuidv4 } = require('uuid');

// 获取购物车列表（含商品信息）
router.get('/', (req, res) => {
  try {
    const userId = req.query.userId || 'guest';
    const items = db.prepare(`
      SELECT c.id, c.quantity, c.created_at,
             p.id as product_id, p.name, p.price, p.image, p.stock, p.category
      FROM cart_items c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
      ORDER BY c.created_at DESC
    `).all(userId);

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      data: {
        items,
        totalAmount: Math.round(totalAmount * 100) / 100,
        totalCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加到购物车
router.post('/', (req, res) => {
  try {
    const { productId, quantity = 1, userId = 'guest' } = req.body;

    // 检查商品是否存在且有库存
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) {
      return res.status(404).json({ success: false, error: '商品不存在' });
    }

    // 检查是否已在购物车中
    const existing = db.prepare(
      'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?'
    ).get(userId, productId);

    if (existing) {
      const newQty = existing.quantity + quantity;
      if (newQty > product.stock) {
        return res.status(400).json({ success: false, error: '库存不足' });
      }
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
      res.json({ success: true, message: '购物车已更新', data: { id: existing.id, quantity: newQty } });
    } else {
      const id = uuidv4();
      db.prepare(
        'INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)'
      ).run(id, userId, productId, quantity);
      res.json({ success: true, message: '已添加到购物车', data: { id, quantity } });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 更新购物车商品数量
router.put('/:id', (req, res) => {
  try {
    const { quantity } = req.body;
    const item = db.prepare('SELECT * FROM cart_items WHERE id = ?').get(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, error: '购物车条目不存在' });
    }

    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
      return res.json({ success: true, message: '已从购物车移除' });
    }

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    if (quantity > product.stock) {
      return res.status(400).json({ success: false, error: '库存不足' });
    }

    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, req.params.id);
    res.json({ success: true, message: '数量已更新', data: { quantity } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除购物车商品
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: '购物车条目不存在' });
    }
    res.json({ success: true, message: '已从购物车移除' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 清空购物车
router.delete('/', (req, res) => {
  try {
    const userId = req.query.userId || 'guest';
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
    res.json({ success: true, message: '购物车已清空' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
