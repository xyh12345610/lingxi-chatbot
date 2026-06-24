const express = require('express');
const router = express.Router();
const knowledgeService = require('../services/knowledgeService');

// 获取所有知识库条目
router.get('/', (req, res) => {
  try {
    const { limit = 100, offset = 0, category } = req.query;
    
    let data;
    if (category) {
      data = knowledgeService.getByCategory(category);
    } else {
      data = knowledgeService.getAll(parseInt(limit), parseInt(offset));
    }
    
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取分类列表
router.get('/categories', (req, res) => {
  try {
    const categories = knowledgeService.getCategories();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取知识库统计
router.get('/stats', (req, res) => {
  try {
    const stats = knowledgeService.getStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加知识条目
router.post('/', (req, res) => {
  try {
    const { category, question, answer, keywords, priority } = req.body;
    
    if (!category || !question || !answer) {
      return res.status(400).json({ 
        success: false, 
        error: '分类、问题和答案不能为空' 
      });
    }

    const item = knowledgeService.add({ category, question, answer, keywords, priority });
    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 更新知识条目
router.put('/:id', (req, res) => {
  try {
    const { category, question, answer, keywords, priority } = req.body;
    const updated = knowledgeService.update(req.params.id, { 
      category, question, answer, keywords, priority 
    });
    
    if (!updated) {
      return res.status(404).json({ success: false, error: '条目不存在' });
    }
    
    res.json({ success: true, message: '更新成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除知识条目
router.delete('/:id', (req, res) => {
  try {
    const deleted = knowledgeService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: '条目不存在' });
    }
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 批量导入
router.post('/batch', (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: '导入数据不能为空' });
    }
    
    const count = knowledgeService.batchImport(items);
    res.json({ success: true, data: { imported: count } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
