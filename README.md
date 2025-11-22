# 用户注册与登录系统

这是一个完整的用户注册与登录系统，包含前后端分离架构设计，实现了用户注册、登录、身份验证和用户信息管理等核心功能。

## 项目功能

- **用户注册**：新用户可以通过邮箱/用户名和密码创建账户
- **用户登录**：已注册用户可以使用凭据登录系统
- **身份验证**：基于JWT的用户身份验证机制
- **用户信息管理**：获取和更新用户个人资料
- **前后端分离**：前端Vue应用与后端Node.js API完全分离

## 项目架构

### 前端架构
- **框架**：Vue.js (基于Vite构建工具)
- **状态管理**：Vuex
- **路由**：Vue Router
- **UI组件库**：Element Plus
- **HTTP客户端**：Axios（用于API请求）

### 后端架构
- **运行环境**：Node.js
- **Web框架**：Express
- **数据库**：关系型数据库（通过Sequelize ORM操作）
- **身份验证**：JWT (JSON Web Token)
- **中间件**：自定义身份验证中间件

## 项目结构

```
RegisterAndLogin/
├── backend/               # 后端Node.js应用
│   ├── app.js            # 应用入口文件
│   ├── config/           # 配置文件目录
│   ├── controllers/      # 控制器（处理业务逻辑）
│   ├── middleware/       # 中间件（如身份验证）
│   ├── models/           # 数据模型定义
│   ├── routes/           # 路由定义
│   └── package.json      # 后端依赖配置
├── frontend/             # 前端Vue.js应用
│   ├── src/              # 源代码目录
│   │   ├── assets/       # 静态资源
│   │   ├── components/   # Vue组件
│   │   ├── router/       # 路由配置
│   │   ├── store/        # Vuex状态管理
│   │   ├── utils/        # 工具函数（如API请求封装）
│   │   ├── views/        # 页面视图组件
│   │   ├── App.vue       # 根组件
│   │   └── main.js       # 前端入口文件
│   ├── public/           # 公共静态资源
│   └── package.json      # 前端依赖配置
├── .gitignore            # Git忽略文件
├── db.sql                # 数据库初始化脚本
└── 用户注册与登录demo.md  # 项目文档
```

## 快速开始

### 环境要求

- Node.js (v14+)
- npm (v6+) 或 yarn
- 关系型数据库（MySQL/PostgreSQL等）

### 后端安装与运行

1. 进入后端目录
```bash
cd backend
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
创建 `.env` 文件，配置以下信息：
```
# 数据库连接信息
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=register_login_db

# JWT密钥
JWT_SECRET=your_jwt_secret_key

# 服务器配置
PORT=3000
```

4. 初始化数据库
执行 `db.sql` 脚本创建必要的数据表结构

5. 启动后端服务
```bash
node app.js
```
后端服务将运行在 http://localhost:3000

### 前端安装与运行

1. 进入前端目录
```bash
cd frontend
```

2. 安装依赖
```bash
npm install
```

3. 配置API基础URL
在 `src/utils/api.js` 中配置后端API地址

4. 启动前端开发服务器
```bash
npm run dev
```
前端服务将运行在 http://localhost:5173

## API接口

### 用户相关接口

#### 注册
- **方法**: POST
- **路径**: `/api/users/register`
- **请求体**: `{"email": "user@example.com", "password": "password123", "username": "username"}`
- **响应**: 成功时返回用户信息和令牌

#### 登录
- **方法**: POST
- **路径**: `/api/users/login`
- **请求体**: `{"email": "user@example.com", "password": "password123"}`
- **响应**: 成功时返回用户信息和令牌

#### 获取当前用户信息
- **方法**: GET
- **路径**: `/api/users/me`
- **认证**: 需要JWT令牌
- **响应**: 返回当前登录用户的详细信息

#### 更新用户信息
- **方法**: PUT
- **路径**: `/api/users/me`
- **认证**: 需要JWT令牌
- **请求体**: `{"username": "newUsername", "email": "newemail@example.com"}`
- **响应**: 返回更新后的用户信息

## 安全性考虑

- 密码存储使用bcrypt加密
- 使用JWT进行身份验证
- 实施请求验证和错误处理
- 避免敏感信息泄露

## 许可证

本项目仅供学习和参考使用。

## 开发说明

### 添加新功能
1. 后端：在routes中定义新路由，controllers中实现业务逻辑，models中定义数据结构
2. 前端：创建新的组件和视图，配置路由，实现状态管理和API调用

### 测试
- 后端API可以使用Postman或其他API测试工具进行测试
- 前端可以通过Vue开发服务器进行本地测试

### 部署
- 后端可以部署到Node.js支持的任何平台（如Heroku、AWS、Vercel等）
- 前端可以构建为静态文件并部署到任何静态文件服务器或CDN