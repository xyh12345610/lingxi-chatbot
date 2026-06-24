const { db } = require('../models/database');
const { v4: uuidv4 } = require('uuid');

class ConversationService {
  // 创建新会话
  create(userId = 'guest') {
    const id = uuidv4();
    db.prepare(
      'INSERT INTO conversations (id, user_id) VALUES (?, ?)'
    ).run(id, userId);
    return { id, title: '新对话', userId, createdAt: new Date().toISOString() };
  }

  // 获取会话列表
  list(userId = 'guest', limit = 50) {
    return db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
      FROM conversations c
      WHERE c.user_id = ?
      ORDER BY c.updated_at DESC
      LIMIT ?
    `).all(userId, limit);
  }

  // 获取单个会话
  getById(id) {
    return db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);
  }

  // 更新会话标题
  updateTitle(id, title) {
    db.prepare(
      'UPDATE conversations SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(title, id);
  }

  // 删除会话
  delete(id) {
    const result = db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
    return result.changes > 0;
  }

  // 获取会话消息
  getMessages(conversationId) {
    return db.prepare(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
    ).all(conversationId);
  }

  // 添加消息
  addMessage(conversationId, role, content, tokensUsed = 0) {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, tokens_used)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, conversationId, role, content, tokensUsed);

    // 更新会话时间
    db.prepare(
      'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(conversationId);

    // 自动设置会话标题（使用第一条用户消息）
    if (role === 'user') {
      const msgCount = db.prepare(
        'SELECT COUNT(*) as count FROM messages WHERE conversation_id = ? AND role = ?'
      ).get(conversationId, 'user');
      
      if (msgCount.count === 1) {
        const title = content.length > 20 ? content.substring(0, 20) + '...' : content;
        this.updateTitle(conversationId, title);
      }
    }

    return { id, conversationId, role, content };
  }
}

module.exports = new ConversationService();
