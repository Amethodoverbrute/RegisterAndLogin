<script setup>
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

// 计算是否已登录（与其他组件保持一致使用isAuthenticated）
const isLoggedIn = computed(() => store.getters.isAuthenticated);

// 计算用户名
const username = computed(() => store.state.user?.username || 'Guest');
</script>

<template>
  <div class="home-container">
    
    <div class="features-section">
      <h2>系统功能</h2>
      <div class="feature-cards">
        <el-card shadow="hover" class="feature-card">
          <template #header>
            <div class="card-header">
              <span>用户认证</span>
            </div>
          </template>
          <div class="card-content">
            <p>安全的登录和注册系统，保护您的账号信息。</p>
            <el-button size="small" type="text" @click="$router.push('/login')">查看详情</el-button>
          </div>
        </el-card>
        
        <el-card shadow="hover" class="feature-card">
          <template #header>
            <div class="card-header">
              <span>个人信息管理</span>
            </div>
          </template>
          <div class="card-content">
            <p>轻松管理您的个人信息和账号设置。</p>
            <el-button size="small" type="text" @click="$router.push('/profile')" v-if="isLoggedIn">查看详情</el-button>
            <el-button size="small" type="text" @click="$router.push('/login')" v-else>登录查看</el-button>
          </div>
        </el-card>
        
        <el-card shadow="hover" class="feature-card">
          <template #header>
            <div class="card-header">
              <span>安全保障</span>
            </div>
          </template>
          <div class="card-content">
            <p>密码加密存储，确保您的数据安全。</p>
          </div>
        </el-card>
      </div>
    </div>
    
    <div class="system-status">
      <h2>系统状态</h2>
      <el-descriptions border>
        <el-descriptions-item label="前端框架">Vue 3</el-descriptions-item>
        <el-descriptions-item label="后端技术">Node.js + Express</el-descriptions-item>
        <el-descriptions-item label="数据库">MySQL</el-descriptions-item>
        <el-descriptions-item label="状态管理">Vuex</el-descriptions-item>
        <el-descriptions-item label="路由">Vue Router</el-descriptions-item>
        <el-descriptions-item label="UI组件库">Element Plus</el-descriptions-item>
      </el-descriptions>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.welcome-section {
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  margin-bottom: 40px;
}

.welcome-section h1 {
  font-size: 36px;
  margin-bottom: 20px;
  font-weight: 600;
}

.welcome-section p {
  font-size: 18px;
  margin-bottom: 30px;
  opacity: 0.9;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.features-section {
  margin-bottom: 40px;
}

.features-section h2 {
  text-align: center;
  font-size: 28px;
  margin-bottom: 30px;
  color: #303133;
  font-weight: 600;
}

.feature-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.feature-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

.card-header {
  font-weight: 600;
  color: #303133;
}

.card-content {
  padding: 10px 0;
}

.card-content p {
  color: #606266;
  margin-bottom: 15px;
}

.system-status {
  margin-bottom: 40px;
}

.system-status h2 {
  text-align: center;
  font-size: 24px;
  margin-bottom: 30px;
  color: #303133;
  font-weight: 600;
}

:deep(.el-button--primary) {
  background-color: #409EFF;
  border-color: #409EFF;
}

:deep(.el-button--primary:hover) {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

@media (max-width: 768px) {
  .welcome-section h1 {
    font-size: 28px;
  }
  
  .welcome-section p {
    font-size: 16px;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
    gap: 15px;
  }
  
  .feature-cards {
    grid-template-columns: 1fr;
  }
}
</style>