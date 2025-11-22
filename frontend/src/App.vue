<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const store = useStore();

// 计算属性
const isLoggedIn = computed(() => store.getters.isAuthenticated);
const userInfo = computed(() => store.getters.getUserInfo);
const loading = computed(() => store.getters.isLoading);
const error = computed(() => store.getters.getError);

// 监听错误信息变化
watch(error, (newError) => {
  if (newError) {
    // 显示错误消息
    ElMessage.error(newError);
    // 清除错误状态
    setTimeout(() => {
      store.commit('CLEAR_ERROR');
    }, 5000);
  }
});

// 登出方法
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '退出确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    await store.dispatch('logout');
    ElMessage.success('已成功退出登录');
    router.push('/login');
  } catch (error) {
    // 用户取消操作不显示错误
    if (error !== 'cancel') {
      console.error('登出失败:', error);
      ElMessage.error('登出失败，请稍后重试');
    }
  }
};

// 应用启动时检查登录状态
onMounted(() => {
  console.log('应用已启动');
  
  // main.js中已经调用了restoreUserState恢复基本状态
  // 这里进行token有效性验证，只在已登录状态下验证
  if (isLoggedIn.value) {
    // 验证token是否仍然有效（可选，但增加安全性）
    // 延迟验证以避免影响应用启动性能
    setTimeout(() => {
      store.dispatch('getCurrentUser')
        .then(() => {
          console.log('用户状态验证成功');
        })
        .catch(() => {
          console.log('用户状态验证失败，清除登录信息');
          // Token可能已过期，清除登录信息
          store.dispatch('logout');
        });
    }, 500);
  }
});

// 暂时注释全局错误处理，避免循环错误
// window.addEventListener('error', (event) => {
//   const errorInfo = event.error || '未知错误';
//   console.error('全局JavaScript错误:', errorInfo);
// });
// 
// window.addEventListener('unhandledrejection', (event) => {
//   const reason = event.reason || '未知拒绝原因';
//   console.error('未处理的Promise错误:', reason);
// });
</script>

<template>
  <div class="app-container">
    <!-- 用户信息和退出按钮 -->
    <div class="user-info-section" v-if="isLoggedIn">
      <span class="username">{{ userInfo.nickname || userInfo.username || '用户' }}</span>
      <el-button type="warning" size="small" @click="handleLogout">退出登录</el-button>
    </div>

    <!-- 全局加载遮罩 -->
    <el-loading v-if="loading" fullscreen text="处理中..." background="rgba(0, 0, 0, 0.7)"></el-loading>

    <!-- 主要内容区 -->
    <main class="main-content">
      <div class="container">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>© 2024 用户注册登录系统 - Vue3 + Node.js + MySQL</p>
      </div>
    </footer>
  </div>
</template>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: linear-gradient(135deg, #3f51b5 0%, #673ab7 50%, #9c27b0 100%);
  min-height: 100vh;
}

/* 容器样式 */
.container {
  width: 100%;
  max-width: 1920px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 应用容器 */
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* 用户信息区域 */
.user-info-section {
  position: fixed;
  top: 10px;
  right: 50px;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 15px;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 25px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  width: auto;
  max-width: 300px;
}

.username {
  color: white;
  font-weight: 500;
  font-size: 16px;
}

/* 导航栏样式 */
.navbar {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

/* 导航栏样式已移除 */

.logo h1 {
  font-size: 24px;
  color: #409EFF;
  cursor: pointer;
  font-weight: 600;
}

/* 主要内容区样式 */
.main-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px); /* 为页脚留出空间 */
  padding: 40px 20px;
  /* 移除白色文字颜色设置，确保表单内容正常显示 */
}

/* 页脚样式 */
.footer {
  background-color: #fff;
  padding: 20px 0;
  text-align: center;
  border-top: 1px solid #ebeef5;
  margin-top: 40px;
  position: relative;
  z-index: 10;
}

.footer p {
  color: #909399;
  font-size: 14px;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
