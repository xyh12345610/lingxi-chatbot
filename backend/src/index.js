require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initDatabase } = require('./models/database');
const seedData = require('./seed');
const chatRoutes = require('./routes/chat');
const knowledgeRoutes = require('./routes/knowledge');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 请求日志
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API路由
app.use('/api', chatRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: '销售售后AI聊天机器人',
    env: NODE_ENV
  });
});

// ============================================================
// 生产模式：服务前端静态文件
// ============================================================
const frontendDistPath = path.join(__dirname, '..', '..', 'frontend', 'dist');

if (NODE_ENV === 'production' || fs.existsSync(frontendDistPath)) {
  console.log(`[静态文件] 服务前端构建产物: ${frontendDistPath}`);

  // 先匹配静态资源（JS/CSS/图片等）
  app.use(express.static(frontendDistPath, {
    maxAge: '1d',
    etag: true,
    lastModified: true
  }));

  // SPA回退：所有非API请求都返回index.html
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ success: false, error: 'API路由不存在' });
    }
    const indexPath = path.join(frontendDistPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(200).json({
        success: true,
        message: '后端服务运行中，前端尚未构建。开发模式下请单独启动前端开发服务器。',
        endpoints: {
          health: '/api/health',
          chat: '/api/chat',
          conversations: '/api/conversations',
          knowledge: '/api/knowledge'
        }
      });
    }
  });
}

// 错误处理
app.use((err, req, res, next) => {
  console.error('未捕获错误:', err);
  res.status(500).json({ success: false, error: '服务器内部错误' });
});

// 启动服务器
async function start() {
  try {
    // 确保data目录存在
    const dataDir = path.join(__dirname, '..', 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // 初始化数据库（异步 - sql.js WASM加载）
    await initDatabase();

    // 初始化种子数据
    seedData();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n========================================`);
      console.log(`  销售售后AI聊天机器人`);
      console.log(`  模式: ${NODE_ENV}`);
      console.log(`  地址: http://0.0.0.0:${PORT}`);
      console.log(`  API: http://0.0.0.0:${PORT}/api`);
      console.log(`  健康检查: http://0.0.0.0:${PORT}/api/health`);
      console.log(`========================================\n`);
    });
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
}

start();
