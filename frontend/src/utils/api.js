// API基础配置
const API_BASE_URL = 'http://localhost:3000/api';

// 请求拦截器
const request = async (url, options = {}) => {
  // 从localStorage获取token
  const token = localStorage.getItem('token');
  
  // 设置默认请求头
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  // 添加认证token
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    // 发送请求
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers
    });
    
    // 解析响应数据
    const data = await response.json();
    
    // 处理错误
    if (!response.ok) {
      console.error('API响应错误详情:', data);
      console.error('响应状态码:', response.status);
      console.error('请求URL:', `${API_BASE_URL}${url}`);
      console.error('请求参数:', options.body);
      throw new Error(data.message || '请求失败');
    }
    
    // 根据后端返回的数据结构进行适配，返回统一的格式
    return {
      data: data.data || data,
      message: data.message,
      token: data.token || data.data?.token
    };
  } catch (error) {
    console.error('API请求错误:', error.message);
    console.error('请求URL:', `${API_BASE_URL}${url}`);
    console.error('请求参数:', options.body);
    throw error;
  }
};

// 用户相关API
export const userApi = {
  // 用户注册
  register: async (userData) => {
    return await request('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },
  
  // 用户登录
  login: async (credentials) => {
    return await request('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },
  
  // 获取当前用户信息
  getCurrentUser: async () => {
    return await request('/users/me');
  },
  
  // 更新用户信息
  updateProfile: async (userData) => {
    return await request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  },
  
  // 修改密码
  changePassword: async (passwordData) => {
    return await request('/users/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
  }
};

// 健康检查API
export const healthCheck = async () => {
  return await request('/health');
};

// 导出默认的request函数
export default request;