// SkillSync Content Script for YouTube
(function() {
  console.log('[SkillSync Extension] Content script loaded on YouTube.');

  let panelContainer = null;
  let lastVideoId = '';

  function extractYouTubeVideoId(urlOrId) {
    if (!urlOrId || typeof urlOrId !== 'string') return '';
    const trimmed = urlOrId.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch) return watchMatch[1];
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return shortMatch[1];
    const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];
    const genericMatch = trimmed.match(/(?:v=|\/embed\/|\/v\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
    if (genericMatch) return genericMatch[1];
    return trimmed;
  }

  function getVideoId() {
    return extractYouTubeVideoId(window.location.href);
  }

  function getVideoMetadata() {
    const videoId = getVideoId();
    if (!videoId) return null;

    // Grab video title from YouTube DOM
    let title = '';
    const titleEl = document.querySelector('h1.ytd-watch-metadata yt-formatted-string') || 
                    document.querySelector('h1.title yt-formatted-string') ||
                    document.querySelector('#title h1') ||
                    document.querySelector('ytd-watch-metadata #title h1');
    if (titleEl) title = titleEl.innerText.trim();

    // Grab channel name
    let channel = '';
    const channelEl = document.querySelector('ytd-channel-name a') || 
                      document.querySelector('#owner #channel-name a') ||
                      document.querySelector('#owner #channel-name');
    if (channelEl) channel = channelEl.innerText.trim();

    return {
      videoId,
      title: title || document.title.replace(' - YouTube', '').trim(),
      channel
    };
  }

  async function checkVideo() {
    const videoId = getVideoId();
    if (!videoId) {
      if (panelContainer) panelContainer.remove();
      lastVideoId = '';
      return;
    }
    if (videoId === lastVideoId) return;
    lastVideoId = videoId;

    // Wait a brief moment for YouTube title DOM to stabilize
    setTimeout(async () => {
      const meta = getVideoMetadata();
      if (!meta || !meta.title) return;

      try {
        chrome.runtime.sendMessage({
          action: 'DETECT_VIDEO_SKILL',
          payload: {
            videoId: meta.videoId,
            videoTitle: meta.title,
            channel: meta.channel
          }
        }, (response) => {
          if (response && response.success && response.data) {
            renderPanel(meta, response.data);
          }
        });
      } catch (e) {
        console.warn('[SkillSync Extension] Error checking video:', e);
      }
    }, 1500);
  }

  function renderPanel(meta, analysis) {
    if (panelContainer) panelContainer.remove();

    panelContainer = document.createElement('div');
    panelContainer.id = 'skillsync-floating-panel';
    panelContainer.className = 'skillsync-injected-panel';

    const isGap = analysis.isSkillGap;
    const badgeColor = isGap ? '#f59e0b' : '#10b981';
    const badgeText = isGap ? '! Skill Gap Match' : '✓ Verified Learning';

    panelContainer.innerHTML = `
      <div class="skillsync-panel-inner">
        <div class="skillsync-header">
          <div class="skillsync-logo-title">
            <span class="skillsync-icon">⚡</span>
            <strong>SkillSync Learning</strong>
          </div>
          <span class="skillsync-badge" style="background:${badgeColor}20; color:${badgeColor}; border:1px solid ${badgeColor}50;">
            ${badgeText}
          </span>
          <button class="skillsync-close-btn" title="Close">&times;</button>
        </div>

        <div class="skillsync-body">
          <div class="skillsync-meta-row">
            <span class="skillsync-label">Detected Skill:</span>
            <span class="skillsync-val"><strong>${analysis.detectedSkill}</strong></span>
          </div>
          <div class="skillsync-meta-row">
            <span class="skillsync-label">Learning Topic:</span>
            <span class="skillsync-val">${analysis.detectedTopic}</span>
          </div>

          <p class="skillsync-gap-note">
            ${isGap 
              ? `🔥 <strong>High Priority:</strong> This video directly targets your <strong>${analysis.detectedSkill}</strong> skill gap!` 
              : `This video strengthens your technical foundation in <strong>${analysis.detectedSkill}</strong>.`
            }
          </p>

          <div class="skillsync-actions">
            <button id="skillsync-add-roadmap-btn" class="skillsync-btn skillsync-btn-primary">
              + Add to Roadmap
            </button>
            <button id="skillsync-save-btn" class="skillsync-btn skillsync-btn-outline">
              Save Video
            </button>
            <button id="skillsync-complete-btn" class="skillsync-btn skillsync-btn-success">
              ✓ Mark Complete
            </button>
          </div>

          <div id="skillsync-status-msg" class="skillsync-status-msg"></div>

          <div class="skillsync-footer-link">
            <a href="http://localhost:5000" target="_blank">Open SkillSync Career Dashboard &rarr;</a>
          </div>
        </div>
      </div>
    `;

    // Inject styles
    injectStyles();

    // Attach to page (try below video title or float at bottom-right)
    const targetParent = document.querySelector('#secondary') || document.body;
    targetParent.prepend(panelContainer);

    // Bind action buttons
    panelContainer.querySelector('.skillsync-close-btn').addEventListener('click', () => {
      panelContainer.remove();
    });

    const statusEl = panelContainer.querySelector('#skillsync-status-msg');

    panelContainer.querySelector('#skillsync-add-roadmap-btn').addEventListener('click', () => {
      chrome.runtime.sendMessage({
        action: 'ADD_TO_ROADMAP',
        payload: {
          videoId: meta.videoId,
          title: meta.title,
          skill: analysis.detectedSkill,
          topic: analysis.detectedTopic
        }
      }, (res) => {
        showStatus(statusEl, res && res.success ? '✓ Added to your SkillSync Roadmap!' : 'Please log in to SkillSync first.', res && res.success);
      });
    });

    panelContainer.querySelector('#skillsync-save-btn').addEventListener('click', () => {
      chrome.runtime.sendMessage({
        action: 'SAVE_VIDEO',
        payload: {
          videoId: meta.videoId,
          title: meta.title,
          channel: meta.channel,
          skill: analysis.detectedSkill,
          topic: analysis.detectedTopic
        }
      }, (res) => {
        showStatus(statusEl, res && res.success ? '✓ Saved to your YouTube Learning dashboard!' : 'Please log in to SkillSync first.', res && res.success);
      });
    });

    panelContainer.querySelector('#skillsync-complete-btn').addEventListener('click', () => {
      chrome.runtime.sendMessage({
        action: 'MARK_COMPLETED',
        payload: {
          videoId: meta.videoId,
          title: meta.title,
          skill: analysis.detectedSkill,
          topic: analysis.detectedTopic
        }
      }, (res) => {
        showStatus(statusEl, res && res.success ? '✓ Marked complete! Progress updated.' : 'Please log in to SkillSync first.', res && res.success);
      });
    });
  }

  function showStatus(el, msg, success) {
    if (!el) return;
    el.innerText = msg;
    el.style.display = 'block';
    el.style.color = success ? '#059669' : '#dc2626';
    setTimeout(() => {
      if (el) el.style.display = 'none';
    }, 4000);
  }

  function injectStyles() {
    if (document.getElementById('skillsync-injected-css')) return;
    const style = document.createElement('style');
    style.id = 'skillsync-injected-css';
    style.textContent = `
      .skillsync-injected-panel {
        margin: 16px 0;
        background: #ffffff;
        border: 2px solid #38bdf8;
        border-radius: 12px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #1e293b;
        z-index: 9999;
        overflow: hidden;
      }
      .skillsync-panel-inner {
        padding: 16px;
      }
      .skillsync-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-bottom: 1px solid #e2e8f0;
        padding-bottom: 10px;
        margin-bottom: 12px;
      }
      .skillsync-logo-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 15px;
        color: #1e40af;
      }
      .skillsync-badge {
        font-size: 11px;
        font-weight: 700;
        padding: 3px 8px;
        border-radius: 20px;
      }
      .skillsync-close-btn {
        background: transparent;
        border: none;
        font-size: 20px;
        cursor: pointer;
        color: #64748b;
      }
      .skillsync-meta-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 13px;
      }
      .skillsync-label {
        color: #64748b;
      }
      .skillsync-val {
        color: #0f172a;
      }
      .skillsync-gap-note {
        font-size: 12px;
        line-height: 1.4;
        background: #f8fafc;
        border-left: 3px solid #f59e0b;
        padding: 8px 10px;
        margin: 10px 0;
        border-radius: 0 6px 6px 0;
      }
      .skillsync-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
      }
      .skillsync-btn {
        flex: 1 1 auto;
        padding: 8px 12px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        text-align: center;
        border: 1px solid transparent;
      }
      .skillsync-btn-primary {
        background: #1e40af;
        color: #ffffff;
      }
      .skillsync-btn-primary:hover {
        background: #38bdf8;
      }
      .skillsync-btn-outline {
        background: #ffffff;
        border-color: #cbd5e1;
        color: #334155;
      }
      .skillsync-btn-outline:hover {
        background: #f1f5f9;
      }
      .skillsync-btn-success {
        background: #10b981;
        color: #ffffff;
      }
      .skillsync-btn-success:hover {
        background: #059669;
      }
      .skillsync-status-msg {
        display: none;
        margin-top: 8px;
        font-size: 12px;
        font-weight: 600;
        text-align: center;
      }
      .skillsync-footer-link {
        margin-top: 12px;
        text-align: right;
        font-size: 11px;
      }
      .skillsync-footer-link a {
        color: #2563eb;
        text-decoration: none;
        font-weight: 600;
      }
      .skillsync-footer-link a:hover {
        text-decoration: underline;
      }
    `;
    document.head.appendChild(style);
  }

  // Observe navigation events on YouTube SPA
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      checkVideo();
    }
  }).observe(document, { subtree: true, childList: true });

  window.addEventListener('yt-navigate-finish', () => setTimeout(checkVideo, 1200));
  window.addEventListener('yt-page-data-updated', () => setTimeout(checkVideo, 1200));
  window.addEventListener('popstate', () => setTimeout(checkVideo, 1200));

  checkVideo();
})();
