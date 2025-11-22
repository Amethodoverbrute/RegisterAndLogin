import { createStore } from 'vuex';
import { userApi } from '../utils/api';

// 创建store实例
const store = createStore({
  state: {
    // 用户信息
    userInfo: null,
    // 登录状态
    isLoggedIn: false,
    // 加载状态
    loading: false,
    // 错误信息
    error: null
  },
  
  getters: {
    // 获取用户信息
    getUserInfo: (state) => state.userInfo,
    // 判断是否登录
    isAuthenticated: (state) => state.isLoggedIn,
    // 获取加载状态
    isLoading: (state) => state.loading,
    // 获取错误信息
    getError: (state) => state.error
  },
  
  mutations: {
    // 设置用户信息
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo;
      state.isLoggedIn = true;
    },
    // 清除用户信息
    CLEAR_USER_INFO(state) {
      state.userInfo = null;
      state.isLoggedIn = false;
    },
    // 设置加载状态
    SET_LOADING(state, loading) {
      state.loading = loading;
    },
    // 设置错误信息
    SET_ERROR(state, error) {
      state.error = error;
    },
    // 清除错误信息
    CLEAR_ERROR(state) {
      state.error = null;
    }
  },
  
  actions: {
    // 登录
    async login({ commit }, credentials) {
      try {
        commit('SET_LOADING', true);
        commit('CLEAR_ERROR');
        
        // 调用登录API
        const response = await userApi.login(credentials);
        
        // 适配后端返回的数据结构
        const token = response.token || response.data?.token;
        const userInfo = response.data || {};
        
        // 保存token到localStorage
        localStorage.setItem('token', token);
        // 保存用户信息到localStorage
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
        
        // 更新store中的用户信息
        commit('SET_USER_INFO', userInfo);
        
        return response;
      } catch (error) {
        commit('SET_ERROR', error.message || '登录失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 注册
    async register({ commit }, userData) {
      try {
        commit('SET_LOADING', true);
        commit('CLEAR_ERROR');
        
        // 调用注册API
        const response = await userApi.register(userData);
        
        // 适配后端返回的数据结构
        const token = response.token || response.data?.token;
        const userInfo = response.data || {};
        
        // 保存token到localStorage
        localStorage.setItem('token', token);
        // 保存用户信息到localStorage
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
        
        // 更新store中的用户信息
        commit('SET_USER_INFO', userInfo);
        
        return response;
      } catch (error) {
        commit('SET_ERROR', error.message || '注册失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 登出
    logout({ commit }) {
      // 清除localStorage中的数据
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      
      // 清除store中的用户信息
      commit('CLEAR_USER_INFO');
      commit('CLEAR_ERROR');
    },
    
    // 获取当前用户信息
    async getCurrentUser({ commit }) {
      try {
        commit('SET_LOADING', true);
        commit('CLEAR_ERROR');
        
        // 调用获取用户信息API
        const response = await userApi.getCurrentUser();
        
        // 更新store中的用户信息
        commit('SET_USER_INFO', response.data);
        
        return response;
      } catch (error) {
        // 如果获取失败，清除用户信息
        commit('CLEAR_USER_INFO');
        commit('SET_ERROR', error.message || '获取用户信息失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 从localStorage恢复用户状态
    restoreUserState({ commit }) {
      try {
        const token = localStorage.getItem('token');
        
        if (token) {
          // 先确保token存在，再尝试获取用户信息
          try {
            // 安全地解析用户信息
            const userInfoStr = localStorage.getItem('userInfo');
            let userInfo = {};
            
            if (userInfoStr) {
              userInfo = JSON.parse(userInfoStr);
              // 验证解析后的数据是否有效
              if (!userInfo || typeof userInfo !== 'object') {
                userInfo = {};
              }
            }
            
            // 设置用户状态
            commit('SET_USER_INFO', userInfo);
            console.log('用户状态已从localStorage恢复');
          } catch (parseError) {
            // JSON解析错误，清除无效数据
            console.error('用户信息解析失败:', parseError);
            localStorage.removeItem('userInfo');
            // 即使没有用户信息，只要有token也保持登录状态
            // 这样App.vue中的验证会在后续补充用户信息
            commit('SET_USER_INFO', {});
          }
        }
      } catch (error) {
        console.error('恢复用户状态失败:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        commit('CLEAR_USER_INFO');
      }
    },
    
    // 更新用户信息
    async updateUser({ commit }, userData) {
      try {
        commit('SET_LOADING', true);
        commit('CLEAR_ERROR');
        
        // 调用更新用户信息API
        const response = await userApi.updateProfile(userData);
        
        // 更新localStorage中的用户信息
        const currentUserInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const updatedUserInfo = { ...currentUserInfo, ...response.data };
        localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
        
        // 更新store中的用户信息
        commit('SET_USER_INFO', updatedUserInfo);
        
        return response;
      } catch (error) {
        commit('SET_ERROR', error.message || '更新用户信息失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    // 修改密码
    async changePassword({ commit }, passwordData) {
      try {
        commit('SET_LOADING', true);
        commit('CLEAR_ERROR');
        
        // 调用修改密码API
        const response = await userApi.changePassword(passwordData);
        
        return response;
      } catch (error) {
        commit('SET_ERROR', error.message || '修改密码失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    }
  }
});

export default store;