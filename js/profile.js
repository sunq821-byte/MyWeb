// SocialHub - 现代化个人资料管理逻辑
class ProfileManager {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.userProfile = this.loadUserProfile();
    this.activeTab = 'posts';
    this.init();
  }

  init() {
    this.checkLoginStatus();
    this.setupEventListeners();
    this.loadProfileData();
    this.calculateStats();
    this.setupTabNavigation();
    this.generateContentGrid();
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
        website: '',
        joinDate: new Date().toISOString(),
        avatarColor: this.generateAvatarColor(),
        interests: ['科技', '设计', '摄影'],
        followers: Math.floor(Math.random() * 1000),
        following: Math.floor(Math.random() * 500)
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

    // 关注按钮点击事件
    const followBtn = document.querySelector('.primary-btn');
    if (followBtn && followBtn.textContent === '关注') {
      followBtn.addEventListener('click', () => {
        this.toggleFollow();
      });
    }

    // 内容卡片点击事件
    const contentCards = document.querySelectorAll('.content-card');
    contentCards.forEach(card => {
      card.addEventListener('click', () => {
        this.showContentDetail();
      });
    });
  }

  // 设置选项卡导航
  setupTabNavigation() {
    const tabItems = document.querySelectorAll('.tab-item');

    tabItems.forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });
  }

  // 切换选项卡
  switchTab(tabName) {
    // 更新活动选项卡
    const tabItems = document.querySelectorAll('.tab-item');
    tabItems.forEach(tab => {
      tab.classList.remove('active');
      if (tab.dataset.tab === tabName) {
        tab.classList.add('active');
      }
    });

    this.activeTab = tabName;
    this.generateContentGrid();

    // 添加切换动画
    const contentGrid = document.getElementById('posts-grid');
    if (contentGrid) {
      contentGrid.style.opacity = '0';
      setTimeout(() => {
        contentGrid.style.opacity = '1';
        contentGrid.style.transition = 'opacity 0.3s ease';
      }, 50);
    }
  }

  // 生成内容网格
  generateContentGrid() {
    const contentGrid = document.getElementById('posts-grid');
    if (!contentGrid) return;

    // 清空现有内容
    contentGrid.innerHTML = '';

    // 根据活动选项卡生成不同内容
    const contentCount = Math.floor(Math.random() * 6) + 6; // 6-12个内容项

    for (let i = 0; i < contentCount; i++) {
      const contentCard = document.createElement('div');
      contentCard.className = 'content-card';

      // 根据选项卡类型设置不同的背景颜色
      let bgColor = '';
      let overlayText = '';

      switch (this.activeTab) {
        case 'posts':
          bgColor = this.generateRandomColor();
          overlayText = '查看动态';
          break;
        case 'media':
          bgColor = this.generateMediaColor();
          overlayText = '查看媒体';
          break;
        case 'likes':
          bgColor = this.generateLikeColor();
          overlayText = '查看喜欢';
          break;
        case 'tags':
          bgColor = this.generateTagColor();
          overlayText = '查看标签';
          break;
      }

      contentCard.style.background = bgColor;

      const overlay = document.createElement('div');
      overlay.className = 'content-overlay';
      overlay.textContent = overlayText;

      contentCard.appendChild(overlay);
      contentGrid.appendChild(contentCard);

      // 添加点击事件
      contentCard.addEventListener('click', () => {
        this.showContentDetail();
      });
    }
  }

  // 生成随机颜色
  generateRandomColor() {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  generateMediaColor() {
    const colors = [
      'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
      'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
      'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  generateLikeColor() {
    const colors = [
      'linear-gradient(135deg, #ff6b6b 0%, #ffa8a8 100%)',
      'linear-gradient(135deg, #ffd89b 0%, #19547b 100%)',
      'linear-gradient(135deg, #ffafbd 0%, #ffc3a0 100%)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  generateTagColor() {
    const colors = [
      'linear-gradient(135deg, #a8ff78 0%, #78ffd6 100%)',
      'linear-gradient(135deg, #fdbb2d 0%, #22c1c3 100%)',
      'linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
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

    // 更新个人简介
    const bioElement = document.getElementById('profile-bio');
    if (bioElement) {
      bioElement.textContent = this.userProfile.bio || '这个人很懒，还没有写个人简介...';
    }

    // 更新位置信息
    const locationElement = document.getElementById('profile-location');
    if (locationElement) {
      locationElement.textContent = this.userProfile.location || '未设置';
    }

    // 更新加入日期
    const joinDateElement = document.getElementById('profile-join-date');
    if (joinDateElement) {
      const joinDate = new Date(this.userProfile.joinDate);
      joinDateElement.textContent = `${joinDate.getFullYear()}年加入`;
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

    // 计算当前用户的推文
    const userTweets = tweets.filter(tweet => {
      return tweet.author === this.currentUser;
    });

    const tweetCount = userTweets.length;
    const likeCount = userTweets.reduce((sum, tweet) => sum + (tweet.likes || 0), 0);

    // 更新统计数据
    this.updateStatsDisplay(tweetCount, this.userProfile.followers, this.userProfile.following);
  }

  // 更新统计数据显示
  updateStatsDisplay(tweetCount, followersCount, followingCount) {
    const animateCounter = (element, target) => {
      let current = 0;
      const increment = target / 50;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
      }, 20);
    };

    const tweetElement = document.getElementById('tweet-count');
    const followersElement = document.getElementById('followers-count');
    const followingElement = document.getElementById('following-count');

    if (tweetElement) animateCounter(tweetElement, tweetCount);
    if (followersElement) animateCounter(followersElement, followersCount);
    if (followingElement) animateCounter(followingElement, followingCount);
  }

  // 切换关注状态
  toggleFollow() {
    const followBtn = document.querySelector('.primary-btn');
    if (!followBtn) return;

    if (followBtn.textContent === '关注') {
      followBtn.textContent = '已关注';
      followBtn.style.background = 'var(--bg-tertiary)';
      followBtn.style.color = 'var(--text-primary)';
      this.showToast('关注成功', 'success');
    } else {
      followBtn.textContent = '关注';
      followBtn.style.background = 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))';
      followBtn.style.color = 'white';
      this.showToast('已取消关注', 'info');
    }
  }

  // 显示内容详情
  showContentDetail() {
    this.showToast('功能开发中，敬请期待！', 'info');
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

    // 隐藏编辑表单并显示内容区域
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
  const contentSection = document.getElementById('content-section');
  const editFormContainer = document.getElementById('edit-form-container');

  if (contentSection && editFormContainer) {
    // 隐藏内容区域，显示编辑表单
    contentSection.style.display = 'none';
    editFormContainer.style.display = 'flex';

    // 添加淡入动画
    editFormContainer.style.opacity = '0';
    editFormContainer.style.transform = 'translateY(20px)';

    setTimeout(() => {
      editFormContainer.style.opacity = '1';
      editFormContainer.style.transform = 'translateY(0)';
      editFormContainer.style.transition = 'all 0.3s ease';
    }, 10);
  }
}

// 全局函数 - 取消编辑
function cancelEdit() {
  const contentSection = document.getElementById('content-section');
  const editFormContainer = document.getElementById('edit-form-container');

  if (contentSection && editFormContainer) {
    // 添加淡出动画
    editFormContainer.style.opacity = '0';
    editFormContainer.style.transform = 'translateY(20px)';

    setTimeout(() => {
      // 隐藏编辑表单，显示内容区域
      editFormContainer.style.display = 'none';
      contentSection.style.display = 'block';

      // 重置编辑表单样式
      editFormContainer.style.opacity = '1';
      editFormContainer.style.transform = 'translateY(0)';
    }, 300);
  }
}

// 全局函数 - 退出登录
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'login.html';
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new ProfileManager();
});

// 添加CSS动画
const profileStyle = document.createElement('style');
profileStyle.textContent = `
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
  
  .content-card {
    animation: fadeIn 0.5s ease-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;
document.head.appendChild(profileStyle);