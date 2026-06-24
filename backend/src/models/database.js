const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', '..', 'data', 'chatbot.db');

let SQL = null;
let dbInstance = null;

// ============================================================
// 内部辅助函数
// ============================================================
function saveToDisk() {
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbPath, buffer);
  } catch (e) {
    console.error('数据库保存失败:', e.message);
  }
}

function all(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function get(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  let result = undefined;
  if (stmt.step()) {
    result = stmt.getAsObject();
  }
  stmt.free();
  return result;
}

function run(sql, params = []) {
  dbInstance.run(sql, params);
  saveToDisk();
  return { changes: dbInstance.getRowsModified() };
}

// ============================================================
// Statement 包装类（兼容 better-sqlite3 API）
// ============================================================
class Statement {
  constructor(sql) {
    this.sql = sql;
  }

  all(...params) {
    saveToDisk();
    return all(this.sql, params);
  }

  get(...params) {
    saveToDisk();
    return get(this.sql, params);
  }

  run(...params) {
    return run(this.sql, params);
  }
}

// ============================================================
// db 对象（兼容 better-sqlite3 API）
// ============================================================
const db = {
  prepare(sql) {
    return new Statement(sql);
  },

  exec(sql) {
    dbInstance.run(sql);
    saveToDisk();
  },

  transaction(fn) {
    return (...args) => {
      const result = fn(...args);
      saveToDisk();
      return result;
    };
  },

  pragma() {
    // sql.js 不需要 WAL 模式设置
  }
};

// ============================================================
// 初始化数据库
// ============================================================
async function initDatabase() {
  SQL = await initSqlJs();

  // 加载已有数据库或创建新库
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  // 创建表结构
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      title TEXT DEFAULT '新对话',
      user_id TEXT DEFAULT 'guest',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      tokens_used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS knowledge_base (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      keywords TEXT,
      priority INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_knowledge_category ON knowledge_base(category);
    CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      original_price REAL,
      image TEXT,
      category TEXT NOT NULL,
      stock INTEGER DEFAULT 0,
      sales INTEGER DEFAULT 0,
      rating REAL DEFAULT 5.0,
      specs TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      user_id TEXT DEFAULT 'guest',
      product_id TEXT NOT NULL,
      quantity INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);
  `);

  saveToDisk();
  console.log('数据库初始化完成 (sql.js WASM)');
}

module.exports = { db, initDatabase };
