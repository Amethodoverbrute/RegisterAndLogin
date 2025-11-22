<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useStore } from 'vuex';
import { ElMessage, ElMessageBox } from 'element-plus';

const store = useStore();

// 用户信息表单数据
const profileForm = reactive({
  nickname: '',
  email: '',
  phone: ''
});

// 修改密码表单数据
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 表单验证规则
const profileRules = {
  nickname: [
    { max: 50, message: '昵称长度不能超过50个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }
  ],
  phone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '手机号格式不正确',
      trigger: 'blur'
    }
  ]
};

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 50, message: '密码长度必须在6-50个字符之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ]
};

// 表单引用
const profileFormRef = ref();
const passwordFormRef = ref();

// 当前激活的标签页
const activeTab = ref('profile');

// 页面加载时获取用户信息
onMounted(() => {
  fetchUserInfo();
});

// 获取用户信息
const fetchUserInfo = async () => {
  try {
    const userInfo = await store.dispatch('getUserInfo');
    if (userInfo) {
      profileForm.nickname = userInfo.nickname || '';
      profileForm.email = userInfo.email || '';
      profileForm.phone = userInfo.phone || '';
    }
  } catch (error) {
    ElMessage.error('获取用户信息失败');
  }
};

// 保存个人信息
const saveProfile = async () => {
  try {
    // 表单验证
    await profileFormRef.value.validate();
    
    // 准备更新数据
    const updateData = {
      nickname: profileForm.nickname,
      email: profileForm.email,
      phone: profileForm.phone
    };
    
    // 提交更新请求
    await store.dispatch('updateUserInfo', updateData);
    
    ElMessage.success('个人信息更新成功');
  } catch (error) {
    // 处理验证错误
    if (error.name === 'Error') {
      ElMessage.error(error.message || '更新失败，请稍后重试');
    }
  }
};

// 修改密码
const changePassword = async () => {
  try {
    // 表单验证
    await passwordFormRef.value.validate();
    
    // 准备修改密码数据
    const passwordData = {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    };
    
    // 提交修改密码请求
    await store.dispatch('changePassword', passwordData);
    
    ElMessage.success('密码修改成功');
    
    // 重置密码表单
    passwordForm.oldPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
    passwordFormRef.value.resetFields();
    
    // 提示用户重新登录
    await ElMessageBox.alert('密码已修改，请重新登录', '提示', {
      confirmButtonText: '确定',
      type: 'info'
    });
    
    // 登出用户
    store.commit('logout');
  } catch (error) {
    // 处理验证错误
    if (error.name === 'Error') {
      ElMessage.error(error.message || '密码修改失败，请稍后重试');
    }
  }
};
</script>

<template>
  <div class="profile-container">
    <div class="profile-header">
      <h2>个人资料</h2>
      <p>管理您的账户信息和安全设置</p>
    </div>
    
    <el-tabs v-model="activeTab" class="profile-tabs">
      <!-- 基本信息标签页 -->
      <el-tab-pane label="基本信息" name="profile">
        <div class="tab-content">
          <el-form
            ref="profileFormRef"
            :model="profileForm"
            :rules="profileRules"
            label-position="left"
            label-width="100px"
            class="profile-form"
          >
            <el-form-item label="用户名">
              <el-input v-model="store.state.user.username" disabled />
            </el-form-item>
            
            <el-form-item label="昵称" prop="nickname">
              <el-input
                v-model="profileForm.nickname"
                placeholder="请输入昵称"
                clearable
              />
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email">
              <el-input
                v-model="profileForm.email"
                placeholder="请输入邮箱"
                clearable
              />
            </el-form-item>
            
            <el-form-item label="手机号" prop="phone">
              <el-input
                v-model="profileForm.phone"
                placeholder="请输入手机号"
                clearable
              />
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                @click="saveProfile"
                :loading="store.getters.isLoading"
              >
                保存修改
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
      
      <!-- 密码修改标签页 -->
      <el-tab-pane label="修改密码" name="password">
        <div class="tab-content">
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-position="left"
            label-width="100px"
            class="password-form"
          >
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入当前密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码（6-50个字符）"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                @click="changePassword"
                :loading="store.getters.isLoading"
              >
                修改密码
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  margin-bottom: 30px;
  text-align: center;
}

.profile-header h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 10px;
  font-weight: 600;
}

.profile-header p {
  color: #909399;
  font-size: 14px;
}

.profile-tabs {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.tab-content {
  padding: 30px;
}

.profile-form,
.password-form {
  margin-top: 20px;
}

:deep(.el-input__wrapper) {
  box-shadow: none;
  transition: all 0.3s;
}

:deep(.el-input__wrapper):hover {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #409EFF inset;
}

:deep(.el-button--primary) {
  background-color: #409EFF;
  border-color: #409EFF;
}

:deep(.el-button--primary:hover) {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-tabs__nav-wrap::after) {
  background-color: #ebeef5;
}

:deep(.el-tabs__active-bar) {
  background-color: #409EFF;
}

:deep(.el-tabs__item.is-active) {
  color: #409EFF;
}
</style>