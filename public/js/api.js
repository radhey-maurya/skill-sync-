// SkillSync Centralized API Client & LocalStorage State Manager
const API_BASE = '/api';

const api = {
  // Safe LocalStorage helpers with automatic JSON parsing & error resilience
  storageGet(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null || item === undefined) return defaultValue;
      return JSON.parse(item);
    } catch (e) {
      console.warn(`[LocalStorage] Error parsing key '${key}':`, e);
      return defaultValue;
    }
  },

  storageSet(key, value) {
    try {
      if (value === undefined || value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn(`[LocalStorage] Error setting key '${key}':`, e);
    }
  },

  storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  },

  // Auth & Token management
  getToken() {
    return localStorage.getItem('skillsync_token') || null;
  },

  setToken(token) {
    if (token) localStorage.setItem('skillsync_token', token);
    else localStorage.removeItem('skillsync_token');
  },

  getUser() {
    return this.storageGet('skillsync_user', null);
  },

  setUser(user) {
    this.storageSet('skillsync_user', user);
  },

  // Profile data in LocalStorage
  getUserProfile() {
    const user = this.getUser();
    return user ? (user.profile || {}) : {};
  },

  updateUserProfile(profileUpdate) {
    const user = this.getUser() || { name: 'Alex Morgan', email: 'demo@skillsync.com', role: 'User' };
    user.profile = { ...(user.profile || {}), ...profileUpdate };
    this.setUser(user);
    return user;
  },

  // Resume Data in LocalStorage
  getResumeData() {
    return this.storageGet('skillsync_resume', {
      filename: 'alex_morgan_resume.pdf',
      skills: ['Python', 'SQL', 'Pandas', 'Excel', 'Git'],
      education: ['B.S. in Computer Science (2025)'],
      experience: ['Junior Data Analyst Intern (1 Year)'],
      uploadedAt: new Date().toISOString()
    });
  },

  setResumeData(resumeData) {
    this.storageSet('skillsync_resume', resumeData);
  },

  // Test State & Progress in LocalStorage
  getTestState() {
    return this.storageGet('skillsync_test_state', null);
  },

  setTestState(state) {
    this.storageSet('skillsync_test_state', state);
  },

  clearTestState() {
    this.storageRemove('skillsync_test_state');
  },

  // Test Scores & History in LocalStorage
  getTestScores() {
    return this.storageGet('skillsync_test_scores', []);
  },

  saveTestScore(scoreResult) {
    const history = this.getTestScores();
    // Add unique ID and timestamp if not present
    const record = {
      id: scoreResult.id || Date.now().toString(),
      date: new Date().toISOString(),
      ...scoreResult
    };
    history.unshift(record);
    this.storageSet('skillsync_test_scores', history);
    return record;
  },

  // Roadmap Progress in LocalStorage
  getRoadmapProgress() {
    return this.storageGet('skillsync_roadmap_progress', {
      completedTaskIds: ['sql-1', 'sql-2'],
      customTimeframe: '1 Month',
      lastUpdated: new Date().toISOString()
    });
  },

  saveRoadmapProgress(progress) {
    const current = this.getRoadmapProgress();
    this.storageSet('skillsync_roadmap_progress', { ...current, ...progress, lastUpdated: new Date().toISOString() });
  },

  // Saved Videos & YouTube bookmarks in LocalStorage
  getSavedVideos() {
    return this.storageGet('skillsync_saved_videos', []);
  },

  toggleSaveVideo(video) {
    let saved = this.getSavedVideos();
    const vidId = video.videoId || video;
    const existsIndex = saved.findIndex(v => (typeof v === 'string' ? v === vidId : v.videoId === vidId));

    if (existsIndex >= 0) {
      saved.splice(existsIndex, 1);
      this.storageSet('skillsync_saved_videos', saved);
      return false; // Removed
    } else {
      const entry = typeof video === 'object' ? video : { videoId: vidId, savedAt: new Date().toISOString() };
      saved.push(entry);
      this.storageSet('skillsync_saved_videos', saved);
      return true; // Added
    }
  },

  getCompletedVideos() {
    return this.storageGet('skillsync_completed_videos', ['HXV3zeRR3h4', '7S_tz1z_5bA', '0r5jFndxfl0']);
  },

  markVideoCompleted(videoId) {
    const completed = this.getCompletedVideos();
    if (!completed.includes(videoId)) {
      completed.push(videoId);
      this.storageSet('skillsync_completed_videos', completed);
    }
  },

  // HTTP API Request with intelligent LocalStorage cache & Offline resilience
  async request(endpoint, options = {}) {
    const headers = options.headers || {};
    const token = this.getToken();

    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const config = {
      ...options,
      headers
    };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 && !endpoint.includes('/auth/login')) {
          this.setToken(null);
          this.setUser(null);
          window.dispatchEvent(new CustomEvent('auth:logout'));
        }
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (err) {
      console.warn(`API Error [${endpoint}]:`, err.message);

      // Graceful Local Fallback if server is temporarily unreachable or offline
      if (endpoint === '/users/profile') {
        const user = this.getUser();
        if (user) return { success: true, user };
      }

      if (endpoint === '/youtube/saved') {
        return {
          success: true,
          saved: this.getSavedVideos(),
          completed: this.getCompletedVideos(),
          inProgress: [],
          all: this.getSavedVideos()
        };
      }

      if (endpoint === '/tests') {
        // Return default tests list if server is offline
        return {
          success: true,
          tests: [
            { id: 'sql', skill: 'SQL', title: 'SQL & Relational Databases Assessment', description: 'Test your proficiency in SQL queries, table joins, aggregate functions, subqueries, and indexing.', durationMinutes: 15, level: 'Intermediate', questionCount: 10 },
            { id: 'python', skill: 'Python', title: 'Python for Data Analysis & Programming', description: 'Evaluate core Python fundamentals, data structures, list comprehensions, lambda functions, and Pandas operations.', durationMinutes: 15, level: 'Intermediate', questionCount: 10 },
            { id: 'powerbi', skill: 'Power BI', title: 'Power BI & Data Visualization Assessment', description: 'Assess business intelligence concepts, DAX measures, data modeling, star schemas, and dashboard design principles.', durationMinutes: 15, level: 'Intermediate', questionCount: 10 },
            { id: 'machine-learning', skill: 'Machine Learning', title: 'Machine Learning & Predictive Modeling', description: 'Test your understanding of supervised vs. unsupervised algorithms, evaluation metrics, overfitting, and model validation.', durationMinutes: 15, level: 'Intermediate', questionCount: 10 },
            { id: 'webdev', skill: 'Web Development', title: 'Frontend & Full-Stack Web Development', description: 'Test your understanding of JavaScript ES6+, DOM manipulation, asynchronous programming, APIs, and modern CSS.', durationMinutes: 15, level: 'Intermediate', questionCount: 10 }
          ]
        };
      }

      throw err;
    }
  },

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    const isFormData = body instanceof FormData;
    return this.request(endpoint, {
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '✕';
    else if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-weight:bold;">${icon}</span>
        <span>${message}</span>
      </div>
      <button style="background:transparent;border:none;cursor:pointer;color:#94a3b8;font-size:16px;">&times;</button>
    `;

    toast.querySelector('button').onclick = () => toast.remove();
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 4500);
  }
};
