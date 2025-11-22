const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { Sequelize } = require('sequelize');

// 加载环境变量
require('dotenv').config();

// 创建Express应用实例
const app = express();
const PORT = process.env.PORT || 3000;

// 配置中间件
app.use(cors({
  origin: 'http://localhost:5173', // 前端应用的URL
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 初始化数据库（先创建数据库）
const initDatabase = async () => {
  try {
    console.log('开始初始化数据库...');
    console.log(`数据库配置: host=${process.env.DB_HOST}, user=${process.env.DB_USER}, port=${process.env.DB_PORT}`);
    
    // 首先使用默认连接（不指定数据库）
    console.log('尝试创建MySQL连接...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
      connectTimeout: 10000 // 设置连接超时
    });
    
    // 创建数据库（如果不存在）
    console.log(`尝试创建数据库: ${process.env.DB_NAME}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    await connection.end();
    console.log('数据库创建成功或已存在');
    
    // 创建Sequelize实例
    console.log('创建Sequelize实例...');
    const sequelize = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        port: process.env.DB_PORT,
        define: {
          charset: 'utf8mb4',
          collate: 'utf8mb4_unicode_ci'
        },
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000
        },
        logging: process.env.NODE_ENV === 'development' ? console.log : false // 开启SQL日志
      }
    );
    
    // 测试数据库连接
    console.log('测试Sequelize数据库连接...');
    await sequelize.authenticate();
    console.log('数据库连接成功');
    
    // 初始化模型
    console.log('初始化User模型...');
    const User = require('./models/User')(sequelize);
    
    // 同步数据库模型
    console.log('开始同步数据库模型...');
    await sequelize.sync({ 
      alter: process.env.NODE_ENV === 'development',
      force: false // 确保不会强制删除表
    });
    console.log('数据库模型同步完成');
    
    return { sequelize, User };
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
    console.error('错误详情:', error.stack);
    throw error;
  }
};

// 启动服务器
async function startServer() {
  try {
    console.log('开始启动服务器...');
    console.log(`端口配置: ${PORT}`);
    
    // 初始化数据库
    const { sequelize, User } = await initDatabase();
    
    // 将User模型和sequelize实例附加到app上，供路由和控制器使用
    app.set('models', { User });
    app.set('sequelize', sequelize);
    
    // 加载路由
    console.log('加载路由...');
    const userRoutes = require('./routes/userRoutes');
    
    // 健康检查路由
    app.get('/health', (req, res) => {
      res.status(200).json({
        code: 200,
        message: '服务运行正常'
      });
    });
    
    // 使用路由
    app.use('/api/users', userRoutes);
    
    // 未找到路由处理
    app.use((req, res) => {
      console.warn(`未找到路由: ${req.method} ${req.path}`);
      res.status(404).json({
        code: 404,
        message: '请求的接口不存在',
        path: req.path,
        method: req.method
      });
    });
    
    // 错误处理中间件
    app.use((err, req, res, next) => {
      console.error('服务器错误:', err.message);
      console.error('错误堆栈:', err.stack);
      console.error('请求路径:', req.path);
      console.error('请求方法:', req.method);
      
      // 根据错误类型设置状态码
      let statusCode = 500;
      let errorMessage = '服务器内部错误';
      
      // 处理常见错误类型
      if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        errorMessage = '请求参数验证失败';
      } else if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409;
        errorMessage = '资源已存在，请检查输入';
      } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        statusCode = 401;
        errorMessage = '认证失败，请重新登录';
      }
      
      res.status(statusCode).json({
        code: statusCode,
        message: err.message || errorMessage,
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
        stack: process.env.NODE_ENV === 'development' ? err.stack.split('\n') : undefined,
        timestamp: new Date().toISOString()
      });
    });
    
    // 启动服务器
    const server = app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
    
    // 优雅关闭处理
    const shutdown = async () => {
      console.log('服务器正在关闭...');
      try {
        // 关闭数据库连接
        if (sequelize) {
          await sequelize.close();
          console.log('数据库连接已关闭');
        }
        // 关闭服务器
        server.close(() => {
          console.log('服务器已关闭');
          process.exit(0);
        });
      } catch (shutdownError) {
        console.error('关闭过程中发生错误:', shutdownError.message);
        process.exit(1);
      }
    };
    
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    
    return server;
  } catch (error) {
    console.error('启动服务器失败:', error.message);
    console.error('错误堆栈:', error.stack);
    process.exit(1);
  }
}

// 启动服务器
startServer();