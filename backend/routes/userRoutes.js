const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 注册路由 - POST /api/users/register
router.post('/register', [
  body('username')
    .notEmpty().withMessage('用户名不能为空')
    .isLength({ min: 3, max: 50 }).withMessage('用户名长度必须在3-50个字符之间'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
    .isLength({ min: 6, max: 50 }).withMessage('密码长度必须在6-50个字符之间'),
  body('email')
    .notEmpty().withMessage('邮箱不能为空')
    .isEmail().withMessage('邮箱格式不正确'),
  body('phone')
    .optional({ checkFalsy: true }) // 允许空字符串和null/undefined
    .isMobilePhone('zh-CN').withMessage('手机号格式不正确'),
  body('nickname')
    .optional()
    .isLength({ max: 50 }).withMessage('昵称长度不能超过50个字符')
], userController.register);

// 登录路由 - POST /api/users/login
router.post('/login', [
  body('username')
    .notEmpty().withMessage('用户名不能为空'),
  body('password')
    .notEmpty().withMessage('密码不能为空')
], userController.login);

// 获取当前用户信息 - GET /api/users/me
router.get('/me', auth, userController.getCurrentUser);

// 更新用户信息 - PUT /api/users/me
router.put('/me', [
  auth,
  body('email')
    .optional()
    .isEmail().withMessage('邮箱格式不正确'),
  body('phone')
    .optional()
    .isMobilePhone('zh-CN').withMessage('手机号格式不正确'),
  body('nickname')
    .optional()
    .isLength({ max: 50 }).withMessage('昵称长度不能超过50个字符'),
  body('avatar')
    .optional()
    .isURL().withMessage('头像URL格式不正确')
], userController.updateUser);

// 修改密码 - PUT /api/users/password
router.put('/password', [
  auth,
  body('oldPassword')
    .notEmpty().withMessage('原密码不能为空'),
  body('newPassword')
    .notEmpty().withMessage('新密码不能为空')
    .isLength({ min: 6, max: 50 }).withMessage('新密码长度必须在6-50个字符之间')
], userController.changePassword);

// 重置密码（仅用于测试和修复） - POST /api/users/reset-password
router.post('/reset-password', [
  body('username')
    .notEmpty().withMessage('用户名不能为空'),
  body('newPassword')
    .notEmpty().withMessage('新密码不能为空')
    .isLength({ min: 6, max: 50 }).withMessage('新密码长度必须在6-50个字符之间')
], userController.resetPassword);

module.exports = router;