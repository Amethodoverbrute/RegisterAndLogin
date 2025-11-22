const jwt = require('jsonwebtoken');
require('dotenv').config();

// JWT认证中间件
const auth = (req, res, next) => {
  try {
    // 从请求头获取token
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        code: 401,
        message: '未提供认证令牌，请先登录'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 将用户信息保存到请求对象中
    req.user = decoded;
    
    next();
  } catch (error) {
    // token无效或过期
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 401,
        message: '登录已过期，请重新登录'
      });
    }
    
    return res.status(401).json({
      code: 401,
      message: '无效的认证令牌'
    });
  }
};

// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN
    }
  );
};

module.exports = {
  auth,
  generateToken
};