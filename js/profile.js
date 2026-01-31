// SocialHub - 个人资料管理逻辑
class ProfileManager {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.userProfile = this.loadUserProfile();
    this.init();
  }

  init() {
    this.checkLoginStatus();
    this.setupEventListeners();
    this.loadProfileData();
    this.calculateStats();
  }

  // 检查登录状态
  checkLoginStatus() {
    if (!localStorage.getItem('currentUser')) {
      this.showToast('请先登录', 'warning');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
      return;
    }
  }

  // 加载用户资料
  loadUserProfile() {
    const profiles = JSON.parse(localStorage.getItem('userProfiles')) || {};
    
    if (!profiles[this.currentUser]) {
      // 创建新用户资料
      profiles[this.currentUser] = {
        username: this.currentUser,
        bio: '',
        location: '',
        joinDate: new Date().toISOString(),
        avatarColor: this.generateAvatarColor()
      };
      localStorage.setItem('userProfiles', JSON.stringify(profiles));
    }
    
    return profiles[this.currentUser];
  }

  // 生成头像颜色
  generateAvatarColor() {
    const colors = [
      '#1DA1F2', '#794BC4', '#17BF63', '#E0245E', 
      '#FFAD1F', '#794BC4', '#1DA1F2', '#17BF63'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // 设置事件监听器
  setupEventListeners() {
    const profileForm = document.getElementById('profile-form');
    
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveProfile();
      });
    }

    // 实时验证用户名
    const usernameInput = document.getElementById('username-input');
    if (usernameInput) {
      usernameInput.addEventListener('input', () => {
        this.validateUsername(usernameInput);
      });
    }
  }

  // 加载个人资料数据
  loadProfileData() {
    // 更新头像
    const avatarElement = document.getElementById('profile-avatar');
    if (avatarElement) {
      avatarElement.textContent = this.currentUser.charAt(0).toUpperCase();
      avatarElement.style.background = this.userProfile.avatarColor;
    }

    // 更新用户名
    const nameElement = document.getElementById('profile-name');
    if (nameElement) {
      nameElement.textContent = this.currentUser;
    }

    // 填充表单数据
    this.populateForm();
  }

  // 填充表单数据
  populateForm() {
    const usernameInput = document.getElementById('username-input');
    const bioInput = document.getElementById('bio-input');
    const locationInput = document.getElementById('location-input');

    if (usernameInput) usernameInput.value = this.currentUser;
    if (bioInput) bioInput.value = this.userProfile.bio || '';
    if (locationInput) locationInput.value = this.userProfile.location || '';
  }

  // 计算统计数据
  calculateStats() {
    const tweets = JSON.parse(localStorage.getItem('tweets')) || [];
    
    // 只计算当前用户的推文
    const userTweets = tweets.filter(tweet => {
      // 这里简化处理，实际应该根据用户ID来过滤
      return true; // 暂时显示所有推文的统计数据
    });

    const tweetCount = userTweets.length;
    const likeCount = userTweets.reduce((sum, tweet) => sum + (tweet.likes || 0), 0);
    const commentCount = userTweets.reduce((sum, tweet) => sum + (tweet.comments || 0), 0);
    const retweetCount = userTweets.reduce((sum, tweet) => sum + (tweet.retweets || 0), 0);

    // 更新统计数据显示
    this.updateStatsDisplay(tweetCount, likeCount, commentCount, retweetCount);
  }

  // 更新统计数据显示
  updateStatsDisplay(tweetCount, likeCount, commentCount, retweetCount) {
    const animateCounter = (element, target) => {
      let current = 0;
      const increment = target / 50; // 分50步完成动画
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        element.textContent = Math.floor(current);
      }, 20);
    };

    const tweetElement = document.getElementById('tweet-count');
    const likeElement = document.getElementById('like-count');
    const commentElement = document.getElementById('comment-count');
    const retweetElement = document.getElementById('retweet-count');

    if (tweetElement) animateCounter(tweetElement, tweetCount);
    if (likeElement) animateCounter(likeElement, likeCount);
    if (commentElement) animateCounter(commentElement, commentCount);
    if (retweetElement) animateCounter(retweetElement, retweetCount);
  }

  // 验证用户名
  validateUsername(input) {
    const value = input.value.trim();
    
    if (value.length < 3 && value.length > 0) {
      this.setInputError(input, '用户名至少3个字符');
    } else if (value.length > 20) {
      this.setInputError(input, '用户名不能超过20个字符');
    } else {
      this.clearInputError(input);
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

  // 保存个人资料
  saveProfile() {
    const usernameInput = document.getElementById('username-input');
    const bioInput = document.getElementById('bio-input');
    const locationInput = document.getElementById('location-input');

    const newUsername = usernameInput.value.trim();
    const bio = bioInput.value.trim();
    const location = locationInput.value.trim();

    // 验证用户名
    if (newUsername.length < 3) {
      this.showToast('用户名至少3个字符', 'warning');
      return;
    }

    if (newUsername.length > 20) {
      this.showToast('用户名不能超过20个字符', 'warning');
      return;
    }

    // 更新用户资料
    const profiles = JSON.parse(localStorage.getItem('userProfiles')) || {};
    
    if (newUsername !== this.currentUser) {
      // 用户名变更，需要迁移数据
      profiles[newUsername] = {
        ...profiles[this.currentUser],
        username: newUsername
      };
      delete profiles[this.currentUser];
      
      // 更新当前用户
      localStorage.setItem('currentUser', newUsername);
      this.currentUser = newUsername;
    }

    // 更新资料信息
    profiles[this.currentUser].bio = bio;
    profiles[this.currentUser].location = location;

    // 保存到本地存储
    localStorage.setItem('userProfiles', JSON.stringify(profiles));
    
    // 重新加载资料
    this.userProfile = profiles[this.currentUser];
    this.loadProfileData();
    
    // 隐藏编辑表单
    this.cancelEdit();
    
    this.showToast('个人资料已更新', 'success');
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
}

// 全局函数 - 编辑资料
function editProfile() {
  const editForm = document.getElementById('edit-form');
  if (editForm) {
    editForm.style.display = 'block';
    editForm.scrollIntoView({ behavior: 'smooth' });
  }
}

// 全局函数 - 取消编辑
function cancelEdit() {
  const editForm = document.getElementById('edit-form');
  if (editForm) {
    editForm.style.display = 'none';
  }
}

// 全局函数 - 退出登录
function logout() {
  if (confirm('确定要退出登录吗？')) {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userLoggedIn');
    
    // 显示退出消息
    const toast = document.createElement('div');
    toast.textContent = '已退出登录';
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

// 初始化个人资料管理器
document.addEventListener('DOMContentLoaded', () => {
  new ProfileManager();
});