// SocialHub - 现代社交平台主逻辑
class SocialHub {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.tweets = JSON.parse(localStorage.getItem('tweets')) || [];
    this.init();
  }

  init() {
    this.updateUserInfo();
    this.setupEventListeners();
    this.renderTweets();
    this.loadSampleData();
  }

  // 更新用户信息显示
  updateUserInfo() {
    const userElement = document.getElementById('current-user');
    const avatarElement = document.querySelector('.user-avatar');

    if (userElement) {
      userElement.textContent = this.currentUser;
    }

    if (avatarElement) {
      avatarElement.textContent = this.currentUser.charAt(0).toUpperCase();
    }
  }

  // 设置事件监听器
  setupEventListeners() {
    const postButton = document.getElementById('post-button');
    const postInput = document.getElementById('post-input');
    const charCount = document.getElementById('char-count');

    // 发布推文
    postButton.addEventListener('click', () => this.postTweet());

    // 回车键发布
    postInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.postTweet();
      }
    });

    // 字符计数
    postInput.addEventListener('input', () => {
      const length = postInput.value.length;
      charCount.textContent = `${length}/280`;

      // 颜色提示
      if (length > 250) {
        charCount.style.color = 'var(--danger-color)';
      } else if (length > 200) {
        charCount.style.color = 'var(--warning-color)';
      } else {
        charCount.style.color = 'var(--text-muted)';
      }
    });

    // 自动调整文本域高度
    this.autoResizeTextarea(postInput);

    // 移动端导航事件监听器
    this.setupMobileNavigation();
  }

  // 设置移动端导航功能
  setupMobileNavigation() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobile-menu-overlay');
    const loginLogoutItem = document.getElementById('login-logout-item');
    const loginLogoutText = document.getElementById('login-logout-text');

    if (!menuToggle || !menuOverlay) return;

    // 菜单切换功能
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMobileMenu();
    });

    // 点击遮罩关闭菜单
    menuOverlay.addEventListener('click', (e) => {
      if (e.target === menuOverlay) {
        this.closeMobileMenu();
      }
    });

    // 点击页面其他区域关闭菜单
    document.addEventListener('click', (e) => {
      if (!menuOverlay.contains(e.target) && e.target !== menuToggle) {
        this.closeMobileMenu();
      }
    });

    // 键盘导航支持
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('active')) {
        this.closeMobileMenu();
      }
    });

    // 更新用户状态显示
    this.updateMobileUserStatus();

    // 登录/退出功能
    if (loginLogoutItem) {
      loginLogoutItem.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLoginLogout();
      });
    }
  }

  // 切换移动端菜单
  toggleMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobile-menu-overlay');

    if (menuOverlay.classList.contains('active')) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  // 打开移动端菜单
  openMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobile-menu-overlay');

    menuOverlay.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');

    // 防止背景滚动
    document.body.style.overflow = 'hidden';

    // 聚焦第一个菜单项
    setTimeout(() => {
      const firstMenuItem = menuOverlay.querySelector('.mobile-menu-item');
      if (firstMenuItem) {
        firstMenuItem.focus();
      }
    }, 300);
  }

  // 关闭移动端菜单
  closeMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobile-menu-overlay');

    menuOverlay.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');

    // 恢复背景滚动
    document.body.style.overflow = '';
  }

  // 更新移动端用户状态显示
  updateMobileUserStatus() {
    const loginLogoutText = document.getElementById('login-logout-text');

    if (!loginLogoutText) return;

    const isLoggedIn = this.currentUser !== '匿名用户';
    loginLogoutText.textContent = isLoggedIn ? '退出' : '登录';
  }

  // 处理登录/退出操作
  handleLoginLogout() {
    const isLoggedIn = this.currentUser !== '匿名用户';

    if (isLoggedIn) {
      // 退出确认
      if (confirm('确定要退出登录吗？')) {
        this.logout();
      }
    } else {
      // 跳转到登录页面
      window.location.href = 'login.html';
    }
  }

  // 退出登录
  logout() {
    localStorage.removeItem('currentUser');
    this.currentUser = '匿名用户';
    this.updateUserInfo();
    this.updateMobileUserStatus();
    this.closeMobileMenu();

    // 显示退出成功消息
    this.showToast('已成功退出登录');
  }

  // 显示提示消息
  showToast(message) {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--primary-color);
      color: white;
      padding: var(--spacing-md) var(--spacing-lg);
      border-radius: var(--radius-lg);
      z-index: 3000;
      animation: fadeInOut 3s ease-in-out;
    `;

    document.body.appendChild(toast);

    // 3秒后移除提示
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }

  // 自动调整文本域高度
  autoResizeTextarea(textarea) {
    textarea.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = (this.scrollHeight) + 'px';
    });
  }

  // 发布推文
  postTweet() {
    const input = document.getElementById('post-input');
    const content = input.value.trim();

    if (!content) {
      this.showToast('请输入推文内容', 'warning');
      return;
    }

    if (content.length > 280) {
      this.showToast('推文长度不能超过280个字符', 'error');
      return;
    }

    const tweet = {
      id: Date.now(),
      content: content,
      timestamp: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }),
      likes: 0,
      comments: 0,
      retweets: 0
    };

    // 添加动画效果
    this.animatePostButton();

    // 延迟发布以展示动画
    setTimeout(() => {
      this.tweets.unshift(tweet); // 添加到数组开头
      this.saveTweets();
      this.renderTweets();
      input.value = '';
      document.getElementById('char-count').textContent = '0/280';
      this.showToast('推文发布成功', 'success');
    }, 300);


    // 发布按钮动画
    animatePostButton();
    const button = document.getElementById('post-button');
    button.style.transform = 'scale(0.95)';
    button.disabled = true;
    button.textContent = '发布中...';

    setTimeout(() => {
      button.style.transform = '';
      button.disabled = false;
      button.textContent = '发布推文';
    }, 300);


    // 渲染推文流 - Instagram风格
    renderTweets();
    const container = document.getElementById('tweets-container');

    if (this.tweets.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>还没有推文</h3>
          <p>发布第一条推文开始社交吧！</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.tweets.map(tweet => `
      <div class="tweet-card fade-in" data-tweet-id="${tweet.id}">
        <div class="tweet-header">
          <div class="tweet-avatar">${this.currentUser.charAt(0).toUpperCase()}</div>
          <div class="tweet-info">
            <div class="tweet-author">${this.currentUser}</div>
            <div class="tweet-handle">@${this.currentUser.toLowerCase().replace(/\s+/g, '')}</div>
            <div class="tweet-time">${tweet.timestamp}</div>
          </div>
        </div>
        
        <div class="tweet-content">${this.formatTweetContent(tweet.content)}</div>
        
        ${tweet.image ? `
          <div class="tweet-media">
            <img src="${tweet.image}" alt="推文图片" class="tweet-image" onerror="this.style.display='none'">
          </div>
        ` : `
          <div class="tweet-media">
            <div class="image-placeholder">
              📷 点击发布按钮添加图片
            </div>
          </div>
        `}
        
        <div class="tweet-actions">
          <button class="tweet-action like-btn ${tweet.liked ? 'liked' : ''}" data-tweet-id="${tweet.id}">
            <span class="action-icon">${tweet.liked ? '❤️' : '🤍'}</span>
            <span class="action-count">${tweet.likes}</span>
          </button>
          
          <button class="tweet-action comment-btn" data-tweet-id="${tweet.id}">
            <span class="action-icon">💬</span>
            <span class="action-count">${tweet.comments}</span>
          </button>
          
          <button class="tweet-action retweet-btn ${tweet.retweeted ? 'retweeted' : ''}" data-tweet-id="${tweet.id}">
            <span class="action-icon">🔄</span>
            <span class="action-count">${tweet.retweets}</span>
          </button>
          
          <button class="tweet-action share-btn" data-tweet-id="${tweet.id}">
            <span class="action-icon">📤</span>
          </button>
        </div>
      </div>
    `).join('');

    // 添加推文交互事件
    this.setupTweetInteractions();

    // 格式化推文内容（支持话题标签和@提及）
    formatTweetContent(content);
    return content
      .replace(/#(\w+)/g, '<span class="hashtag">#$1</span>')
      .replace(/@(\w+)/g, '<span class="mention">@$1</span>')
      .replace(/\n/g, '<br>');


    // 设置推文交互
    setupTweetInteractions();
    // 点赞功能
    document.querySelectorAll('.like-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tweetId = parseInt(btn.dataset.tweetId);
        this.likeTweet(tweetId);
      });
    });

    // 评论功能
    document.querySelectorAll('.comment-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tweetId = parseInt(btn.dataset.tweetId);
        this.commentTweet(tweetId);
      });
    });

    // 转发功能
    document.querySelectorAll('.retweet-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tweetId = parseInt(btn.dataset.tweetId);
        this.retweet(tweetId);
      });
    });
  }

  // 点赞推文
  likeTweet(tweetId) {
    const tweet = this.tweets.find(t => t.id === tweetId);
    if (tweet) {
      tweet.likes += 1;
      this.saveTweets();
      this.renderTweets();
      this.showToast('点赞成功', 'success');
    }
  }

  // 评论推文
  commentTweet(tweetId) {
    const comment = prompt('请输入评论内容：');
    if (comment && comment.trim()) {
      const tweet = this.tweets.find(t => t.id === tweetId);
      if (tweet) {
        tweet.comments += 1;
        this.saveTweets();
        this.renderTweets();
        this.showToast('评论成功', 'success');
      }
    }
  }

  // 转发推文
  retweet(tweetId) {
    const tweet = this.tweets.find(t => t.id === tweetId);
    if (tweet && confirm(`确定要转发这条推文吗？\n\n"${tweet.content}"`)) {
      tweet.retweets += 1;
      this.saveTweets();
      this.renderTweets();
      this.showToast('转发成功', 'success');
    }


    // 保存推文到本地存储
    saveTweets();
    localStorage.setItem('tweets', JSON.stringify(this.tweets));


    // 显示Toast提示
    showToast(message, type = 'info');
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


    // 加载示例数据
    loadSampleData();
    if (this.tweets.length === 0) {
      const sampleTweets = [
        {
          id: 1,
          content: '欢迎使用 SocialHub！这是一个现代化的社交平台演示。',
          timestamp: new Date().toLocaleString('zh-CN'),
          likes: 5,
          comments: 2,
          retweets: 1
        },
        {
          id: 2,
          content: '试试发布一条推文吧！支持话题标签 #SocialHub 和 @提及功能。',
          timestamp: new Date(Date.now() - 3600000).toLocaleString('zh-CN'),
          likes: 3,
          comments: 1,
          retweets: 0
        }
      ];

      this.tweets = sampleTweets;
      this.saveTweets();
    }

    // 全局函数 - Twitter风格模态框
    function openTweetModal() {
      const modal = document.getElementById('tweet-modal');
      const modalInput = document.getElementById('modal-input');
      const modalAvatar = document.getElementById('modal-avatar');
      const modalAuthor = document.getElementById('modal-author');

      // 更新模态框用户信息
      const currentUser = localStorage.getItem('currentUser') || '匿名用户';
      modalAvatar.textContent = currentUser.charAt(0).toUpperCase();
      modalAuthor.textContent = currentUser;

      // 显示模态框
      modal.style.display = 'flex';

      // 聚焦输入框
      setTimeout(() => {
        modalInput.focus();
      }, 300);
    }

    function closeTweetModal() {
      const modal = document.getElementById('tweet-modal');
      const modalInput = document.getElementById('modal-input');

      // 隐藏模态框
      modal.style.display = 'none';

      // 清空输入
      modalInput.value = '';
      document.getElementById('modal-char-count').textContent = '0/280';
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
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  
  @keyframes scaleIn {
    from {
      transform: scale(0.9);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }
  
  .empty-state {
    text-align: center;
    padding: var(--spacing-xl);
    color: var(--text-muted);
  }
  
  .empty-state h3 {
    margin-bottom: var(--spacing-sm);
  }
  
  .hashtag, .mention {
    color: var(--primary-color);
    font-weight: 500;
  }
  
  .hashtag:hover, .mention:hover {
    text-decoration: underline;
    cursor: pointer;
  }
  
  /* 移动端触摸优化 */
  @media (max-width: 768px) {
    .tweet-action {
      padding: var(--spacing-sm);
      min-height: 44px;
      min-width: 44px;
    }
    
    .mobile-nav-item {
      min-height: 44px;
      min-width: 44px;
    }
    
    .post-btn {
      min-height: 44px;
    }
  }
`;

    document.head.appendChild(style);
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new SocialHub();
});

