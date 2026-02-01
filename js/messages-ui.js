// SocialHub 私信页面UI交互模块 - 优化版

class MessagesUI {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.currentConversation = null;
    this.isMobile = window.innerWidth <= 768;

    // DOM元素引用
    this.elements = {
      conversationsContainer: document.getElementById('conversations-container'),
      conversationsList: document.getElementById('conversations-list'),
      conversationsEmpty: document.getElementById('conversations-empty'),
      conversationViewContainer: document.getElementById('conversation-view-container'),
      messagesHistory: document.getElementById('messages-history'),
      messageInput: document.getElementById('message-input'),
      sendButton: document.getElementById('send-message'),
      backToListBtn: document.getElementById('back-to-list'),
      newMessageBtn: document.getElementById('new-message-btn'),
      startNewConversationBtn: document.getElementById('start-new-conversation'),
      newConversationModal: document.getElementById('new-conversation-modal'),
      closeNewConversationBtn: document.getElementById('close-new-conversation'),
      userSearch: document.getElementById('user-search'),
      userList: document.getElementById('user-list'),
      conversationSearch: document.getElementById('conversation-search'),
      contextMenu: document.getElementById('conversation-context-menu')
    };

    this.currentContextMenu = null;
  }

  init() {
    this.setupEventListeners();
    this.renderConversationsList();
    this.updateUnreadBadges();

    // 检查URL参数，如果有对话ID则打开对话
    this.checkUrlParams();
  }

  setupEventListeners() {
    // 消息输入事件
    if (this.elements.messageInput) {
      this.elements.messageInput.addEventListener('input', () => {
        this.handleMessageInput();
      });

      this.elements.messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
    }

    // 发送按钮事件
    if (this.elements.sendButton) {
      this.elements.sendButton.addEventListener('click', () => {
        this.sendMessage();
      });
    }

    // 返回对话列表按钮（移动端）
    if (this.elements.backToListBtn) {
      this.elements.backToListBtn.addEventListener('click', () => {
        this.showConversationsList();
      });
    }

    // 新消息按钮
    if (this.elements.newMessageBtn) {
      this.elements.newMessageBtn.addEventListener('click', () => {
        this.openNewConversationModal();
      });
    }

    // 开始新对话按钮
    if (this.elements.startNewConversationBtn) {
      this.elements.startNewConversationBtn.addEventListener('click', () => {
        this.openNewConversationModal();
      });
    }

    // 关闭新对话模态框
    if (this.elements.closeNewConversationBtn) {
      this.elements.closeNewConversationBtn.addEventListener('click', () => {
        this.closeNewConversationModal();
      });
    }

    // 用户搜索事件
    if (this.elements.userSearch) {
      this.elements.userSearch.addEventListener('input', (e) => {
        this.searchUsers(e.target.value);
      });
    }

    // 对话搜索事件
    if (this.elements.conversationSearch) {
      this.elements.conversationSearch.addEventListener('input', (e) => {
        this.searchConversations(e.target.value);
      });
    }

    // 点击模态框外部关闭
    if (this.elements.newConversationModal) {
      this.elements.newConversationModal.addEventListener('click', (e) => {
        if (e.target === this.elements.newConversationModal) {
          this.closeNewConversationModal();
        }
      });
    }

    // 窗口大小变化事件
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth <= 768;
    });

    // 点击外部关闭上下文菜单
    document.addEventListener('click', (e) => {
      if (this.elements.contextMenu.style.display !== 'none' &&
        !this.elements.contextMenu.contains(e.target)) {
        this.hideContextMenu();
      }
    });
  }

  // 检查URL参数
  checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const conversationId = urlParams.get('conversation');

    if (conversationId && window.messagesManager) {
      const conversation = window.messagesManager.conversations.find(c => c.id === conversationId);
      if (conversation) {
        this.openConversation(conversation);
      }
    }
  }

  // 渲染对话列表
  renderConversationsList() {
    if (!this.elements.conversationsList || !window.messagesManager) return;

    const conversations = window.messagesManager.conversations;

    if (conversations.length === 0) {
      this.elements.conversationsList.style.display = 'none';
      this.elements.conversationsEmpty.style.display = 'flex';
      return;
    }

    this.elements.conversationsList.style.display = 'block';
    this.elements.conversationsEmpty.style.display = 'none';

    this.elements.conversationsList.innerHTML = conversations.map(conversation => {
      const unreadClass = conversation.unreadCount > 0 ? 'unread' : '';
      const onlineIndicator = conversation.participant.online ? '<div class="online-indicator"></div>' : '';

      return `
        <div class="conversation-item ${unreadClass}" data-conversation-id="${conversation.id}">
          <div class="conversation-avatar">
            <div class="avatar">${conversation.participant.avatar}</div>
            ${onlineIndicator}
          </div>
          <div class="conversation-content">
            <div class="conversation-header">
              <span class="username">${conversation.participant.username}</span>
              <span class="timestamp">${conversation.lastMessage?.timestamp || ''}</span>
            </div>
            <div class="conversation-preview">
              ${conversation.lastMessage?.content || '开始聊天'}
            </div>
            ${conversation.unreadCount > 0 ? `<div class="unread-count">${conversation.unreadCount}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    // 绑定对话项点击事件
    this.bindConversationEvents();
  }

  // 绑定对话项事件
  bindConversationEvents() {
    const conversationItems = this.elements.conversationsList.querySelectorAll('.conversation-item');

    conversationItems.forEach(item => {
      // 点击打开对话
      item.addEventListener('click', (e) => {
        if (!e.target.closest('.context-menu')) {
          const conversationId = item.getAttribute('data-conversation-id');
          const conversation = window.messagesManager.conversations.find(c => c.id === conversationId);

          if (conversation) {
            this.openConversation(conversation);
          }
        }
      });

      // 右键菜单
      item.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.showContextMenu(e, item);
      });

      // 长按菜单（移动端）
      let longPressTimer;
      item.addEventListener('touchstart', (e) => {
        longPressTimer = setTimeout(() => {
          this.showContextMenu(e.touches[0], item);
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

  // 显示上下文菜单
  showContextMenu(event, conversationItem) {
    const conversationId = conversationItem.getAttribute('data-conversation-id');
    const conversation = window.messagesManager.conversations.find(c => c.id === conversationId);

    if (!conversation) return;

    this.currentContextMenu = conversation;

    const menu = this.elements.contextMenu;
    menu.style.display = 'block';
    menu.style.left = event.clientX + 'px';
    menu.style.top = event.clientY + 'px';

    // 绑定菜单项事件
    this.bindContextMenuEvents();
  }

  // 绑定上下文菜单事件
  bindContextMenuEvents() {
    const menuItems = this.elements.contextMenu.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
      item.addEventListener('click', () => {
        const action = item.getAttribute('data-action');
        this.handleContextMenuAction(action);
      });
    });
  }

  // 处理上下文菜单操作
  handleContextMenuAction(action) {
    if (!this.currentContextMenu) return;

    switch (action) {
      case 'mark-read':
        this.markConversationAsRead(this.currentContextMenu.id);
        break;
      case 'delete':
        this.deleteConversation(this.currentContextMenu.id);
        break;
      case 'mute':
        this.muteConversation(this.currentContextMenu.id);
        break;
    }

    this.hideContextMenu();
  }

  // 隐藏上下文菜单
  hideContextMenu() {
    this.elements.contextMenu.style.display = 'none';
    this.currentContextMenu = null;
  }

  // 标记对话为已读
  markConversationAsRead(conversationId) {
    if (window.messagesManager) {
      window.messagesManager.markConversationAsRead(conversationId);
    }
  }

  // 删除对话
  deleteConversation(conversationId) {
    if (window.messagesManager) {
      const index = window.messagesManager.conversations.findIndex(c => c.id === conversationId);
      if (index !== -1) {
        window.messagesManager.conversations.splice(index, 1);
        this.updateUI();

        // 如果删除的是当前对话，返回对话列表
        if (this.currentConversation && this.currentConversation.id === conversationId) {
          this.showConversationsList();
        }
      }
    }
  }

  // 静音对话
  muteConversation(conversationId) {
    if (window.messagesManager) {
      const conversation = window.messagesManager.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.muted = !conversation.muted;
        this.showToast(conversation.muted ? '对话已静音' : '对话已取消静音');
      }
    }
  }

  // 搜索对话
  searchConversations(searchTerm) {
    if (!this.elements.conversationsList || !window.messagesManager) return;

    const conversations = window.messagesManager.conversations;
    const filteredConversations = conversations.filter(conversation =>
      conversation.participant.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conversation.lastMessage?.content?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredConversations.length === 0) {
      this.elements.conversationsList.style.display = 'none';
      this.elements.conversationsEmpty.style.display = 'flex';
      this.elements.conversationsEmpty.innerHTML = `
        <div class="empty-icon">🔍</div>
        <h2>没有找到相关对话</h2>
        <p>尝试使用其他关键词搜索</p>
      `;
      return;
    }

    this.elements.conversationsList.style.display = 'block';
    this.elements.conversationsEmpty.style.display = 'none';

    this.elements.conversationsList.innerHTML = filteredConversations.map(conversation => {
      const unreadClass = conversation.unreadCount > 0 ? 'unread' : '';
      const onlineIndicator = conversation.participant.online ? '<div class="online-indicator"></div>' : '';

      return `
        <div class="conversation-item ${unreadClass}" data-conversation-id="${conversation.id}">
          <div class="conversation-avatar">
            <div class="avatar">${conversation.participant.avatar}</div>
            ${onlineIndicator}
          </div>
          <div class="conversation-content">
            <div class="conversation-header">
              <span class="username">${conversation.participant.username}</span>
              <span class="timestamp">${conversation.lastMessage?.timestamp || ''}</span>
            </div>
            <div class="conversation-preview">
              ${conversation.lastMessage?.content || '开始聊天'}
            </div>
            ${conversation.unreadCount > 0 ? `<div class="unread-count">${conversation.unreadCount}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    this.bindConversationEvents();
  }

  // 打开对话
  openConversation(conversation) {
    this.currentConversation = conversation;

    // 标记为已读
    if (window.messagesManager) {
      window.messagesManager.markConversationAsRead(conversation.id);
    }

    // 更新UI
    this.showConversationView();
    this.renderConversationHeader(conversation);
    this.renderMessagesHistory(conversation.id);

    // 高亮当前选中的对话
    this.highlightSelectedConversation(conversation.id);

    // 移动端：隐藏对话列表，显示对话视图
    if (this.isMobile) {
      this.elements.conversationsContainer.classList.add('active');
      this.elements.conversationViewContainer.classList.add('active');
    }
  }

  // 显示对话视图
  showConversationView() {
    if (this.elements.conversationViewContainer) {
      this.elements.conversationViewContainer.style.display = 'flex';
    }
  }

  // 显示对话列表（移动端）
  showConversationsList() {
    if (this.isMobile) {
      this.elements.conversationsContainer.classList.remove('active');
      this.elements.conversationViewContainer.classList.remove('active');
    }
  }

  // 高亮选中的对话
  highlightSelectedConversation(conversationId) {
    const allConversationItems = this.elements.conversationsList.querySelectorAll('.conversation-item');

    allConversationItems.forEach(item => {
      item.classList.remove('selected');
    });

    const selectedItem = this.elements.conversationsList.querySelector(`[data-conversation-id="${conversationId}"]`);
    if (selectedItem) {
      selectedItem.classList.add('selected');
    }
  }

  // 渲染对话头部
  renderConversationHeader(conversation) {
    const headerElement = this.elements.conversationViewContainer?.querySelector('.conversation-user-info');
    if (!headerElement) return;

    const onlineStatus = conversation.participant.online ? '在线' : '离线';

    headerElement.innerHTML = `
      <div class="user-avatar">
        <div class="avatar">${conversation.participant.avatar}</div>
        ${conversation.participant.online ? '<div class="online-indicator"></div>' : ''}
      </div>
      <div class="user-details">
        <div class="username">${conversation.participant.username}</div>
        <div class="user-status">${onlineStatus}</div>
      </div>
    `;
  }

  // 渲染消息历史
  renderMessagesHistory(conversationId) {
    if (!this.elements.messagesHistory || !window.messagesManager) return;

    const messages = window.messagesManager.getConversationMessages(conversationId);

    if (messages.length === 0) {
      this.elements.messagesHistory.innerHTML = `
        <div class="no-messages">
          <div class="empty-icon">💬</div>
          <p>这是对话的开始</p>
        </div>
      `;
      return;
    }

    this.elements.messagesHistory.innerHTML = `
      <div class="date-divider">
        <span>今天</span>
      </div>
    ` + messages.map(message => {
      const isSent = message.sender === this.currentUser;
      const messageClass = isSent ? 'sent' : 'received';
      const statusIcon = isSent ? this.getMessageStatusIcon(message.status) : '';

      return `
        <div class="message ${messageClass}">
          <div class="message-avatar">
            <div class="avatar">${isSent ? this.currentUser.charAt(0) : this.currentConversation.participant.avatar}</div>
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div class="message-text">${message.content}</div>
              <div class="message-time">${message.timestamp}</div>
              ${statusIcon}
            </div>
          </div>
        </div>
      `;
    }).join('');

    // 滚动到底部
    this.scrollToBottom();
  }

  // 获取消息状态图标
  getMessageStatusIcon(status) {
    switch (status) {
      case 'sent':
        return '<div class="message-status">✓</div>';
      case 'delivered':
        return '<div class="message-status">✓✓</div>';
      case 'read':
        return '<div class="message-status" style="color: #1D9BF0;">✓✓</div>';
      default:
        return '<div class="message-status">⋯</div>';
    }
  }

  // 处理消息输入
  handleMessageInput() {
    if (!this.elements.messageInput || !this.elements.sendButton) return;

    const message = this.elements.messageInput.value.trim();
    this.elements.sendButton.disabled = message.length === 0;

    // 自动调整输入框高度
    this.autoResizeTextarea();
  }

  // 自动调整文本域高度
  autoResizeTextarea() {
    const textarea = this.elements.messageInput;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  }

  // 发送消息
  sendMessage() {
    if (!this.currentConversation || !this.elements.messageInput) return;

    const message = this.elements.messageInput.value.trim();
    if (message.length === 0) return;

    // 发送消息
    if (window.messagesManager) {
      window.messagesManager.sendMessage(this.currentConversation.id, message);
    }

    // 清空输入框
    this.elements.messageInput.value = '';
    this.elements.sendButton.disabled = true;
    this.autoResizeTextarea();

    // 更新消息历史
    this.renderMessagesHistory(this.currentConversation.id);
  }

  // 滚动到底部
  scrollToBottom() {
    if (this.elements.messagesHistory) {
      this.elements.messagesHistory.scrollTop = this.elements.messagesHistory.scrollHeight;
    }
  }

  // 打开新对话模态框
  openNewConversationModal() {
    if (this.elements.newConversationModal) {
      this.elements.newConversationModal.style.display = 'flex';
      this.renderUserList();

      // 聚焦搜索框
      if (this.elements.userSearch) {
        this.elements.userSearch.focus();
      }
    }
  }

  // 关闭新对话模态框
  closeNewConversationModal() {
    if (this.elements.newConversationModal) {
      this.elements.newConversationModal.style.display = 'none';

      // 清空搜索框
      if (this.elements.userSearch) {
        this.elements.userSearch.value = '';
      }
    }
  }

  // 渲染用户列表
  renderUserList(searchTerm = '') {
    if (!this.elements.userList) return;

    // 模拟用户数据
    const users = [
      { id: 'user_2', username: '张三', avatar: '张' },
      { id: 'user_3', username: '李四', avatar: '李' },
      { id: 'user_4', username: '王五', avatar: '王' },
      { id: 'user_5', username: '赵六', avatar: '赵' },
      { id: 'user_6', username: '钱七', avatar: '钱' },
      { id: 'user_7', username: '孙八', avatar: '孙' }
    ];

    // 过滤用户
    const filteredUsers = users.filter(user =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    this.elements.userList.innerHTML = filteredUsers.map(user => `
      <div class="user-item" data-user-id="${user.id}" data-username="${user.username}">
        <div class="avatar">${user.avatar}</div>
        <div class="username">${user.username}</div>
      </div>
    `).join('');

    // 绑定用户项点击事件
    this.bindUserItemEvents();
  }

  // 绑定用户项事件
  bindUserItemEvents() {
    const userItems = this.elements.userList.querySelectorAll('.user-item');

    userItems.forEach(item => {
      item.addEventListener('click', () => {
        const userId = item.getAttribute('data-user-id');
        const username = item.getAttribute('data-username');
        this.startNewConversation(userId, username);
      });
    });
  }

  // 搜索用户
  searchUsers(searchTerm) {
    this.renderUserList(searchTerm);
  }

  // 开始新对话
  startNewConversation(userId, username) {
    if (!window.messagesManager) return;

    // 创建新对话
    const conversationId = window.messagesManager.createConversation(userId, username);

    // 关闭模态框
    this.closeNewConversationModal();

    // 打开新对话
    const conversation = window.messagesManager.conversations.find(c => c.id === conversationId);
    if (conversation) {
      this.openConversation(conversation);

      // 聚焦输入框
      if (this.elements.messageInput) {
        this.elements.messageInput.focus();
      }
    }
  }

  // 更新未读徽章
  updateUnreadBadges() {
    if (!window.messagesManager) return;

    const totalUnread = window.messagesManager.conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

    // 更新导航栏私信徽章
    const navBadge = document.getElementById('nav-messages-badge');
    if (navBadge) {
      navBadge.textContent = totalUnread > 0 ? totalUnread : '';
      navBadge.style.display = totalUnread > 0 ? 'inline-block' : 'none';
    }
  }

  // 显示提示信息
  showToast(message) {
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

  // 更新UI（供消息管理器调用）
  updateUI() {
    this.renderConversationsList();
    this.updateUnreadBadges();

    // 如果当前正在查看对话，更新消息历史
    if (this.currentConversation) {
      this.renderMessagesHistory(this.currentConversation.id);
    }
  }
}

// 全局UI管理器实例
window.messagesUI = new MessagesUI();

// 将UI更新方法暴露给消息管理器
if (window.messagesManager) {
  window.messagesManager.updateUI = function () {
    if (window.messagesUI) {
      window.messagesUI.updateUI();
    }
  };
}