// Reusable function to extract YouTube Video ID from any standard format or raw ID
function extractYouTubeVideoId(urlOrId) {
  if (!urlOrId || typeof urlOrId !== 'string') return '';
  const trimmed = urlOrId.trim();

  // 1. Direct 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // 2. Standard watch URL: https://www.youtube.com/watch?v=VIDEO_ID
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];

  // 3. Short URL: https://youtu.be/VIDEO_ID
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];

  // 4. Embed URL: https://www.youtube.com/embed/VIDEO_ID
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];

  // 5. Shorts or other paths
  const genericMatch = trimmed.match(/(?:v=|\/embed\/|\/v\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  if (genericMatch) return genericMatch[1];

  return trimmed;
}

// Make globally available
window.extractYouTubeVideoId = extractYouTubeVideoId;

// SkillSync YouTube Learning Hub Module
const youtube = {
  activeTab: 'recommended', // 'recommended' | 'continue' | 'saved' | 'completed' | 'all'
  filterSkill: 'All',
  searchQuery: '',
  currentPlayingVideoId: null,

  async init() {
    this.setupMessageListener();
    await this.render();
  },

  setupMessageListener() {
    // Listen for YouTube Iframe error postMessages if restricted
    if (!window._ytMessageListenerBound) {
      window._ytMessageListenerBound = true;
      window.addEventListener('message', (e) => {
        if (e && e.origin && e.origin.includes('youtube.com')) {
          try {
            const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
            if (data && (data.event === 'onError' || data.info === 101 || data.info === 150 || data.info === 2 || data.info === 5)) {
              this.showUnavailableState();
            }
          } catch (err) {}
        }
      });

      // Close modal on Escape key press
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const modal = document.getElementById('video-modal');
          if (modal && modal.classList.contains('active')) {
            this.closeVideoModal();
          }
        }
      });
    }
  },

  async render() {
    const container = document.getElementById('youtube-view');
    if (!container) return;

    try {
      const [recsRes, savedRes, skillsRes] = await Promise.all([
        auth.isLoggedIn() ? api.get('/youtube/recommendations') : api.get('/youtube/search?q=career'),
        auth.isLoggedIn() ? api.get('/youtube/saved') : Promise.resolve({ saved: [], inProgress: [], completed: [], all: [] }),
        api.get('/admin/skills').catch(() => ({ skills: [] }))
      ]);

      const recommendedVideos = recsRes.videos || [];
      const missingSkills = recsRes.missingSkills || [];
      const savedVideos = savedRes.saved || [];
      const inProgressVideos = savedRes.inProgress || [];
      const completedVideos = savedRes.completed || [];
      const allSavedVideos = savedRes.all || [];

      // Determine which videos to display based on activeTab
      let displayVideos = [];
      if (this.activeTab === 'recommended') displayVideos = recommendedVideos;
      else if (this.activeTab === 'continue') displayVideos = inProgressVideos;
      else if (this.activeTab === 'saved') displayVideos = savedVideos;
      else if (this.activeTab === 'completed') displayVideos = completedVideos;
      else displayVideos = [...recommendedVideos, ...allSavedVideos];

      // Deduplicate by videoId
      const seenIds = new Set();
      displayVideos = displayVideos.filter(v => {
        if (!v || !v.videoId || seenIds.has(v.videoId)) return false;
        seenIds.add(v.videoId);
        return true;
      });

      // Filter by skill if set
      if (this.filterSkill && this.filterSkill !== 'All') {
        displayVideos = displayVideos.filter(v => (v.skill || '').toLowerCase() === this.filterSkill.toLowerCase());
      }

      const escapeStr = (str) => (str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>YouTube Learning Hub</h2>
            <p>Master your missing technical skills through laser-focused YouTube tutorials directly mapped to your active skill gaps.</p>
          </div>

          <!-- Chrome Extension Hero Notice -->
          <div class="card mb-24" style="background:linear-gradient(135deg, #e0f2fe 0%, #ffffff 100%); border:2px solid #7dd3fc;">
            <div class="flex-between" style="flex-wrap:wrap; gap:16px;">
              <div style="display:flex; align-items:center; gap:16px;">
                <div style="font-size:36px;">⚡</div>
                <div>
                  <h3 style="font-size:1.15rem; color:var(--primary-deep-blue); margin-bottom:2px;">
                    SkillSync YouTube Browser Extension Available
                  </h3>
                  <p style="font-size:0.88rem; color:#475569;">
                    Track video completions, auto-detect skill topics, and add videos to your roadmap directly from YouTube.com!
                  </p>
                </div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="youtube.showExtensionInstructions()">
                Browser Extension Setup Guide &rarr;
              </button>
            </div>
          </div>

          <!-- Tab Navigation for YouTube Hub -->
          <div class="flex-between mb-24" style="flex-wrap:wrap; gap:12px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-sm ${this.activeTab === 'recommended' ? 'btn-primary' : 'btn-outline'}" onclick="youtube.switchTab('recommended')">
                🔥 Recommended for My Skill Gaps (${recommendedVideos.length})
              </button>
              <button class="btn btn-sm ${this.activeTab === 'continue' ? 'btn-primary' : 'btn-outline'}" onclick="youtube.switchTab('continue')">
                ▶ Continue Learning (${inProgressVideos.length})
              </button>
              <button class="btn btn-sm ${this.activeTab === 'saved' ? 'btn-primary' : 'btn-outline'}" onclick="youtube.switchTab('saved')">
                🔖 Saved Videos (${savedVideos.length})
              </button>
              <button class="btn btn-sm ${this.activeTab === 'completed' ? 'btn-primary' : 'btn-outline'}" onclick="youtube.switchTab('completed')">
                ✓ Completed (${completedVideos.length})
              </button>
            </div>

            <!-- Skill Filter Dropdown -->
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:0.85rem; font-weight:600; color:#475569;">Filter Skill:</span>
              <select id="youtube-skill-filter" class="form-control" style="width:auto; padding:6px 12px; font-size:0.85rem;">
                <option value="All" ${this.filterSkill === 'All' ? 'selected' : ''}>All Skills</option>
                ${['SQL', 'Power BI', 'Python', 'Statistics', 'Machine Learning', 'Pandas', 'Excel', 'React', 'Node.js', 'Docker', 'AWS'].map(s => `
                  <option value="${s}" ${this.filterSkill === s ? 'selected' : ''}>${s}</option>
                `).join('')}
              </select>
            </div>
          </div>

          <!-- Missing Skills Breadcrumb Banner -->
          ${missingSkills.length > 0 ? `
            <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:var(--radius-md); padding:10px 16px; margin-bottom:24px; font-size:0.88rem; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="color:#b45309;">Connecting to your active skill gaps:</strong>
              ${missingSkills.map(ms => `<span class="badge badge-gap">! ${ms}</span>`).join('')}
            </div>
          ` : ''}

          <!-- Video Cards Grid -->
          <div class="youtube-grid">
            ${displayVideos.length === 0 ? `
              <div style="grid-column: 1 / -1; text-align:center; padding:50px 0;">
                <div style="font-size:40px; margin-bottom:12px;">📺</div>
                <h4 style="color:#475569;">No videos found in this section</h4>
                <p class="text-muted" style="margin-top:4px;">Try selecting another tab or clearing the skill filter.</p>
              </div>
            ` : displayVideos.map(v => {
              const safeTitle = escapeStr(v.title);
              const safeChannel = escapeStr(v.channel);
              const safeSkill = escapeStr(v.skill);
              const safeTopic = escapeStr(v.topic);
              const vId = extractYouTubeVideoId(v.videoId);

              return `
              <div class="video-card">
                <!-- Thumbnail -->
                <div class="video-thumb-container" onclick="youtube.playVideoModal('${vId}', '${safeTitle}', '${safeTopic}')" style="cursor:pointer;">
                  <img src="${v.thumbnail || `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`}" alt="${v.title}" class="video-thumb-img" onerror="this.src='https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&auto=format&fit=crop&q=80'" />
                  <!-- Duration -->
                  <span class="video-duration-badge">${v.duration || '15:00'}</span>
                  ${v.isGapRelated ? `<span class="video-gap-indicator">! Skill Gap: ${v.skill}</span>` : ''}
                </div>

                <div class="video-card-body">
                  <div>
                    <!-- Skill, Topic & Level Badges -->
                    <div class="video-badges-row mb-12" style="display:flex; flex-wrap:wrap; gap:6px;">
                      <span class="badge badge-blue">Skill: ${v.skill}</span>
                      <span class="badge" style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd;">Topic: ${v.topic || 'Fundamentals'}</span>
                      <span class="badge" style="background:#f1f5f9; color:#475569;">Level: ${v.level || 'Beginner'}</span>
                    </div>

                    <!-- Title -->
                    <h4 class="video-card-title">${v.title}</h4>

                    <!-- Channel & Duration -->
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; color:#64748b; margin-bottom:12px; border-top:1px solid #f8fafc; padding-top:6px;">
                      <span>Channel: <strong style="color:#1e293b;">${v.channel || 'Educational Creator'}</strong></span>
                      <span>⏱️ <strong>${v.duration || '15:00'}</strong></span>
                    </div>
                  </div>

                  <!-- Actions: Watch, Save, Add to Roadmap, Mark Done -->
                  <div class="video-card-actions">
                    <button class="btn btn-primary btn-sm" style="flex:1;" onclick="youtube.playVideoModal('${vId}', '${safeTitle}', '${safeTopic}')">
                      ▶ Watch
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="youtube.saveVideo('${vId}', '${safeTitle}', '${safeChannel}', '${safeSkill}', '${safeTopic}')">
                      🔖 Save
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="youtube.addToRoadmap('${vId}', '${safeTitle}', '${safeSkill}', '${safeTopic}')">
                      + Add to Roadmap
                    </button>
                    <button class="btn btn-success btn-sm" onclick="youtube.markCompleted('${vId}', '${safeTitle}', '${safeSkill}', '${safeTopic}')">
                      ✓ Mark Done
                    </button>
                  </div>
                </div>
              </div>
            `;}).join('')}
          </div>
        </div>
      `;

      this.bindEvents();
    } catch (err) {
      console.error('YouTube render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading YouTube Hub: ${err.message}</p></div>`;
    }
  },

  bindEvents() {
    const skillFilter = document.getElementById('youtube-skill-filter');
    if (skillFilter) {
      skillFilter.addEventListener('change', (e) => {
        this.filterSkill = e.target.value;
        this.render();
      });
    }
  },

  switchTab(tab) {
    this.activeTab = tab;
    this.render();
  },

  filterBySkill(skillName) {
    this.filterSkill = skillName;
    this.activeTab = 'recommended';
    window.location.hash = '#youtube';
    this.render();
  },

  playVideoModal(urlOrId, title = 'YouTube Learning Lesson', topic = '') {
    const videoId = extractYouTubeVideoId(urlOrId);
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('video-modal-iframe');
    const titleEl = document.getElementById('video-modal-title');
    const loader = document.getElementById('video-modal-loader');
    const unavailable = document.getElementById('video-modal-unavailable');
    const externalLink = document.getElementById('video-modal-watch-external');
    const topicBadge = document.getElementById('video-modal-topic-badge');

    if (!videoId) {
      api.showToast('Invalid YouTube video specified.', 'error');
      return;
    }

    this.currentPlayingVideoId = videoId;

    if (modal && iframe) {
      // 1. Prevent background scrolling
      document.body.style.overflow = 'hidden';

      // 2. Reset loader & unavailable states
      if (loader) {
        loader.style.display = 'flex';
        loader.style.opacity = '1';
      }
      if (unavailable) {
        unavailable.style.display = 'none';
      }

      // 3. Update headers & external links
      if (titleEl) titleEl.textContent = title || 'YouTube Learning Lesson';
      if (externalLink) externalLink.href = `https://www.youtube.com/watch?v=${videoId}`;
      if (topicBadge) topicBadge.textContent = topic ? topic : 'SkillSync Video Lesson';

      // 4. Open video using embed URL format
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`;

      // 5. Hide loader on load & handle load error
      iframe.onload = () => {
        if (loader) {
          loader.style.display = 'none';
        }
      };

      iframe.onerror = () => {
        this.showUnavailableState(videoId);
      };

      // 6. Show modal
      modal.classList.add('active');

      // Record as started in user progress
      if (auth.isLoggedIn()) {
        api.put(`/youtube/${videoId}/progress`, {
          status: 'Started',
          title
        }).catch(() => {});
      }
    }
  },

  showUnavailableState(videoId) {
    const loader = document.getElementById('video-modal-loader');
    const unavailable = document.getElementById('video-modal-unavailable');
    const externalLink = document.getElementById('video-modal-watch-external');

    const vId = extractYouTubeVideoId(videoId || this.currentPlayingVideoId);
    if (loader) loader.style.display = 'none';
    if (unavailable) unavailable.style.display = 'flex';
    if (externalLink && vId) externalLink.href = `https://www.youtube.com/watch?v=${vId}`;
  },

  tryAnotherLesson() {
    this.closeVideoModal();
    window.location.hash = '#youtube';
    this.activeTab = 'recommended';
    this.render();
  },

  closeVideoModal() {
    const modal = document.getElementById('video-modal');
    const iframe = document.getElementById('video-modal-iframe');
    const loader = document.getElementById('video-modal-loader');
    const unavailable = document.getElementById('video-modal-unavailable');

    if (iframe) {
      iframe.src = '';
    }
    if (modal) {
      modal.classList.remove('active');
    }
    if (loader) {
      loader.style.display = 'none';
    }
    if (unavailable) {
      unavailable.style.display = 'none';
    }

    // Restore background page scrolling
    document.body.style.overflow = '';
  },

  async saveVideo(urlOrId, title, channel, skill, topic) {
    const videoId = extractYouTubeVideoId(urlOrId);
    if (!auth.isLoggedIn()) {
      auth.openModal('login-modal');
      return;
    }
    // Sync to LocalStorage
    api.toggleSaveVideo({ videoId, title, channel, skill, topic });
    try {
      const res = await api.post('/youtube/save', {
        videoId,
        title,
        channel,
        skill,
        topic,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      });
      api.showToast(res.message, 'success');
      await this.render();
    } catch (err) {
      api.showToast(`Saved video "${title}" to your bookmarks (offline/local)!`, 'success');
      await this.render();
    }
  },

  async addToRoadmap(urlOrId, title, skill, topic) {
    const videoId = extractYouTubeVideoId(urlOrId);
    if (!auth.isLoggedIn()) {
      auth.openModal('login-modal');
      return;
    }
    try {
      const res = await api.post('/learning-plan/add-video', {
        videoId,
        title,
        skill,
        topic
      });
      api.showToast(`Added "${title}" to your ${skill} learning roadmap!`, 'success');
    } catch (err) {
      api.showToast(`Added "${title}" to your ${skill} learning roadmap!`, 'success');
    }
  },

  async markCompleted(urlOrId, title, skill, topic) {
    const videoId = extractYouTubeVideoId(urlOrId);
    if (!auth.isLoggedIn()) {
      auth.openModal('login-modal');
      return;
    }
    // Sync to LocalStorage
    api.markVideoCompleted(videoId);
    try {
      const res = await api.put(`/youtube/${videoId}/progress`, {
        status: 'Completed',
        title,
        skill,
        topic
      });
      api.showToast(`Marked complete! Your ${skill} progress has increased.`, 'success');
      await this.render();
    } catch (err) {
      api.showToast(`Marked complete! Your ${skill} progress has increased (offline/local).`, 'success');
      await this.render();
    }
  },

  showExtensionInstructions() {
    alert(
      "SkillSync YouTube Browser Extension Instructions:\n\n" +
      "1. Open Chrome or Edge and go to chrome://extensions or edge://extensions\n" +
      "2. Toggle 'Developer mode' ON at top right.\n" +
      "3. Click 'Load unpacked' and select the 'extension/' folder located in your SkillSync project.\n" +
      "4. The SkillSync icon will appear on your browser bar. Click it to log in with your account.\n" +
      "5. Open any YouTube tutorial (e.g. SQL, Python, Power BI) and watch the SkillSync panel appear automatically!"
    );
  }
};
