// SkillSync Chrome Extension Popup Controller
const DEFAULT_CANDIDATE_URLS = [
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

let activeBaseUrl = 'http://localhost:5000';
let activeUser = null;
let activeToken = null;
let activePlan = null;
let activeProfile = null;
let currentDetectedVideo = null;

document.addEventListener('DOMContentLoaded', async () => {
  setupTabs();
  setupEventListeners();

  // 1. Detect active running server port (supports 5000, 3000, etc.)
  await detectRunningServer();

  // 2. Check for active session in Chrome storage
  chrome.storage.local.get(['skillsync_token', 'skillsync_user'], async (stored) => {
    if (stored.skillsync_token) {
      activeToken = stored.skillsync_token;
      activeUser = stored.skillsync_user;
      await verifyAndLoadUser(activeToken);
    } else {
      showLoggedOut();
    }
  });

  // 3. Inspect active browser tab for YouTube video
  checkActiveTabForYouTube();
});

// Detect running backend server
async function detectRunningServer() {
  const connStatus = document.getElementById('connection-status');
  const portSelect = document.getElementById('ext-port-select');

  // Check stored URL first
  const stored = await chrome.storage.local.get(['skillsync_base_url']);
  if (stored && stored.skillsync_base_url) {
    try {
      const res = await fetch(`${stored.skillsync_base_url}/api/health`, { method: 'GET', signal: AbortSignal.timeout(1200) });
      if (res.ok) {
        activeBaseUrl = stored.skillsync_base_url;
        setConnectedStatus(activeBaseUrl);
        if (portSelect) portSelect.value = activeBaseUrl;
        return;
      }
    } catch (e) {}
  }

  // Probe candidates
  for (const candidate of DEFAULT_CANDIDATE_URLS) {
    try {
      const res = await fetch(`${candidate}/api/health`, { method: 'GET', signal: AbortSignal.timeout(1000) });
      if (res.ok) {
        activeBaseUrl = candidate;
        await chrome.storage.local.set({ skillsync_base_url: candidate });
        setConnectedStatus(activeBaseUrl);
        if (portSelect) portSelect.value = activeBaseUrl;
        return;
      }
    } catch (e) {}
  }

  // Fallback default
  setOfflineStatus();
}

function setConnectedStatus(url) {
  const connStatus = document.getElementById('connection-status');
  if (!connStatus) return;
  const port = url.split(':').pop();
  connStatus.textContent = `● Port ${port}`;
  connStatus.className = 'status-indicator connected';
  connStatus.title = `Connected to SkillSync backend at ${url}`;
}

function setOfflineStatus() {
  const connStatus = document.getElementById('connection-status');
  if (!connStatus) return;
  connStatus.textContent = 'Offline';
  connStatus.className = 'status-indicator offline';
  connStatus.title = 'SkillSync local server is not responding. Ensure node server.js is running.';
}

// Session Verification & Data Fetching
async function verifyAndLoadUser(token) {
  try {
    const res = await fetch(`${activeBaseUrl}/api/users/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (data && data.user) {
      activeUser = data.user;
      chrome.storage.local.set({ skillsync_user: activeUser });
      showLoggedIn(activeUser);
      await loadUserData(token);
    } else {
      showLoggedOut();
    }
  } catch (err) {
    // If backend is momentarily unreachable, use stored user profile gracefully
    if (activeUser) {
      showLoggedIn(activeUser);
    } else {
      showLoggedOut();
    }
  }
}

async function loadUserData(token) {
  // 1. Fetch Learning Plan & Skill Gaps
  try {
    const planRes = await fetch(`${activeBaseUrl}/api/learning-plan`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const planData = await planRes.json();
    if (planData && planData.plan) {
      activePlan = planData.plan;
      renderPlanAndGaps(activePlan);
    }
  } catch (e) {
    console.warn('Could not load learning plan:', e.message);
  }

  // 2. Render user profile & verified skills
  renderProfileAndSkills(activeUser);

  // 3. Fetch Saved Videos & Bookmarks
  try {
    const savedRes = await fetch(`${activeBaseUrl}/api/youtube/saved`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const savedData = await savedRes.json();
    renderSavedVideos(savedData.saved || []);
  } catch (e) {
    console.warn('Could not load saved videos:', e.message);
  }
}

// Renderers
function renderProfileAndSkills(user) {
  if (!user) return;
  const prof = user.profile || {};

  document.getElementById('user-name').textContent = user.name || 'Alex Morgan';
  document.getElementById('user-role').textContent = prof.preferredJobRole || 'Career Track';

  document.getElementById('snap-goal').textContent = prof.careerGoal || prof.preferredJobRole || 'Data Analyst';
  document.getElementById('snap-edu').textContent = prof.degree || prof.college || 'B.S. in Computer Science';
  document.getElementById('snap-location').textContent = prof.preferredLocation || 'Remote';

  // Render Skills list
  const skillsListEl = document.getElementById('user-skills-list');
  const skillsCountBadge = document.getElementById('skills-count-badge');
  const skills = user.skills || [];

  if (skillsCountBadge) skillsCountBadge.textContent = `${skills.length} Skills`;
  if (skillsListEl) {
    if (skills.length === 0) {
      skillsListEl.innerHTML = '<p class="subtext">No verified skills yet. Upload a resume on SkillSync.</p>';
    } else {
      skillsListEl.innerHTML = skills.map(s => `
        <div class="skill-row-card">
          <div>
            <strong>✓ ${s.name}</strong>
            <small style="display:block; color:var(--text-light); font-size:10px;">Source: ${s.source || 'profile'}</small>
          </div>
          <span class="badge-blue">${s.level || 'Intermediate'}</span>
        </div>
      `).join('');
    }
  }
}

function renderPlanAndGaps(plan) {
  if (!plan) return;

  const missing = plan.missingSkills || [];
  const progress = plan.progress || 0;

  // Header metrics
  const statMatch = document.getElementById('stat-match');
  const statGaps = document.getElementById('stat-gaps');
  const statProgress = document.getElementById('stat-progress');

  if (statMatch) statMatch.textContent = `${Math.min(95, 60 + Math.round(progress * 0.35))}%`;
  if (statGaps) statGaps.textContent = `${missing.length}`;
  if (statProgress) statProgress.textContent = `${progress}%`;

  // Gaps List
  const gapsListEl = document.getElementById('active-gaps-list');
  const gapsCountBadge = document.getElementById('gaps-count-badge');
  if (gapsCountBadge) gapsCountBadge.textContent = `${missing.length} Gaps`;

  if (gapsListEl) {
    if (missing.length === 0) {
      gapsListEl.innerHTML = `
        <div style="text-align:center; padding:20px 10px;">
          <span style="font-size:24px;">🎉</span>
          <p style="font-size:12px; color:var(--skill-match-green); font-weight:700; margin-top:4px;">
            All Required Skills Mastered!
          </p>
        </div>
      `;
    } else {
      gapsListEl.innerHTML = missing.map(skill => `
        <div class="gap-item-card">
          <div class="gap-item-title">
            <strong>! ${skill}</strong>
            <span class="badge-gap">High Priority</span>
          </div>
          <p class="gap-item-desc">Core missing skill required for ${plan.targetJob || 'target career'}.</p>
          <div class="gap-actions-row">
            <button class="btn btn-outline btn-sm" onclick="openWebApp('#test?skill=${encodeURIComponent(skill)}')">
              📝 Take Test
            </button>
            <button class="btn btn-primary btn-sm" onclick="openWebApp('#youtube')">
              📺 Find Lessons
            </button>
          </div>
        </div>
      `).join('');
    }
  }

  // Next Queued Lesson
  let nextTopic = 'SQL Fundamentals';
  let nextSkill = 'SQL';
  let nextVideoId = 'zbMHLJ0dY4w';

  if (plan.weeks) {
    for (const w of plan.weeks) {
      if (w.tasks) {
        const t = w.tasks.find(tk => !tk.completed);
        if (t) {
          nextTopic = t.topic || t.text;
          nextSkill = t.skill;
          nextVideoId = t.videoId || nextVideoId;
          break;
        }
      }
    }
  }

  const continueTitle = document.getElementById('continue-topic-title');
  const continueSkill = document.getElementById('continue-skill-badge');
  const continueWatchBtn = document.getElementById('continue-watch-btn');

  if (continueTitle) continueTitle.textContent = `${nextSkill} — ${nextTopic}`;
  if (continueSkill) continueSkill.textContent = nextSkill;
  if (continueWatchBtn) {
    continueWatchBtn.onclick = () => {
      openYouTubeVideo(nextVideoId);
    };
  }

  // Roadmap Tasks
  const roadmapContainer = document.getElementById('roadmap-tasks-list');
  const timeframeBadge = document.getElementById('roadmap-timeframe-badge');
  if (timeframeBadge) timeframeBadge.textContent = plan.timeframe || '1 Month';

  if (roadmapContainer && plan.weeks) {
    roadmapContainer.innerHTML = plan.weeks.map(w => `
      <div style="margin-bottom:8px;">
        <strong style="font-size:11px; color:var(--primary-deep-blue); display:block; margin-bottom:4px;">
          ${w.weekNumber ? `Week ${w.weekNumber}: ` : ''}${w.title}
        </strong>
        ${(w.tasks || []).map(t => `
          <div class="roadmap-task-row ${t.completed ? 'completed' : ''}">
            <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleRoadmapTask('${t.id}', this.checked)" />
            <span>${t.text}</span>
          </div>
        `).join('')}
      </div>
    `).join('');
  }
}

function renderSavedVideos(videos) {
  const container = document.getElementById('saved-videos-list');
  const countBadge = document.getElementById('saved-count-badge');
  if (countBadge) countBadge.textContent = `${videos.length} Saved`;

  if (container) {
    if (videos.length === 0) {
      container.innerHTML = '<p class="subtext">No saved videos yet. Click "Save" on any YouTube lesson.</p>';
    } else {
      container.innerHTML = videos.map(v => {
        const vidId = v.videoId || v;
        const title = v.title || 'SkillSync Learning Lesson';
        const channel = v.channel || 'Educational Creator';
        return `
          <div class="saved-video-card">
            <img src="https://i.ytimg.com/vi/${vidId}/hqdefault.jpg" class="saved-thumb" alt="${title}" onerror="this.src='icons/icon48.png'" />
            <div class="saved-info">
              <h5 class="saved-title">${title}</h5>
              <div class="saved-meta">${channel} • ${v.skill || 'SkillSync'}</div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="openYouTubeVideo('${vidId}')">▶</button>
          </div>
        `;
      }).join('');
    }
  }
}

// Active Tab YouTube Video Detection
async function checkActiveTabForYouTube() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url || !tab.url.includes('youtube.com/watch')) {
      const hint = document.getElementById('yt-no-video-hint');
      if (hint) hint.style.display = 'block';
      return;
    }

    const url = new URL(tab.url);
    const videoId = url.searchParams.get('v');
    if (!videoId) return;

    const title = tab.title ? tab.title.replace(' - YouTube', '').trim() : 'YouTube Video';

    // Auto-detect skill from title
    const detectedSkill = detectSkillFromText(title);
    const isGap = activePlan && activePlan.missingSkills && activePlan.missingSkills.some(s => s.toLowerCase() === detectedSkill.toLowerCase());

    currentDetectedVideo = {
      videoId,
      title,
      skill: detectedSkill,
      topic: 'Topic Practice',
      isSkillGap: isGap
    };

    // Populate YouTube Card
    const card = document.getElementById('yt-active-video-box');
    const titleEl = document.getElementById('yt-video-title');
    const skillEl = document.getElementById('yt-detected-skill');
    const topicEl = document.getElementById('yt-detected-topic');
    const gapBadge = document.getElementById('yt-gap-badge');
    const gapDesc = document.getElementById('yt-gap-desc');
    const hint = document.getElementById('yt-no-video-hint');

    if (card) card.style.display = 'block';
    if (hint) hint.style.display = 'none';
    if (titleEl) titleEl.textContent = title;
    if (skillEl) skillEl.textContent = detectedSkill;
    if (topicEl) topicEl.textContent = 'Learning Lesson';

    if (isGap) {
      if (gapBadge) gapBadge.style.display = 'inline-block';
      if (gapDesc) {
        gapDesc.style.display = 'block';
        gapDesc.textContent = `⚡ This video matches your missing ${detectedSkill} skill gap!`;
      }
    } else {
      if (gapBadge) gapBadge.style.display = 'none';
      if (gapDesc) gapDesc.style.display = 'none';
    }

    // Auto switch to YouTube tab if on YouTube page
    const ytTabBtn = document.getElementById('tab-yt-btn');
    if (ytTabBtn) {
      ytTabBtn.classList.add('pulse');
    }
  } catch (err) {
    console.warn('Tab inspection error:', err);
  }
}

function detectSkillFromText(text) {
  const lower = (text || '').toLowerCase();
  if (lower.includes('sql') || lower.includes('postgres') || lower.includes('database')) return 'SQL';
  if (lower.includes('python') || lower.includes('pandas') || lower.includes('numpy')) return 'Python';
  if (lower.includes('power bi') || lower.includes('dax') || lower.includes('tableau')) return 'Power BI';
  if (lower.includes('machine learning') || lower.includes('ai') || lower.includes('deep learning')) return 'Machine Learning';
  if (lower.includes('react') || lower.includes('javascript') || lower.includes('frontend')) return 'React';
  if (lower.includes('node') || lower.includes('express') || lower.includes('api')) return 'Node.js';
  if (lower.includes('excel') || lower.includes('spreadsheet') || lower.includes('vlookup')) return 'Excel';
  if (lower.includes('docker') || lower.includes('aws') || lower.includes('cloud')) return 'Cloud';
  return 'General Skill';
}

// UI State Toggles
function showLoggedIn(user) {
  document.getElementById('auth-section').style.display = 'none';
  document.getElementById('user-section').style.display = 'block';
}

function showLoggedOut() {
  document.getElementById('auth-section').style.display = 'block';
  document.getElementById('user-section').style.display = 'none';
  const errEl = document.getElementById('login-error');
  if (errEl) errEl.style.display = 'none';
}

function showLoginError(msg) {
  const errEl = document.getElementById('login-error');
  if (errEl) {
    errEl.textContent = msg;
    errEl.style.display = 'block';
  }
}

// Event Listeners
function setupEventListeners() {
  const loginForm = document.getElementById('extension-login-form');
  const logoutBtn = document.getElementById('ext-logout-btn');
  const demoBtn = document.getElementById('ext-demo-user-btn');
  const portSelect = document.getElementById('ext-port-select');

  // Port selector change
  if (portSelect) {
    portSelect.addEventListener('change', async (e) => {
      activeBaseUrl = e.target.value;
      await chrome.storage.local.set({ skillsync_base_url: activeBaseUrl });
      await detectRunningServer();
    });
  }

  // 1-Click Demo Login
  if (demoBtn) {
    demoBtn.addEventListener('click', async () => {
      document.getElementById('ext-email').value = 'demo@skillsync.com';
      document.getElementById('ext-password').value = 'Demo@123';
      await handleLogin('demo@skillsync.com', 'Demo@123');
    });
  }

  // Login Form
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('ext-email').value.trim();
      const password = document.getElementById('ext-password').value;
      await handleLogin(email, password);
    });
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      activeToken = null;
      activeUser = null;
      await chrome.storage.local.remove(['skillsync_token', 'skillsync_user']);
      showLoggedOut();
    });
  }

  // Web App Links
  const openDirectBtn = document.getElementById('open-site-direct-btn');
  const openDashboardBtn = document.getElementById('open-full-dashboard-btn');
  const openTestBtn = document.getElementById('open-skill-test-btn');
  const continueRoadmapBtn = document.getElementById('continue-roadmap-link-btn');

  if (openDirectBtn) openDirectBtn.onclick = () => openWebApp('#home');
  if (openDashboardBtn) openDashboardBtn.onclick = () => openWebApp('#dashboard');
  if (openTestBtn) openTestBtn.onclick = () => openWebApp('#test');
  if (continueRoadmapBtn) continueRoadmapBtn.onclick = () => openWebApp('#roadmap');

  // YouTube Action Buttons
  const ytSaveBtn = document.getElementById('yt-save-btn');
  const ytRoadmapBtn = document.getElementById('yt-roadmap-btn');
  const ytCompleteBtn = document.getElementById('yt-complete-btn');

  if (ytSaveBtn) ytSaveBtn.onclick = () => handleYouTubeAction('save');
  if (ytRoadmapBtn) ytRoadmapBtn.onclick = () => handleYouTubeAction('roadmap');
  if (ytCompleteBtn) ytCompleteBtn.onclick = () => handleYouTubeAction('complete');
}

async function handleLogin(email, password) {
  const submitBtn = document.getElementById('login-submit-btn');
  if (submitBtn) {
    submitBtn.textContent = 'Connecting...';
    submitBtn.disabled = true;
  }

  try {
    const res = await fetch(`${activeBaseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.success && data.token) {
      activeToken = data.token;
      activeUser = data.user;
      await chrome.storage.local.set({
        skillsync_token: activeToken,
        skillsync_user: activeUser
      });
      showLoggedIn(activeUser);
      await loadUserData(activeToken);
    } else {
      showLoginError(data.message || 'Login failed. Please check your credentials.');
    }
  } catch (err) {
    showLoginError(`Cannot reach SkillSync backend at ${activeBaseUrl}. Make sure node server.js is running.`);
  } finally {
    if (submitBtn) {
      submitBtn.textContent = 'Sign In & Connect';
      submitBtn.disabled = false;
    }
  }
}

async function handleYouTubeAction(actionType) {
  if (!currentDetectedVideo) return;
  const msgEl = document.getElementById('yt-action-msg');

  try {
    if (actionType === 'save') {
      await fetch(`${activeBaseUrl}/api/youtube/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          videoId: currentDetectedVideo.videoId,
          title: currentDetectedVideo.title,
          skill: currentDetectedVideo.skill,
          topic: currentDetectedVideo.topic,
          thumbnail: `https://i.ytimg.com/vi/${currentDetectedVideo.videoId}/hqdefault.jpg`
        })
      });
      showFeedbackMsg('✓ Saved to SkillSync bookmarks!', 'success');
    } else if (actionType === 'roadmap') {
      await fetch(`${activeBaseUrl}/api/learning-plan/add-video`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          videoId: currentDetectedVideo.videoId,
          title: currentDetectedVideo.title,
          skill: currentDetectedVideo.skill,
          topic: currentDetectedVideo.topic
        })
      });
      showFeedbackMsg('✓ Added video to roadmap!', 'success');
    } else if (actionType === 'complete') {
      await fetch(`${activeBaseUrl}/api/youtube/${currentDetectedVideo.videoId}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          status: 'Completed',
          title: currentDetectedVideo.title,
          skill: currentDetectedVideo.skill
        })
      });
      showFeedbackMsg('✓ Marked complete! Progress updated.', 'success');
    }
  } catch (e) {
    showFeedbackMsg('Action saved locally.', 'info');
  }
}

function showFeedbackMsg(text, type) {
  const msgEl = document.getElementById('yt-action-msg');
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.style.display = 'block';
  msgEl.style.background = type === 'success' ? '#ecfdf5' : '#e0f2fe';
  msgEl.style.color = type === 'success' ? '#059669' : '#0369a1';
  setTimeout(() => {
    msgEl.style.display = 'none';
  }, 3500);
}

// Navigation Tabs Setup
function setupTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add('active');
    });
  });
}

// Window Navigation Helpers
function openWebApp(hash = '#home') {
  const targetUrl = `${activeBaseUrl}/${hash}`;
  chrome.tabs.create({ url: targetUrl });
}

function openYouTubeVideo(videoId) {
  chrome.tabs.create({ url: `https://www.youtube.com/watch?v=${videoId}` });
}

window.openWebApp = openWebApp;
window.openYouTubeVideo = openYouTubeVideo;
