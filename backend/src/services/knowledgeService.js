const { db } = require('../models/database');
const { v4: uuidv4 } = require('uuid');

class KnowledgeService {
  // 搜索知识库：基于关键词匹配
  searchKnowledge(query) {
    const keywords = query.split(/[\s,，。！？、]+/).filter(k => k.length > 0);
    
    if (keywords.length === 0) return [];

    // 构建模糊搜索条件
    const conditions = keywords.map(() => 
      '(question LIKE ? OR answer LIKE ? OR keywords LIKE ?)'
    ).join(' OR ');
    
    const params = [];
    keywords.forEach(k => {
      params.push(`%${k}%`, `%${k}%`, `%${k}%`);
    });

    const stmt = db.prepare(`
      SELECT * FROM knowledge_base 
      WHERE ${conditions}
      ORDER BY priority DESC, 
        CASE 
          WHEN question LIKE ? THEN 3
          WHEN keywords LIKE ? THEN 2
          ELSE 1
        END DESC
      LIMIT 5
    `);

    const topKeyword = `%${keywords[0]}%`;
    return stmt.all(...params, topKeyword, topKeyword);
  }

  // 获取所有知识库条目
  getAll(limit = 100, offset = 0) {
    return db.prepare(
      'SELECT * FROM knowledge_base ORDER BY category, priority DESC LIMIT ? OFFSET ?'
    ).all(limit, offset);
  }

  // 按分类获取
  getByCategory(category) {
    return db.prepare(
      'SELECT * FROM knowledge_base WHERE category = ? ORDER BY priority DESC'
    ).all(category);
  }

  // 获取所有分类
  getCategories() {
    return db.prepare(
      'SELECT DISTINCT category, COUNT(*) as count FROM knowledge_base GROUP BY category'
    ).all();
  }

  // 添加知识条目
  add(item) {
    const id = uuidv4();
    const stmt = db.prepare(`
      INSERT INTO knowledge_base (id, category, question, answer, keywords, priority)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, item.category, item.question, item.answer, item.keywords || '', item.priority || 0);
    return { id, ...item };
  }

  // 更新知识条目
  update(id, item) {
    const stmt = db.prepare(`
      UPDATE knowledge_base 
      SET category = ?, question = ?, answer = ?, keywords = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(item.category, item.question, item.answer, item.keywords || '', item.priority || 0, id);
    return result.changes > 0;
  }

  // 删除知识条目
  delete(id) {
    const result = db.prepare('DELETE FROM knowledge_base WHERE id = ?').run(id);
    return result.changes > 0;
  }

  // 批量导入
  batchImport(items) {
    const insert = db.prepare(`
      INSERT OR REPLACE INTO knowledge_base (id, category, question, answer, keywords, priority)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const transaction = db.transaction((items) => {
      let count = 0;
      for (const item of items) {
        insert.run(
          item.id || uuidv4(),
          item.category,
          item.question,
          item.answer,
          item.keywords || '',
          item.priority || 0
        );
        count++;
      }
      return count;
    });

    return transaction(items);
  }

  // 获取知识库统计
  getStats() {
    const total = db.prepare('SELECT COUNT(*) as count FROM knowledge_base').get();
    const categories = db.prepare(
      'SELECT category, COUNT(*) as count FROM knowledge_base GROUP BY category'
    ).all();
    return { total: total.count, categories };
  }
}

module.exports = new KnowledgeService();
