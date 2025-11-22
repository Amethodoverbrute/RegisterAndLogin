# 用户注册与登录系统

## 项目概述

这是一个基于 Vue3 + Node.js + MySQL 的用户注册与登录演示系统，实现了完整的用户认证功能，包括用户注册、登录、个人信息管理以及密码修改等核心功能。系统采用前后端分离架构，提供了安全、高效的用户身份验证机制。



## 技术栈

### 前端技术栈
- **Vue 3**: 采用最新的Composition API进行开发
- **Vue Router**: 实现前端路由管理和导航
- **Vuex**: 进行全局状态管理
- **Element Plus**: UI组件库，提供美观的用户界面
- **Fetch API**: 用于与后端进行HTTP通信

### 后端技术栈
- **Node.js**: JavaScript运行环境
- **Express**: Web应用框架
- **MySQL**: 关系型数据库
- **Sequelize**: ORM框架，用于数据库操作
- **JWT**: JSON Web Token，实现无状态认证
- **bcryptjs**: 用于密码加密和验证
- **express-validator**: 用于请求数据验证
- **CORS**: 处理跨域请求



## 项目结构

### 后端结构
```
backend/
├── app.js                  # 应用入口文件
├── config/                 # 配置相关
├── controllers/            # 控制器
│   └── userController.js   # 用户相关控制器
├── middleware/             # 中间件
│   └── auth.js             # 认证中间件
├── models/                 # 数据模型
│   ├── User.js             # 用户模型
│   └── index.js            # 模型索引
├── routes/                 # 路由
│   └── userRoutes.js       # 用户相关路由
├── package.json            # 项目依赖
└── .env                    # 环境变量配置
```



### 前端结构

```
frontend/
├── public/                 # 静态资源
├── src/
│   ├── assets/             # 资源文件
│   ├── components/         # 组件
│   ├── router/             # 路由配置
│   ├── store/              # Vuex状态管理
│   ├── utils/              # 工具函数
│   │   └── api.js          # API请求封装
│   ├── views/              # 页面视图
│   │   ├── Home.vue        # 首页
│   │   ├── Login.vue       # 登录页
│   │   ├── Register.vue    # 注册页
│   │   └── Profile.vue     # 个人资料页
│   ├── App.vue             # 根组件
│   ├── main.js             # 应用入口
│   └── style.css           # 全局样式
└── package.json            # 项目依赖
```



## 核心功能特性

### 1. 用户注册
- 支持用户名、密码、邮箱、手机号、昵称等信息注册
- 密码安全加密存储
- 表单验证和数据校验
- 用户名和邮箱唯一性检查



### 2. 用户登录

- 用户名密码验证
- JWT令牌生成和管理
- 登录状态保持
- 回车键登录支持
- 记住登录状态



### 3. 用户信息管理

- 查看个人信息
- 更新个人资料（邮箱、手机号、昵称、头像）
- 修改密码
- 安全登出



### 4. 安全特性

- 密码使用bcrypt加密存储
- JWT认证机制
- 路由权限控制
- 输入验证和数据清洗



## 系统架构

### 前端架构
- **单页应用(SPA)**: 采用Vue 3构建单页应用，提供流畅的用户体验
- **状态管理**: 使用Vuex进行全局状态管理，集中处理用户信息和登录状态
- **路由控制**: Vue Router负责页面导航，实现权限控制和页面跳转
- **组件化**: 基于Element Plus组件库构建UI，保证界面一致性和美观



### 后端架构

- **RESTful API**: 实现RESTful风格的API接口
- **MVC模式**: 采用控制器-模型-视图架构
- **中间件机制**: 使用Express中间件处理认证、错误等横切关注点
- **数据库操作**: 通过Sequelize ORM框架进行数据库交互
- **错误处理**: 完善的错误捕获和统一处理机制



## API接口设计

### 用户相关接口

#### 注册接口
- **URL**: `/api/users/register`
- **方法**: `POST`
- **参数**:
  - `username`: 用户名 (3-50个字符)
  - `password`: 密码 (6-50个字符)
  - `email`: 邮箱
  - `phone`: 手机号 (可选)
  - `nickname`: 昵称 (可选)
- **响应**: 用户信息和JWT令牌



#### 登录接口

- **URL**: `/api/users/login`
- **方法**: `POST`
- **参数**:
  - `username`: 用户名
  - `password`: 密码
- **响应**: 用户信息和JWT令牌



#### 获取用户信息

- **URL**: `/api/users/me`
- **方法**: `GET`
- **认证**: 需要JWT令牌
- **响应**: 当前登录用户信息



#### 更新用户信息

- **URL**: `/api/users/me`
- **方法**: `PUT`
- **认证**: 需要JWT令牌
- **参数**: 邮箱、手机号、昵称、头像等 (可选)
- **响应**: 更新后的用户信息



#### 修改密码

- **URL**: `/api/users/password`
- **方法**: `PUT`
- **认证**: 需要JWT令牌
- **参数**:
  - `oldPassword`: 原密码
  - `newPassword`: 新密码 (6-50个字符)
- **响应**: 操作结果



## 核心代码实现

### 后端用户认证

#### JWT认证中间件
```javascript
const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  try {
    // 从请求头获取token
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: '未提供认证令牌，请先登录' });
    }
    
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 将用户信息保存到请求对象中
    req.user = decoded;
    
    next();
  } catch (error) {
    // token无效或过期
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: '登录已过期，请重新登录' });
    }
    
    return res.status(401).json({ message: '无效的认证令牌' });
  }
};
```



#### 用户模型设计

```javascript
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  username: { 
    type: DataTypes.STRING(50), 
    allowNull: false, 
    unique: true,
    validate: { 
      notEmpty: { msg: '用户名不能为空' },
      len: { args: [3, 50], msg: '用户名长度必须在3-50个字符之间' }
    }
  },
  password: { 
    type: DataTypes.STRING(255), 
    allowNull: false,
    // 密码不返回给客户端
    get() { return undefined; }
  },
  // 其他字段...
}, {
  hooks: {
    // 保存前加密密码
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(String(user.password), 10);
      }
    },
    beforeUpdate: async (user) => {
      // 密码更新处理...
    }
  }
});

// 验证密码方法
User.prototype.validatePassword = async function(password) {
  const storedHash = this.getDataValue('password');
  return await bcrypt.compare(password, storedHash);
};
```



### 前端状态管理

#### Vuex Store用户模块
```javascript
const store = createStore({
  state: {
    userInfo: null,
    isLoggedIn: false,
    loading: false,
    error: null
  },
  
  mutations: {
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo;
      state.isLoggedIn = true;
    },
    CLEAR_USER_INFO(state) {
      state.userInfo = null;
      state.isLoggedIn = false;
    },
    // 其他mutations...
  },
  
  actions: {
    // 登录
    async login({ commit }, credentials) {
      try {
        commit('SET_LOADING', true);
        const response = await userApi.login(credentials);
        
        const token = response.token;
        const userInfo = response.data;
        
        // 保存token和用户信息
        localStorage.setItem('token', token);
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
        
        commit('SET_USER_INFO', userInfo);
        return response;
      } catch (error) {
        // 错误处理...
      }
    },
    
    // 登出
    logout({ commit }) {
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      commit('CLEAR_USER_INFO');
    },
    
    // 其他actions...
  }
});
```



#### 登录页面实现

```vue
<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { ElMessage } from 'element-plus';

const router = useRouter();
const store = useStore();

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
});

// 提交登录
const handleLogin = async () => {
  try {
    // 表单验证
    await loginFormRef.value.validate();
    
    // 提交登录请求
    await store.dispatch('login', loginForm);
    
    ElMessage.success('登录成功');
    router.push('/');
  } catch (error) {
    ElMessage.error(error.message || '登录失败');
  }
};
</script>

<template>
  <el-form ref="loginFormRef" :model="loginForm" :rules="rules">
    <!-- 表单内容 -->
    <el-form-item label="用户名" prop="username">
      <el-input v-model="loginForm.username" placeholder="请输入用户名" />
    </el-form-item>
    
    <el-form-item label="密码" prop="password">
      <el-input 
        v-model="loginForm.password" 
        type="password" 
        placeholder="请输入密码"
        @keyup.enter="handleLogin" 
      />
    </el-form-item>
    
    <el-button type="primary" @click="handleLogin">登录</el-button>
  </el-form>
</template>
```



## 数据安全措施

1. **密码加密**: 使用bcrypt算法对密码进行哈希加密存储，防止密码泄露
2. **JWT认证**: 使用JSON Web Token进行身份验证，避免传统的session管理问题
3. **输入验证**: 前后端双重验证，确保数据合法性
4. **HTTPS传输**: 建议在生产环境使用HTTPS协议加密传输数据
5. **CORS配置**: 严格配置跨域请求策略，提高安全性
6. **错误处理**: 统一的错误处理机制，避免敏感信息泄露



## 部署与运行说明

### 环境要求
- Node.js 14+
- MySQL 5.7+



### 后端部署

1. 安装依赖: `npm install`
2. 配置环境变量: 复制`.env.example`为`.env`并填写配置
3. 启动服务: `node app.js` 或 `npm start`



### 前端部署

1. 安装依赖: `npm install`
2. 开发环境启动: `npm run dev`
3. 构建生产版本: `npm run build`
4. 部署构建产物到Web服务器







## 总结

本项目实现了一个功能完整、安全可靠的用户注册与登录系统，采用现代Web技术栈构建。系统具有良好的扩展性，可以根据需求进一步增加功能，如邮箱验证、密码找回、社交账号登录等。通过前后端分离架构，实现了关注点分离，便于团队协作开发和系统维护。

该系统不仅提供了基础的用户认证功能，还注重用户体验和安全性，是一个可用于实际项目的用户管理基础架构。