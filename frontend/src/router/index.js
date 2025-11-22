import { createRouter, createWebHistory } from 'vue-router';
import store from '../store';

// 路由配置
const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/Home.vue'),
    meta: { requiresAuth: false }
  }
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  // 获取token
  const token = localStorage.getItem('token');
  
  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    // 需要认证的页面
    if (token) {
      // 如果有token，检查store中的登录状态
      if (store.state.isLoggedIn) {
        next();
      } else {
        // 防止首次刷新时的短暂未认证状态
        next();
      }
    } else {
      // 未登录，跳转到登录页
      next({ name: 'Login', query: { redirect: to.path } });
    }
  } else {
    // 不需要认证的页面
    if (token && (to.name === 'Login' || to.name === 'Register')) {
      // 已登录，跳转到首页
      next({ name: 'Home' });
    } else {
      next();
    }
  }
});

export default router;