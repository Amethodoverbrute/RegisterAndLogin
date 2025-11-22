import axios from 'axios';
import { ElMessage } from 'element-plus';
import store from '../store';

// 创建axios实例
const api = axios.create({
  baseURL: 'http://localhost:3000/api', // 后端API基础URL
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加token
api.interceptors.request.use(
  config => {
    // 从localStorage获取token
    const token = localStorage.getItem('token');
    
    // 如果有token，添加到请求头
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    return config;
  },
  error => {
    // 请求错误处理
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理响应和错误
api.interceptors.response.use(
  response => {
    // 直接返回响应数据
    return response.data;
  },
  error => {
    // 处理HTTP错误
    const { response } = error;
    
    if (response) {
      // 服务器返回错误状态码
      switch (response.status) {
        case 401:
          // 未授权或token过期
          console.error('登录已过期，请重新登录');
          // 清除本地存储的用户信息
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          // 跳转到登录页
          window.location.href = '/login';
          break;
        case 403:
          console.error('无权限访问该资源');
          break;
        case 404:
          console.error('请求的资源不存在');
          break;
        case 500:
          console.error('服务器内部错误');
          break;
        default:
          console.error('请求失败:', response.data?.message || '未知错误');
      }
      
      return Promise.reject(response.data || { message: '请求失败' });
    } else if (error.request) {
      // 请求已发出但没有收到响应
      console.error('网络错误，请检查您的网络连接');
      return Promise.reject({ message: '网络错误，请检查您的网络连接' });
    } else {
      // 请求配置出错
      console.error('请求配置错误:', error.message);
      return Promise.reject({ message: error.message });
    }
  }
);

// 导出API方法
export default {
  // 用户相关API
  user: {
    // 注册
    register: (data) => api.post('/users/register', data),
    // 登录
    login: (data) => api.post('/users/login', data),
    // 获取当前用户信息
    getCurrentUser: () => api.get('/users/me'),
    // 更新用户信息
    updateUser: (data) => api.put('/users/me', data),
    // 修改密码
    changePassword: (data) => api.put('/users/password', data)
  }
};