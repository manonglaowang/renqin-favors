# 人情往来统计系统

基于Next.js 14 + PostgreSQL (Neon)的人情往来随礼统计系统。

## 功能
- 多账户支持（我、老婆）
- 记录管理：联系人、电话、金额、事件类型、日期、备注
- 事件类型：结婚、生子、乔迁、升学、丧葬、生日、节日、其他
- 修改/删除记录
- 统计分析：总收支、按类型统计、按联系人统计

## 本地开发

```bash
npm install
npm run dev
```

访问 http://localhost:3000

首次登录时输入用户名密码会自动创建账户。

## 部署到Vercel

### 步骤1: 创建Neon数据库
1. 访问 https://neon.tech
2. 注册账号并创建新项目
3. 复制数据库连接字符串（格式：postgresql://user:pass@host/db）

### 步骤2: 部署到Vercel
1. 推送代码到GitHub
2. 访问 https://vercel.com
3. 导入GitHub仓库
4. 在Environment Variables中添加：
   - `DATABASE_URL` = 你的Neon连接字符串
   - `NEXTAUTH_SECRET` = 任意随机字符串
   - `NEXTAUTH_URL` = https://你的项目名.vercel.app
5. 点击部署

### 步骤3: 运行数据库迁移
部署完成后，在Vercel项目控制台：
1. 打开Functions -> 你的函数
2. 或者本地运行：`npx prisma migrate deploy`（需要DATABASE_URL）

或者在Neon的SQL编辑器中手动创建表：

```sql
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Record" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "phone" TEXT,
    "type" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "direction" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "remark" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "Record_userId_idx" ON "Record"("userId");
```

## 环境变量说明

- `DATABASE_URL` - Neon PostgreSQL连接字符串
- `NEXTAUTH_SECRET` - 会话加密密钥（可用 `openssl rand -base64 32` 生成）
- `NEXTAUTH_URL` - 生产环境URL
