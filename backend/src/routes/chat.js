const express = require('express');
const router = express.Router();
const conversationService = require('../services/conversationService');
const aiService = require('../services/aiService');

// 创建新会话
router.post('/conversations', (req, res) => {
  try {
    const conversation = conversationService.create();
    res.json({ success: true, data: conversation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取会话列表
router.get('/conversations', (req, res) => {
  try {
    const conversations = conversationService.list();
    res.json({ success: true, data: conversations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取单个会话详情（含消息）
router.get('/conversations/:id', (req, res) => {
  try {
    const conversation = conversationService.getById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, error: '会话不存在' });
    }
    const messages = conversationService.getMessages(req.params.id);
    res.json({ success: true, data: { ...conversation, messages } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除会话
router.delete('/conversations/:id', (req, res) => {
  try {
    const deleted = conversationService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: '会话不存在' });
    }
    res.json({ success: true, message: '会话已删除' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 发送消息（核心接口）
router.post('/chat', async (req, res) => {
  try {
    const { conversationId, message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, error: '消息不能为空' });
    }

    // 确保会话存在
    let convId = conversationId;
    if (!convId) {
      const conv = conversationService.create();
      convId = conv.id;
    } else {
      const conv = conversationService.getById(convId);
      if (!conv) {
        return res.status(404).json({ success: false, error: '会话不存在' });
      }
    }

    // 保存用户消息
    conversationService.addMessage(convId, 'user', message.trim());

    // 获取历史对话
    const history = conversationService.getMessages(convId);
    const historyWithoutLast = history.slice(0, -1); // 去掉刚保存的用户消息

    // 调用AI
    const aiResponse = await aiService.chat(historyWithoutLast, message.trim());

    // 保存AI回复
    conversationService.addMessage(convId, 'assistant', aiResponse.content, aiResponse.tokensUsed);

    res.json({
      success: true,
      data: {
        conversationId: convId,
        message: aiResponse.content,
        tokensUsed: aiResponse.tokensUsed,
        knowledgeSources: aiResponse.knowledgeSources || [],
        fallback: aiResponse.fallback || false,
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
