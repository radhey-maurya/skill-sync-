// SkillSync Learning Extension Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('SkillSync Learning Extension installed successfully.');
});

async function getApiBase() {
  try {
    const result = await chrome.storage.local.get(['skillsync_base_url']);
    const origin = result.skillsync_base_url || 'http://localhost:5000';
    return `${origin}/api`;
  } catch (e) {
    return 'http://localhost:5000/api';
  }
}

async function getAuthToken() {
  const result = await chrome.storage.local.get(['skillsync_token']);
  return result.skillsync_token || null;
}

// Relay API requests from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'DETECT_VIDEO_SKILL') {
    handleDetectSkill(request.payload)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // async response
  }

  if (request.action === 'SAVE_VIDEO') {
    handleSaveVideo(request.payload)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (request.action === 'ADD_TO_ROADMAP') {
    handleAddToRoadmap(request.payload)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }

  if (request.action === 'MARK_COMPLETED') {
    handleMarkCompleted(request.payload)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }
});

async function handleDetectSkill(payload) {
  const apiBase = await getApiBase();
  const token = await getAuthToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${apiBase}/youtube/detect`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error detecting video skill.');
  return data;
}

async function handleSaveVideo(payload) {
  const apiBase = await getApiBase();
  const token = await getAuthToken();
  if (!token) throw new Error('Please log in via the SkillSync extension popup first.');

  const res = await fetch(`${apiBase}/youtube/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error saving video.');
  return data;
}

async function handleAddToRoadmap(payload) {
  const apiBase = await getApiBase();
  const token = await getAuthToken();
  if (!token) throw new Error('Please log in via the SkillSync extension popup first.');

  const res = await fetch(`${apiBase}/learning-plan/add-video`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error adding video to roadmap.');
  return data;
}

async function handleMarkCompleted(payload) {
  const apiBase = await getApiBase();
  const token = await getAuthToken();
  if (!token) throw new Error('Please log in via the SkillSync extension popup first.');

  const res = await fetch(`${apiBase}/youtube/${payload.videoId}/progress`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      status: 'Completed',
      title: payload.title,
      skill: payload.skill,
      topic: payload.topic
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error updating video progress.');
  return data;
}
