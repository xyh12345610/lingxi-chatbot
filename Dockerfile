FROM node:20-alpine

# 安装构建依赖（better-sqlite3需要python和编译工具）
RUN apk add --no-cache python3 make g++

WORKDIR /app

# 复制依赖文件
COPY backend/package*.json backend/
RUN cd backend && npm install --production

# 复制前端（使用已有构建产物）
COPY frontend/dist/ frontend/dist/

# 复制源码
COPY backend/ backend/

# 创建数据目录
RUN mkdir -p backend/data

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "backend/src/index.js"]
