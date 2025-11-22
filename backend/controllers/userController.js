const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { generateToken } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// 用户注册
const register = async (req, res) => {
  try {
    // 从app中获取User模型
    const { User } = req.app.get('models');
    
    // 验证请求数据
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('验证错误详情:', errors.array());
      console.log('请求体数据:', req.body);
      return res.status(400).json({
        code: 400,
        message: '数据验证失败',
        errors: errors.array(),
        requestData: req.body
      });
    }

    const { username, password, email, phone, nickname } = req.body;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({
      where: { [Op.or]: [{ username }, { email }] }
    });

    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名或邮箱已被注册'
      });
    }

    // 手动哈希密码，确保安全存储
    console.log('Before hashing - password length:', password.length);
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('After hashing - hash length:', hashedPassword.length);
    
    // 创建新用户
    const user = await User.create({
      username,
      password: hashedPassword,
      email,
      phone,
      nickname
    });

    // 暂时移除角色分配功能，简化注册流程

    // 生成token
    const token = generateToken(user);

    res.status(201).json({
      code: 201,
      message: '注册成功',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        nickname: user.nickname,
        token
      }
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({
      code: 500,
      message: '注册失败，请稍后重试',
      error: error.message
    });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    // 从app中获取User模型
    const { User } = req.app.get('models');
    
    // 验证请求数据
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        code: 400,
        message: '数据验证失败',
        errors: errors.array()
      });
    }

    const { username, password } = req.body;

    // 查找用户
    console.log('Login attempt for username:', username);
    const user = await User.findOne({
      where: { username }
    });

    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }
    
    console.log('User found:', user.id, user.username, user.email);

    // 检查用户状态
    if (user.status === 0) {
      console.log('User account disabled:', username);
      return res.status(403).json({
        code: 403,
        message: '账号已被禁用'
      });
    }

    // 验证密码
    const isMatch = await user.validatePassword(password);
    console.log('Password validation result:', isMatch);
    if (!isMatch) {
      return res.status(401).json({
        code: 401,
        message: '用户名或密码错误'
      });
    }

    // 更新最后登录时间
    await user.update({ last_login_at: new Date() });

    // 生成token
    const token = generateToken(user);

    // 简化处理，暂时不返回角色信息
    const roles = ['user'];

    res.status(200).json({
      code: 200,
      message: '登录成功',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        roles,
        token
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({
      code: 500,
      message: '登录失败，请稍后重试',
      error: error.message
    });
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    // 从app中获取User模型
    const { User } = req.app.get('models');
    
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }

    // 简化处理，暂时不返回角色信息
    const roles = ['user'];

    res.status(200).json({
      code: 200,
      message: '获取用户信息成功',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        created_at: user.created_at,
        last_login_at: user.last_login_at,
        roles
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取用户信息失败，请稍后重试',
      error: error.message
    });
  }
};

// 更新用户信息
const updateUser = async (req, res) => {
  try {
    // 从app中获取User模型
    const { User } = req.app.get('models');
    
    // 验证请求数据
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        code: 400,
        message: '数据验证失败',
        errors: errors.array()
      });
    }

    const { email, phone, nickname, avatar } = req.body;
    
    // 检查邮箱是否已被其他用户使用
    if (email) {
      const existingUser = await User.findOne({
        where: { email, id: { [Op.ne]: req.user.id } }
      });
      if (existingUser) {
        return res.status(400).json({
          code: 400,
          message: '邮箱已被其他用户使用'
        });
      }
    }

    // 更新用户信息
    const [updated] = await User.update(
      { email, phone, nickname, avatar },
      { where: { id: req.user.id } }
    );

    if (updated === 0) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在或未做任何修改'
      });
    }

    // 获取更新后的用户信息
    const updatedUser = await User.findByPk(req.user.id);

    res.status(200).json({
      code: 200,
      message: '更新用户信息成功',
      data: {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        phone: updatedUser.phone,
        nickname: updatedUser.nickname,
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({
      code: 500,
      message: '更新用户信息失败，请稍后重试',
      error: error.message
    });
  }
};

// 修改密码
const changePassword = async (req, res) => {
  try {
    // 从app中获取User模型
    const { User } = req.app.get('models');
    
    // 验证请求数据
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        code: 400,
        message: '数据验证失败',
        errors: errors.array()
      });
    }

    const { oldPassword, newPassword } = req.body;
    
    // 获取用户信息
    const user = await User.findByPk(req.user.id);
    
    // 验证旧密码
    const isMatch = await user.validatePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({
        code: 400,
        message: '原密码错误'
      });
    }

    // 更新密码
    await user.update({ password: newPassword });

    res.status(200).json({
      code: 200,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('修改密码失败:', error);
    res.status(500).json({
      code: 500,
      message: '修改密码失败，请稍后重试',
      error: error.message
    });
  }
};

// 重置用户密码（仅用于测试和修复）
const resetPassword = async (req, res) => {
  try {
    const { User } = req.app.get('models');
    const { username, newPassword } = req.body;
    
    console.log('Reset password request for:', username);
    
    // 查找用户
    const user = await User.findOne({
      where: { username }
    });
    
    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }
    
    // 直接使用未哈希的密码，让模型的钩子来处理哈希
    console.log('Using password length:', newPassword.length);
    
    // 更新密码，不使用individualHooks避免重复哈希
    await user.update({ password: newPassword });
    
    res.status(200).json({
      code: 200,
      message: '密码重置成功'
    });
  } catch (error) {
    console.error('密码重置失败:', error);
    res.status(500).json({
      code: 500,
      message: '密码重置失败',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  updateUser,
  changePassword,
  resetPassword
};