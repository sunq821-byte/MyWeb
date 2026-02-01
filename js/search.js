// SocialHub 搜索功能模块 - 动态内容替换系统

class SearchPage {
  constructor() {
    this.searchQuery = '';
    this.currentView = 'default'; // 'default' | 'results'
    this.searchResults = [];
    this.isSearching = false;
    this.searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadInitialData();
    this.setupMobileMenu();
    this.setupSearchSuggestions();
    this.displaySearchHistory();
  }

  setupEventListeners() {
    // 搜索框事件
    const searchInput = document.getElementById('search-input');
    const cancelBtn = document.getElementById('cancel-search');
    const clearHistoryBtn = document.getElementById('clear-history');
    const userInfoCard = document.getElementById('user-info-card');

    searchInput.addEventListener('input', (e) => this.handleSearchInput(e));
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.performSearch();
    });

    // 取消按钮事件
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        searchInput.value = '';
        this.showDefaultView();
      });
    }

    // 清除历史记录事件
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', () => this.clearSearchHistory());
    }

    // 用户信息卡片点击事件
    if (userInfoCard) {
      userInfoCard.addEventListener('click', () => {
        this.navigateToProfile();
      });
    }

    // 热门搜索标签事件
    const trendTags = document.querySelectorAll('.trend-tag');
    trendTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const tagText = tag.textContent;
        searchInput.value = tagText;
        this.searchQuery = tagText;
        this.performSearch();
      });
    });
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

  setupSearchSuggestions() {
    const searchInput = document.getElementById('search-input');

    searchInput.addEventListener('focus', () => {
      this.showSearchSuggestions();
    });

    searchInput.addEventListener('blur', () => {
      // 延迟隐藏以允许点击建议项
      setTimeout(() => {
        this.hideSearchSuggestions();
      }, 200);
    });
  }

  async loadInitialData() {
    await Promise.all([
      this.loadRecommendations(),
      this.loadTrendingData()
    ]);
  }

  async loadRecommendations() {
    try {
      const feedContainer = document.getElementById('recommendation-feed');
      if (!feedContainer) return;

      // 模拟推荐内容数据
      const recommendations = [
        {
          id: 1,
          username: '前端开发者',
          handle: '@frontend_dev',
          content: '今天学习了React 18的新特性，感觉并发渲染真的很强大！',
          timestamp: '2小时前',
          likes: 42,
          comments: 8
        },
        {
          id: 2,
          username: '设计达人',
          handle: '@design_expert',
          content: '分享一些CSS Grid布局的实用技巧，让你的网页布局更加灵活！',
          timestamp: '4小时前',
          likes: 28,
          comments: 5
        },
        {
          id: 3,
          username: '技术博主',
          handle: '@tech_blogger',
          content: 'TypeScript的类型系统真的能提高代码质量，强烈推荐学习！',
          timestamp: '6小时前',
          likes: 35,
          comments: 12
        }
      ];

      feedContainer.innerHTML = recommendations.map(post => `
        <div class="search-result-card">
          <div class="search-result-header">
            <div class="search-result-avatar">${post.username.charAt(0)}</div>
            <div class="search-result-user">
              <div class="search-result-username">${post.username}</div>
              <div class="search-result-handle">${post.handle}</div>
            </div>
          </div>
          <div class="search-result-content">${post.content}</div>
          <div class="search-result-meta">
            <span>${post.timestamp}</span>
            <span>❤️ ${post.likes}</span>
            <span>💬 ${post.comments}</span>
          </div>
        </div>
      `).join('');

    } catch (error) {
      console.error('加载推荐内容失败:', error);
    }
  }

  async loadTrendingData() {
    // 热门搜索数据已在HTML中静态定义
    // 这里可以添加动态加载逻辑
  }

  handleSearchInput(e) {
    const query = e.target.value.trim();
    this.searchQuery = query;

    if (query.length > 0) {
      this.showSearchSuggestions();
    } else {
      this.hideSearchSuggestions();
    }
  }

  showSearchSuggestions() {
    // 这里可以实现搜索建议功能
    // 暂时简化实现
  }

  hideSearchSuggestions() {
    // 隐藏搜索建议
  }

  async performSearch() {
    const query = this.searchQuery.trim();

    if (!query) {
      this.showDefaultView();
      return;
    }

    if (this.isSearching) return;

    this.isSearching = true;
    this.showLoading();

    try {
      // 模拟搜索延迟
      await new Promise(resolve => setTimeout(resolve, 500));

      // 模拟搜索结果
      const results = await this.searchPosts(query);
      this.searchResults = results;

      // 添加到搜索历史
      this.addToSearchHistory(query);

      this.showSearchResults(query, results);

    } catch (error) {
      console.error('搜索失败:', error);
      this.showError('搜索失败，请稍后重试');
    } finally {
      this.isSearching = false;
      this.hideLoading();
    }
  }

  async searchPosts(query) {
    // 模拟搜索逻辑
    const allPosts = [
      {
        id: 1,
        username: '前端开发者',
        handle: '@frontend_dev',
        content: '今天学习了React 18的新特性，感觉并发渲染真的很强大！',
        timestamp: '2小时前',
        likes: 42,
        comments: 8,
        relevance: 0.9
      },
      {
        id: 2,
        username: '设计达人',
        handle: '@design_expert',
        content: '分享一些CSS Grid布局的实用技巧，让你的网页布局更加灵活！',
        timestamp: '4小时前',
        likes: 28,
        comments: 5,
        relevance: 0.7
      },
      {
        id: 3,
        username: '技术博主',
        handle: '@tech_blogger',
        content: 'TypeScript的类型系统真的能提高代码质量，强烈推荐学习！',
        timestamp: '6小时前',
        likes: 35,
        comments: 12,
        relevance: 0.6
      },
      {
        id: 4,
        username: 'Web开发专家',
        handle: '@web_dev_expert',
        content: 'Vue 3的Composition API让代码组织更加清晰，值得学习！',
        timestamp: '8小时前',
        likes: 31,
        comments: 7,
        relevance: 0.5
      }
    ];

    // 简单的关键词匹配
    const filteredPosts = allPosts.filter(post =>
      post.content.toLowerCase().includes(query.toLowerCase()) ||
      post.username.toLowerCase().includes(query.toLowerCase())
    );

    // 按相关性排序
    return filteredPosts.sort((a, b) => b.relevance - a.relevance);
  }

  showDefaultView() {
    const defaultView = document.getElementById('search-default-view');
    const resultsView = document.getElementById('search-results-view');

    defaultView.style.display = 'flex';
    resultsView.style.display = 'none';
    this.currentView = 'default';
  }

  showSearchResults(query, results) {
    const defaultView = document.getElementById('search-default-view');
    const resultsView = document.getElementById('search-results-view');
    const resultsContainer = document.getElementById('search-results-container');
    const resultsTitle = document.getElementById('search-results-title');
    const resultsCount = document.getElementById('search-results-count');

    // 更新标题和计数
    resultsTitle.textContent = `搜索 "${query}" 的结果`;
    resultsCount.textContent = `${results.length} 条结果`;

    // 生成搜索结果
    if (results.length > 0) {
      resultsContainer.innerHTML = results.map(post => `
        <div class="search-result-card" onclick="searchPage.viewPostDetail(${post.id})">
          <div class="search-result-header">
            <div class="search-result-avatar">${post.username.charAt(0)}</div>
            <div class="search-result-user">
              <div class="search-result-username">${post.username}</div>
              <div class="search-result-handle">${post.handle}</div>
            </div>
          </div>
          <div class="search-result-content">${this.highlightKeywords(post.content, query)}</div>
          <div class="search-result-meta">
            <span>${post.timestamp}</span>
            <span>❤️ ${post.likes}</span>
            <span>💬 ${post.comments}</span>
          </div>
        </div>
      `).join('');
    } else {
      resultsContainer.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">🔍</div>
          <h3>没有找到相关结果</h3>
          <p>尝试使用其他关键词或检查拼写</p>
        </div>
      `;
    }

    // 切换视图
    defaultView.style.display = 'none';
    resultsView.style.display = 'block';
    this.currentView = 'results';
  }

  highlightKeywords(content, query) {
    const keywords = query.toLowerCase().split(' ').filter(k => k.length > 0);
    let highlighted = content;

    keywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });

    return highlighted;
  }

  showLoading() {
    const loading = document.getElementById('search-loading');
    if (loading) {
      loading.style.display = 'flex';
    }
  }

  hideLoading() {
    const loading = document.getElementById('search-loading');
    if (loading) {
      loading.style.display = 'none';
    }
  }

  showError(message) {
    // 可以添加错误提示功能
    console.error(message);
  }

  async refreshRecommendations() {
    const refreshBtn = document.getElementById('refresh-feed');
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = '🔄';
    }

    await this.loadRecommendations();

    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.innerHTML = '🔄';
    }
  }

  viewPostDetail(postId) {
    // 这里可以实现查看帖子详情的功能
    console.log('查看帖子详情:', postId);
    // 可以跳转到详情页或在当前页面显示详情
  }

  clearSearch() {
    const searchInput = document.getElementById('search-input');
    searchInput.value = '';
    this.searchQuery = '';
    this.showDefaultView();
  }

  // 搜索历史管理
  addToSearchHistory(query) {
    if (!query.trim()) return;

    // 移除重复项
    this.searchHistory = this.searchHistory.filter(item => item !== query);

    // 添加到历史记录开头
    this.searchHistory.unshift(query);

    // 限制历史记录数量
    if (this.searchHistory.length > 10) {
      this.searchHistory = this.searchHistory.slice(0, 10);
    }

    // 保存到本地存储
    localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));

    // 更新显示
    this.displaySearchHistory();
  }

  clearSearchHistory() {
    this.searchHistory = [];
    localStorage.removeItem('searchHistory');
    this.displaySearchHistory();
  }

  displaySearchHistory() {
    const historyContainer = document.getElementById('search-history');
    if (!historyContainer) return;

    if (this.searchHistory.length === 0) {
      historyContainer.innerHTML = '<p class="no-history">暂无搜索历史</p>';
      return;
    }

    historyContainer.innerHTML = this.searchHistory.map(item => `
      <div class="history-item">
        <span class="history-query">${item}</span>
        <button class="history-remove" data-query="${item}" aria-label="删除此搜索记录">
          <span>✕</span>
        </button>
      </div>
    `).join('');

    // 添加删除按钮事件
    const removeButtons = historyContainer.querySelectorAll('.history-remove');
    removeButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.stopPropagation();
        const query = button.getAttribute('data-query');
        this.removeFromSearchHistory(query);
      });
    });

    // 添加点击历史项事件
    const historyItems = historyContainer.querySelectorAll('.history-item');
    historyItems.forEach(item => {
      item.addEventListener('click', () => {
        const query = item.querySelector('.history-query').textContent;
        const searchInput = document.getElementById('search-input');
        searchInput.value = query;
        this.searchQuery = query;
        this.performSearch();
      });
    });
  }

  removeFromSearchHistory(query) {
    this.searchHistory = this.searchHistory.filter(item => item !== query);
    localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
    this.displaySearchHistory();
  }

  // 导航到个人页
  navigateToProfile() {
    window.location.href = 'profile.html';
  }
}

// 初始化搜索页面
let searchPage;
document.addEventListener('DOMContentLoaded', () => {
  searchPage = new SearchPage();
});

// 全局函数，用于从其他页面调用
window.openTweetModal = function () {
  // 这里可以添加发布推文的功能
  console.log('打开发布推文模态框');
};

window.searchPage = searchPage;