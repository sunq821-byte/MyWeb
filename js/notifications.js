// SocialHub 通知中心功能模块

class NotificationsPage {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.currentTab = 'all';
    this.notifications = [];
    this.unreadCount = {
      all: 0,
      unread: 0,
      mentions: 0,
      system: 0
    };

    this.init();
  }

  init() {
    this.updateUserInfo();
    this.setupEventListeners();
    this.loadNotifications();
    this.setupMobileMenu();
    this.updateUnreadBadges();
  }

  // 更新用户信息显示
  updateUserInfo() {
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    const sidebarUsername = document.getElementById('sidebar-username');

    if (sidebarAvatar) {
      sidebarAvatar.textContent = this.currentUser.charAt(0).toUpperCase();
    }

    if (sidebarUsername) {
      sidebarUsername.textContent = this.currentUser;
    }
  }

  setupEventListeners() {
    // 用户信息卡片点击事件
    const userInfoCard = document.getElementById('user-info-card');
    if (userInfoCard) {
      userInfoCard.addEventListener('click', () => {
        this.navigateToProfile();
      });
    }

    // 选项卡点击事件
    const tabItems = document.querySelectorAll('.tab-item');
    tabItems.forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const tabType = tab.getAttribute('data-tab');
        this.switchTab(tabType);
      });
    });

    // 全部已读按钮
    const markAllReadBtn = document.getElementById('mark-all-read');
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', () => {
        this.markAllAsRead();
      });
    }

    // 设置按钮
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => {
        this.openSettings();
      });
    }

    // 通知项点击事件
    this.setupNotificationItemEvents();

    // 操作按钮事件
    this.setupActionButtonEvents();
  }

  setupMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const menuOverlay = document.getElementById('mobile-menu-overlay');

    if (menuToggle && menuOverlay) {
      menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        menuOverlay.style.display = isExpanded ? 'none' : 'block';
      });

      // 点击遮罩层关闭菜单
      menuOverlay.addEventListener('click', (e) => {
        if (e.target === menuOverlay) {
          menuToggle.setAttribute('aria-expanded', 'false');
          menuOverlay.style.display = 'none';
        }
      });
    }
  }

  setupNotificationItemEvents() {
    const notificationItems = document.querySelectorAll('.notification-item');

    notificationItems.forEach(item => {
      // 单击跳转
      item.addEventListener('click', (e) => {
        // 防止操作按钮触发跳转
        if (e.target.closest('.reply-btn, .view-btn, .follow-back-btn')) {
          return;
        }
        this.handleNotificationClick(item);
      });

      // 长按显示菜单（移动端）
      let longPressTimer;
      item.addEventListener('touchstart', (e) => {
        longPressTimer = setTimeout(() => {
          this.showNotificationMenu(item, e.touches[0].clientX, e.touches[0].clientY);
        }, 500);
      });

      item.addEventListener('touchend', () => {
        clearTimeout(longPressTimer);
      });

      item.addEventListener('touchmove', () => {
        clearTimeout(longPressTimer);
      });
    });
  }

  setupActionButtonEvents() {
    // 回复按钮
    const replyButtons = document.querySelectorAll('.reply-btn');
    replyButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const notificationId = btn.closest('.notification-item').getAttribute('data-id');
        this.handleReply(notificationId);
      });
    });

    // 查看按钮
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const notificationId = btn.closest('.notification-item').getAttribute('data-id');
        this.handleView(notificationId);
      });
    });

    // 回关按钮
    const followButtons = document.querySelectorAll('.follow-back-btn');
    followButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const notificationId = btn.closest('.notification-item').getAttribute('data-id');
        this.handleFollowBack(notificationId);
      });
    });
  }

  loadNotifications() {
    // 模拟加载通知数据
    setTimeout(() => {
      this.notifications = [
        {
          id: 1,
          type: 'interaction',
          username: '张三',
          action: '点赞了你的推文',
          preview: '今天学习了React 18的新特性，感觉并发渲染真的很强大！',
          timestamp: '2小时前',
          unread: true,
          hasThumbnail: true
        },
        {
          id: 2,
          type: 'comment',
          username: '李四',
          action: '评论了你的推文',
          preview: '这个功能确实很实用，我也在研究这个特性！',
          timestamp: '1小时前',
          unread: true,
          hasThumbnail: true
        },
        {
          id: 3,
          type: 'mention',
          username: '王五',
          action: '在推文中提到了你',
          preview: '@匿名用户 你的分享很有帮助，谢谢！',
          timestamp: '30分钟前',
          unread: true,
          hasThumbnail: true
        },
        {
          id: 4,
          type: 'follow',
          username: '赵六',
          action: '关注了你',
          preview: '有2个共同好友',
          timestamp: '5小时前',
          unread: false,
          hasThumbnail: false
        },
        {
          id: 5,
          type: 'system',
          username: '系统通知',
          action: '欢迎使用SocialHub！',
          preview: '开始探索平台功能，与朋友互动吧！',
          timestamp: '1天前',
          unread: false,
          hasThumbnail: false
        }
      ];

      this.calculateUnreadCounts();
      this.updateUnreadBadges();
      this.renderNotifications();
    }, 300);
  }

  calculateUnreadCounts() {
    this.unreadCount = {
      all: this.notifications.filter(n => n.unread).length,
      unread: this.notifications.filter(n => n.unread).length,
      mentions: this.notifications.filter(n => n.unread && n.type === 'mention').length,
      system: this.notifications.filter(n => n.unread && n.type === 'system').length
    };
  }

  updateUnreadBadges() {
    const badges = {
      'all': document.getElementById('all-badge'),
      'unread': document.getElementById('unread-badge'),
      'mentions': document.getElementById('mentions-badge'),
      'system': document.getElementById('system-badge')
    };

    Object.keys(badges).forEach(tab => {
      const badge = badges[tab];
      if (badge) {
        const count = this.unreadCount[tab];
        badge.textContent = count > 0 ? count : '';
        badge.style.display = count > 0 ? 'inline-block' : 'none';
      }
    });
  }

  switchTab(tabType) {
    // 更新选项卡状态
    const tabItems = document.querySelectorAll('.tab-item');
    tabItems.forEach(tab => {
      tab.classList.remove('active');
      if (tab.getAttribute('data-tab') === tabType) {
        tab.classList.add('active');
      }
    });

    this.currentTab = tabType;
    this.renderNotifications();
  }

  renderNotifications() {
    const notificationsList = document.getElementById('notifications-list');
    const emptyState = document.getElementById('empty-state');

    if (!notificationsList) return;

    // 过滤通知
    let filteredNotifications = this.notifications;

    switch (this.currentTab) {
      case 'unread':
        filteredNotifications = this.notifications.filter(n => n.unread);
        break;
      case 'mentions':
        filteredNotifications = this.notifications.filter(n => n.type === 'mention');
        break;
      case 'system':
        filteredNotifications = this.notifications.filter(n => n.type === 'system');
        break;
    }

    // 显示/隐藏空状态
    if (filteredNotifications.length === 0) {
      notificationsList.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    notificationsList.style.display = 'block';
    emptyState.style.display = 'none';

    // 渲染通知列表
    notificationsList.innerHTML = filteredNotifications.map(notification => {
      const unreadClass = notification.unread ? 'unread' : '';
      const thumbnailHtml = notification.hasThumbnail ? `
        <div class="notification-thumbnail">
          <div class="thumbnail">📝</div>
        </div>
      ` : '';

      const actionButton = this.getActionButton(notification);

      return `
        <div class="notification-item ${unreadClass}" data-type="${notification.type}" data-id="${notification.id}">
          <div class="notification-avatar">
            <div class="avatar">${notification.username.charAt(0)}</div>
            ${notification.unread ? '<div class="unread-indicator"></div>' : ''}
          </div>
          <div class="notification-content">
            <div class="notification-text">
              <span class="username">${notification.username}</span>
              <span class="action">${notification.action}</span>
            </div>
            <div class="notification-preview">${notification.preview}</div>
            <div class="notification-meta">
              <span class="timestamp">${notification.timestamp}</span>
              ${actionButton}
            </div>
          </div>
          ${thumbnailHtml}
        </div>
      `;
    }).join('');

    // 重新绑定事件
    this.setupNotificationItemEvents();
    this.setupActionButtonEvents();
  }

  getActionButton(notification) {
    switch (notification.type) {
      case 'comment':
        return '<button class="reply-btn">回复</button>';
      case 'mention':
        return '<button class="view-btn">查看</button>';
      case 'follow':
        return '<button class="follow-back-btn">回关</button>';
      default:
        return '';
    }
  }

  handleNotificationClick(notificationItem) {
    const notificationId = notificationItem.getAttribute('data-id');
    const notification = this.notifications.find(n => n.id == notificationId);

    if (!notification) return;

    // 标记为已读
    if (notification.unread) {
      notification.unread = false;
      this.markAsRead(notificationId);
    }

    // 根据通知类型跳转
    switch (notification.type) {
      case 'interaction':
      case 'comment':
      case 'mention':
        // 跳转到相关帖子
        window.location.href = 'index.html';
        break;
      case 'follow':
        // 跳转到用户个人资料
        window.location.href = 'profile.html';
        break;
      case 'system':
        // 系统通知无需跳转
        break;
    }
  }

  markAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id == notificationId);
    if (notification && notification.unread) {
      notification.unread = false;
      this.calculateUnreadCounts();
      this.updateUnreadBadges();
      this.renderNotifications();
    }
  }

  markAllAsRead() {
    this.notifications.forEach(notification => {
      notification.unread = false;
    });

    this.calculateUnreadCounts();
    this.updateUnreadBadges();
    this.renderNotifications();

    // 显示成功提示
    this.showToast('所有通知已标记为已读');
  }

  handleReply(notificationId) {
    // 实现回复功能
    console.log('回复通知:', notificationId);
    this.showToast('打开回复界面');
  }

  handleView(notificationId) {
    // 实现查看功能
    console.log('查看通知:', notificationId);
    this.showToast('跳转到相关内容');
  }

  handleFollowBack(notificationId) {
    // 实现回关功能
    console.log('回关用户:', notificationId);
    this.showToast('已关注该用户');
  }

  showNotificationMenu(notificationItem, x, y) {
    // 实现长按菜单
    console.log('显示通知菜单:', notificationItem, x, y);
  }

  openSettings() {
    // 打开通知设置
    console.log('打开通知设置');
    this.showToast('打开通知设置');
  }

  showToast(message) {
    // 简单的toast提示实现
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 10px 20px;
      border-radius: 20px;
      z-index: 1000;
      font-size: 14px;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      document.body.removeChild(toast);
    }, 2000);
  }

  navigateToProfile() {
    window.location.href = 'profile.html';
  }
}

// 全局通知页面实例
window.notificationsPage = new NotificationsPage();