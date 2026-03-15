# 部署指南

## 环境要求

- Docker 20.10+
- Docker Compose 2.0+
- （可选）Node.js 18+ 用于本地开发

## 快速部署

### 1. 克隆项目

```bash
git clone <repository-url>
cd code-origami
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env 文件，设置安全的 JWT_SECRET
vim .env
```

### 3. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 4. 访问应用

- 前端页面: http://localhost
- 后端 API: http://localhost:3000/api
- 健康检查: http://localhost:3000/api/health

## 生产环境部署

### 1. 修改配置

编辑 `.env` 文件：

```env
JWT_SECRET=your-very-secure-random-string-at-least-32-characters
ALLOWED_ORIGINS=https://your-domain.com
```

### 2. 配置 HTTPS（推荐）

使用反向代理（如 Nginx、Caddy）配置 SSL 证书：

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. 数据备份

SQLite 数据库文件位于 Docker 卷中，定期备份：

```bash
# 导出数据库
docker-compose exec server sqlite3 /app/data/database.sqlite ".backup /app/data/backup.db"

# 复制到宿主机
docker cp <container-id>:/app/data/backup.db ./backup-$(date +%Y%m%d).db
```

## 本地开发

### 前端

```bash
cd client
npm install
npm run dev
```

### 后端

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev
npm run seed  # 初始化种子数据
npm run dev
```

### 运行测试

```bash
# 前端测试
cd client
npm run test

# 后端测试
cd server
npm run test
```

## 常见问题

### 1. 端口被占用

修改 `docker-compose.yml` 中的端口映射：

```yaml
services:
  client:
    ports:
      - "8080:80"  # 使用 8080 端口
  server:
    ports:
      - "3001:3000"  # 使用 3001 端口
```

### 2. 数据库迁移

```bash
# 进入容器执行迁移
docker-compose exec server npx prisma migrate deploy
```

### 3. 重置数据库

```bash
# 警告：这将删除所有数据
docker-compose down -v
docker-compose up -d --build
```

### 4. 查看容器日志

```bash
# 查看所有日志
docker-compose logs

# 查看特定服务日志
docker-compose logs server
docker-compose logs client

# 实时查看日志
docker-compose logs -f server
```

## 性能优化建议

1. **启用 Gzip 压缩**：已在 nginx.conf 中配置
2. **静态资源缓存**：考虑添加 CDN
3. **数据库索引**：已在 schema.prisma 中配置
4. **健康检查**：已配置 Docker 健康检查

## 安全建议

1. 修改默认 JWT_SECRET
2. 配置 HTTPS
3. 定期更新依赖
4. 限制 API 访问频率（已配置 rate limit）
5. 定期备份数据库
