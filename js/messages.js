// SocialHub 私信功能模块

class MessagesManager {
  constructor() {
    this.currentUser = localStorage.getItem('currentUser') || '匿名用户';
    this.conversations = [];
    this.currentConversation = null;
    this.socket = null;
    
    this.init();
  }

  init() {
    this.loadConversations();
    this.setupSocketConnection();
  }

  // 加载对话列表
  loadConversations() {
    // 模拟数据
    this.conversations = [
      {
        id: 'dm_1',
        type: 'direct_message',
        participant: {
          id: 'user_2',
          username: '张三',
          avatar: '张',
          online: true
        },
        lastMessage: {
          id: 'msg_1',
          content: '你好！最近在忙什么？',
          timestamp: '10分钟前',
          sender: 'user_2',
          unread: true
        },
        unreadCount: 3
      },
      {
        id: 'dm_2',
        type: 'direct_message',
        participant: {
          id: 'user_3',
          username: '李四',
          avatar: '李',
          online: false
        },
        lastMessage: {
          id: 'msg_2',
          content: '那个项目进展如何？',
          timestamp: '2小时前',
          sender: 'user_3',
          unread: false
        },
        unreadCount: 0
      },
      {
        id: 'dm_3',
        type: 'direct_message',
        participant: {
          id: 'user_4',
          username: '王五',
          avatar: '王',
          online: true
        },
        lastMessage: {
          id: 'msg_3',
          content: '谢谢你的帮助！',
          timestamp: '1天前',
          sender: 'user_4',
          unread: true
        },
        unreadCount: 1
      }
    ];
  }

  // 设置WebSocket连接
  setupSocketConnection() {
    // 模拟WebSocket连接
    console.log('私信WebSocket连接已建立');
    
    // 模拟接收新消息
    setInterval(() => {
      if (Math.random() > 0.8) {
        this.simulateNewMessage();
      }
    }, 10000);
  }

  // 模拟接收新消息
  simulateNewMessage() {
    const users = ['张三', '李四', '王五', '赵六'];
    const messages = [
      '你好！在忙吗？',
      '有个问题想请教你',
      '看到你发的推文了，很有意思！',
      '周末有空一起吃饭吗？'
    ];
    
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    this.handleNewMessage({
      id: 'msg_' + Date.now(),
      sender: randomUser,
      content: randomMessage,
      timestamp: '刚刚',
      conversationId: 'dm_' + (Math.floor(Math.random() * 3) + 1)
    });
  }

  // 处理新消息
  handleNewMessage(messageData) {
    // 更新对话列表
    const conversation = this.conversations.find(c => c.id === messageData.conversationId);
    if (conversation) {
      conversation.lastMessage = {
        id: messageData.id,
        content: messageData.content,
        timestamp: messageData.timestamp,
        sender: messageData.sender,
        unread: true
      };
      conversation.unreadCount++;
    } else {
      // 创建新对话
      this.conversations.unshift({
        id: messageData.conversationId,
        type: 'direct_message',
        participant: {
          id: 'user_' + Date.now(),
          username: messageData.sender,
          avatar: messageData.sender.charAt(0),
          online: true
        },
        lastMessage: {
          id: messageData.id,
          content: messageData.content,
          timestamp: messageData.timestamp,
          sender: messageData.sender,
          unread: true
        },
        unreadCount: 1
      });
    }

    // 更新通知系统
    if (window.notificationsPage) {
      window.notificationsPage.addMessageNotification(messageData);
    }

    // 如果当前正在查看该对话，标记为已读
    if (this.currentConversation && this.currentConversation.id === messageData.conversationId) {
      this.markConversationAsRead(messageData.conversationId);
    }

    // 触发UI更新
    this.updateUI();
  }

  // 发送消息
  sendMessage(conversationId, content) {
    const messageData = {
      id: 'msg_' + Date.now(),
      sender: this.currentUser,
      content: content,
      timestamp: '刚刚',
      conversationId: conversationId,
      status: 'sent'
    };

    // 更新对话
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.lastMessage = messageData;
      conversation.unreadCount = 0; // 自己发的消息不算未读
    }

    // 模拟发送到服务器
    setTimeout(() => {
      messageData.status = 'delivered';
      this.updateUI();
    }, 1000);

    this.updateUI();
    return messageData;
  }

  // 标记对话为已读
  markConversationAsRead(conversationId) {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation && conversation.lastMessage) {
      conversation.lastMessage.unread = false;
      conversation.unreadCount = 0;
    }

    // 更新通知系统
    if (window.notificationsPage) {
      window.notificationsPage.markMessageNotificationsAsRead(conversationId);
    }

    this.updateUI();
  }

  // 获取对话消息历史
  getConversationMessages(conversationId) {
    // 模拟消息历史
    const messages = [
      {
        id: 'msg_1',
        sender: 'user_2',
        content: '你好！最近在忙什么？',
        timestamp: '10分钟前',
        status: 'read'
      },
      {
        id: 'msg_2',
        sender: this.currentUser,
        content: '最近在学习React，感觉很有意思！',
        timestamp: '8分钟前',
        status: 'read'
      },
      {
        id: 'msg_3',
        sender: 'user_2',
        content: 'React确实很棒！我也在用。',
        timestamp: '5分钟前',
        status: 'read'
      }
    ];

    return messages;
  }

  // 创建新对话
  createConversation(userId, username) {
    const conversationId = 'dm_' + Date.now();
    const newConversation = {
      id: conversationId,
      type: 'direct_message',
      participant: {
        id: userId,
        username: username,
        avatar: username.charAt(0),
        online: true
      },
      lastMessage: null,
      unreadCount: 0
    };

    this.conversations.unshift(newConversation);
    return conversationId;
  }

  // 更新UI
  updateUI() {
    // 更新对话列表UI
    if (this.conversationsListElement) {
      this.renderConversationsList();
    }

    // 更新未读计数
    this.updateUnreadBadges();
  }

  // 更新未读徽章
  updateUnreadBadges() {
    const totalUnread = this.conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
    
    // 更新私信选项卡徽章
    const messageBadge = document.getElementById('messages-badge');
    if (messageBadge) {
      messageBadge.textContent = totalUnread > 0 ? totalUnread : '';
      messageBadge.style.display = totalUnread > 0 ? 'inline-block' : 'none';
    }

    // 更新导航栏私信徽章
    const navMessageBadge = document.querySelector('.nav-item[href="messages.html"] .unread-badge');
    if (navMessageBadge) {
      navMessageBadge.textContent = totalUnread > 0 ? totalUnread : '';
      navMessageBadge.style.display = totalUnread > 0 ? 'inline-block' : 'none';
    }
  }

  // 渲染对话列表
  renderConversationsList() {
    if (!this.conversationsListElement) return;

    this.conversationsListElement.innerHTML = this.conversations.map(conversation => {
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

    // 绑定点击事件
    this.bindConversationEvents();
  }

  // 绑定对话项事件
  bindConversationEvents() {
    const conversationItems = this.conversationsListElement?.querySelectorAll('.conversation-item');
    if (!conversationItems) return;

    conversationItems.forEach(item => {
      item.addEventListener('click', () => {
        const conversationId = item.getAttribute('data-conversation-id');
        this.openConversation(conversationId);
      });
    });
  }

  // 打开对话
  openConversation(conversationId) {
    this.currentConversation = this.conversations.find(c => c.id === conversationId);
    if (this.currentConversation) {
      this.markConversationAsRead(conversationId);
      
      // 跳转到对话页面或打开对话模态框
      if (window.location.pathname.includes('messages.html')) {
        this.renderConversationView();
      } else {
        window.location.href = 'messages.html?conversation=' + conversationId;
      }
    }
  }

  // 渲染对话视图
  renderConversationView() {
    // 在messages.html页面中实现具体对话界面
    console.log('渲染对话视图:', this.currentConversation);
  }
}

// 全局消息管理器实例
window.messagesManager = new MessagesManager();