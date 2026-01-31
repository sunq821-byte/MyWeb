// SocialHub - 登录认证逻辑
class AuthManager {
  constructor() {
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.checkLoginStatus();
  }

  setupEventListeners() {
    const loginForm = document.getElementById('login-form');
    
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }

    // 输入框实时验证
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    if (usernameInput) {
      usernameInput.addEventListener('input', () => this.validateInput(usernameInput));
    }
    
    if (passwordInput) {
      passwordInput.addEventListener('input', () => this.validateInput(passwordInput));
    }
  }

  // 检查登录状态
  checkLoginStatus() {
    const currentUser = localStorage.getItem('currentUser');
    
    // 如果已登录且当前在登录页面，跳转到首页
    if (currentUser && window.location.pathname.includes('login.html')) {
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    }
  }

  // 处理登录
  async handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    // 验证输入
    if (!this.validateLoginForm(username, password)) {
      return;
    }

    // 显示加载状态
    this.showLoadingState(true);

    // 模拟网络请求延迟
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // 注册/登录用户
      this.registerUser(username, password);
      
      // 保存登录状态
      localStorage.setItem('currentUser', username);
      localStorage.setItem('userLoggedIn', 'true');
      
      // 显示成功消息
      this.showToast('登录成功！', 'success');
      
      // 延迟跳转以展示动画
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
      
    } catch (error) {
      this.showToast('登录失败，请重试', 'error');
      this.showLoadingState(false);
    }
  }

  // 验证登录表单
  validateLoginForm(username, password) {
    if (!username) {
      this.showToast('请输入用户名', 'warning');
      return false;
    }

    if (username.length < 3) {
      this.showToast('用户名长度至少3个字符', 'warning');
      return false;
    }

    if (!password) {
      this.showToast('请输入密码', 'warning');
      return false;
    }

    if (password.length < 6) {
      this.showToast('密码长度至少6个字符', 'warning');
      return false;
    }

    return true;
  }

  // 验证输入框
  validateInput(input) {
    const value = input.value.trim();
    
    if (input.id === 'username') {
      if (value.length < 3 && value.length > 0) {
        this.setInputError(input, '用户名至少3个字符');
      } else {
        this.clearInputError(input);
      }
    }
    
    if (input.id === 'password') {
      if (value.length < 6 && value.length > 0) {
        this.setInputError(input, '密码至少6个字符');
      } else {
        this.clearInputError(input);
      }
    }
  }

  // 设置输入错误状态
  setInputError(input, message) {
    input.style.borderColor = 'var(--danger-color)';
    
    // 移除现有的错误消息
    this.clearInputError(input);
    
    // 添加错误消息
    const errorElement = document.createElement('div');
    errorElement.className = 'input-error';
    errorElement.textContent = message;
    errorElement.style.cssText = `
      color: var(--danger-color);
      font-size: 0.875rem;
      margin-top: 0.25rem;
    `;
    
    input.parentNode.appendChild(errorElement);
  }

  // 清除输入错误状态
  clearInputError(input) {
    input.style.borderColor = '';
    const errorElement = input.parentNode.querySelector('.input-error');
    if (errorElement) {
      errorElement.remove();
    }
  }

  // 显示加载状态
  showLoadingState(show) {
    const button = document.querySelector('.login-btn');
    
    if (show) {
      button.disabled = true;
      button.textContent = '登录中...';
      button.style.opacity = '0.7';
    } else {
      button.disabled = false;
      button.textContent = '登录 / 注册';
      button.style.opacity = '1';
    }
  }

  // 注册用户（简化版）
  registerUser(username, password) {
    // 获取现有用户数据
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    // 检查用户是否已存在
    if (!users[username]) {
      // 新用户注册
      users[username] = {
        password: this.hashPassword(password), // 简单哈希
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };
      
      localStorage.setItem('users', JSON.stringify(users));
      this.showToast('新用户注册成功！', 'success');
    } else {
      // 验证现有用户密码
      if (users[username].password !== this.hashPassword(password)) {
        throw new Error('密码错误');
      }
      
      // 更新最后登录时间
      users[username].lastLogin = new Date().toISOString();
      localStorage.setItem('users', JSON.stringify(users));
    }
  }

  // 简单密码哈希（仅用于演示）
  hashPassword(password) {
    return btoa(password); // Base64编码，实际项目中应使用更安全的哈希方法
  }

  // 显示Toast提示
  showToast(message, type = 'info') {
    // 移除现有的toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // 添加样式
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--bg-secondary);
      color: var(--text-primary);
      padding: var(--spacing-md) var(--spacing-lg);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(toast);

    // 3秒后自动移除
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // 退出登录
  logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userLoggedIn');
    this.showToast('已退出登录', 'info');
    
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;

document.head.appendChild(style);

// 初始化认证管理器
document.addEventListener('DOMContentLoaded', () => {
  new AuthManager();
});