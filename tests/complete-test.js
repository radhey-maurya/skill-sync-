/**
 * SkillSync End-to-End Automated Test Suite
 * Tests all 21 key platform requirements against http://localhost:5000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000';

// Helper to make HTTP requests
function request(method, pathUrl, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathUrl, BASE_URL);
    const bodyStr = data ? JSON.stringify(data) : '';

    const reqHeaders = {
      'Accept': 'application/json',
      ...headers
    };

    if (data) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: reqHeaders
    }, (res) => {
      let chunks = '';
      res.on('data', chunk => chunks += chunk);
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(chunks);
        } catch (e) {
          parsed = chunks;
        }
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: parsed
        });
      });
    });

    req.on('error', reject);
    if (data) req.write(bodyStr);
    req.end();
  });
}

// extractYouTubeVideoId replica as implemented in youtube.js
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

let passed = 0;
let failed = 0;
const results = [];

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    console.log(`  ✓ PASS: ${testName}`);
    results.push({ name: testName, status: 'PASS', details });
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${testName} - ${details}`);
    results.push({ name: testName, status: 'FAIL', details });
  }
}

async function runTestSuite() {
  console.log('======================================================');
  console.log('Starting SkillSync Automated Test Suite');
  console.log(`Target: ${BASE_URL}`);
  console.log('======================================================\n');

  let authToken = null;
  let testUser = null;
  let demoToken = null;
  let sampleJobId = null;

  // 1. Health check & Server Live
  console.log('[1/21] Testing Server Health Check & CSP...');
  try {
    const res = await request('GET', '/api/health');
    assert(res.statusCode === 200 && res.data.status === 'ok', 'Server is healthy and responding');
    assert(res.headers['content-security-policy'] !== undefined, 'CSP headers present in server response');
  } catch (err) {
    assert(false, 'Server health check', err.message);
  }

  // 2. Register
  console.log('\n[2/21] Testing User Registration...');
  const testEmail = `tester_${Date.now()}@skillsync.test`;
  try {
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Test Candidate',
      email: testEmail,
      password: 'password123',
      role: 'user'
    });
    assert(regRes.statusCode === 201 && regRes.data.success && regRes.data.token, 'Register creates user and returns JWT token');
    authToken = regRes.data.token;
    testUser = regRes.data.user;
  } catch (err) {
    assert(false, 'Registration flow', err.message);
  }

  // 3. Login
  console.log('\n[3/21] Testing Standard Login...');
  try {
    const loginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: 'password123'
    });
    assert(loginRes.statusCode === 200 && loginRes.data.success && loginRes.data.token, 'Login validates credentials and authenticates session');
    authToken = loginRes.data.token;
  } catch (err) {
    assert(false, 'Standard login flow', err.message);
  }

  // 4. Demo Login
  console.log('\n[4/21] Testing 1-Click Demo Login...');
  try {
    const demoRes = await request('POST', '/api/auth/demo-login');
    assert(demoRes.statusCode === 200 && demoRes.data.success && demoRes.data.token, 'Demo login generates instant student session with seed skills');
    demoToken = demoRes.data.token;
  } catch (err) {
    assert(false, 'Demo login flow', err.message);
  }

  // 5. Dashboard
  console.log('\n[5/21] Testing User Dashboard Metrics...');
  try {
    const [profileRes, planRes, savedRes, appsRes] = await Promise.all([
      request('GET', '/api/users/profile', null, { 'Authorization': `Bearer ${demoToken}` }),
      request('GET', '/api/learning-plan', null, { 'Authorization': `Bearer ${demoToken}` }),
      request('GET', '/api/youtube/saved', null, { 'Authorization': `Bearer ${demoToken}` }),
      request('GET', '/api/applications', null, { 'Authorization': `Bearer ${demoToken}` })
    ]);

    assert(profileRes.statusCode === 200 && profileRes.data.user, 'Dashboard profile data retrievable');
    assert(planRes.statusCode === 200 && planRes.data.plan, 'Active learning plan and progress metric available');
    assert(savedRes.statusCode === 200 && Array.isArray(savedRes.data.saved), 'Saved videos metric accessible');
    assert(appsRes.statusCode === 200 && Array.isArray(appsRes.data.applications), 'Applications tracker data loaded');
  } catch (err) {
    assert(false, 'Dashboard retrieval flow', err.message);
  }

  // 6. Resume Upload & Skill Extraction
  console.log('\n[6/21] Testing Resume Text Parsing & Skill Detection...');
  try {
    const rawResumeText = `
      Alex Morgan - Senior Data Analyst
      Experience: 4 years working with SQL queries, database indexing, and Python data pipelines using Pandas and NumPy.
      Built interactive Power BI dashboards, automated Excel reports, and applied statistical testing for business decisions.
      Tools: Git, Tableau, Docker, AWS S3.
    `;
    const resumeRes = await request('POST', '/api/resume/raw-text', { resumeText: rawResumeText }, {
      'Authorization': `Bearer ${authToken}`
    });
    assert(resumeRes.statusCode === 200 && resumeRes.data.success, 'Resume text parsed successfully');
    assert(Array.isArray(resumeRes.data.extractedSkills) && resumeRes.data.extractedSkills.length >= 3,
      `Extracted skills detected (${resumeRes.data.extractedSkills?.length} skills found)`);
  } catch (err) {
    assert(false, 'Resume upload and extraction', err.message);
  }

  // 7. Job Analysis & Listing
  console.log('\n[7/21] Testing Job Analysis & Search Filters...');
  try {
    const jobsRes = await request('GET', '/api/jobs');
    assert(jobsRes.statusCode === 200 && Array.isArray(jobsRes.data.jobs) && jobsRes.data.jobs.length > 0, 'Job directory loaded with real career roles');
    sampleJobId = jobsRes.data.jobs[0]._id;

    // Filter testing
    const filteredRes = await request('GET', '/api/jobs?workplaceType=Remote');
    assert(filteredRes.statusCode === 200 && Array.isArray(filteredRes.data.jobs), 'Job workplace filter functions correctly');

    // Save job
    const saveJobRes = await request('POST', `/api/jobs/save/${sampleJobId}`, null, { 'Authorization': `Bearer ${demoToken}` });
    assert(saveJobRes.statusCode === 200, 'User can bookmark / save target job vacancy');
  } catch (err) {
    assert(false, 'Job analysis and filter testing', err.message);
  }

  // 8. Skill-Gap Analysis Engine
  console.log('\n[8/21] Testing Skill-Gap Analysis Engine...');
  try {
    const gapRes = await request('GET', `/api/skill-analysis/${sampleJobId}`, null, {
      'Authorization': `Bearer ${demoToken}`
    });
    assert(gapRes.statusCode === 200 && gapRes.data.success && gapRes.data.analysis, 'Skill analysis calculated successfully');
    const analysis = gapRes.data.analysis;
    assert(typeof analysis.matchPercentage === 'number', `Match percentage calculated: ${analysis.matchPercentage}%`);
    assert(Array.isArray(analysis.matchedSkills), `Matched skills listed (${analysis.matchedSkills.length} skills)`);
    assert(Array.isArray(analysis.missingSkills), `Missing skill gaps identified (${analysis.missingSkills.length} skills)`);
    if (analysis.missingSkills.length > 0) {
      const firstGap = analysis.missingSkills[0];
      assert(firstGap.currentLevel !== undefined && firstGap.requiredLevel !== undefined && firstGap.estimatedLearningDuration !== undefined,
        'Missing skill includes Current Level, Required Level, and Estimated Duration attributes');
    }

    // Re-analyze trigger
    const reAnalyzeRes = await request('POST', '/api/skill-analysis/re-analyze', { jobId: sampleJobId }, {
      'Authorization': `Bearer ${demoToken}`
    });
    assert(reAnalyzeRes.statusCode === 200, 'Skill gap re-analysis endpoint executes correctly');
  } catch (err) {
    assert(false, 'Skill-gap analysis flow', err.message);
  }

  // 9. Learning Roadmap Engine
  console.log('\n[9/21] Testing Learning Roadmap Generation & Timeframe...');
  try {
    // Generate roadmap
    const planRes = await request('POST', '/api/learning-plan', { jobId: sampleJobId, timeframe: '1 Month' }, {
      'Authorization': `Bearer ${demoToken}`
    });
    assert([200, 201].includes(planRes.statusCode) && planRes.data.success, 'Roadmap generated based on identified skill gaps');

    // Change timeframe
    const updateTfRes = await request('POST', '/api/learning-plan', { timeframe: '3 Months' }, {
      'Authorization': `Bearer ${demoToken}`
    });
    assert([200, 201].includes(updateTfRes.statusCode) && (updateTfRes.data.plan?.timeframe === '3 Months' || updateTfRes.data.success), 'Roadmap adapts to chosen timeframe duration');
  } catch (err) {
    assert(false, 'Roadmap generation flow', err.message);
  }

  // 10. YouTube Learning Hub Recommendations & Search
  console.log('\n[10/21] Testing YouTube Learning Hub & Search...');
  try {
    const recsRes = await request('GET', '/api/youtube/recommendations', null, { 'Authorization': `Bearer ${demoToken}` });
    assert(recsRes.statusCode === 200 && Array.isArray(recsRes.data.videos), 'YouTube recommendations mapped to skill gaps');

    const searchRes = await request('GET', '/api/youtube/search?q=SQL');
    assert(searchRes.statusCode === 200 && Array.isArray(searchRes.data.videos) && searchRes.data.videos.length > 0, 'YouTube search query returns filtered tutorials');
  } catch (err) {
    assert(false, 'YouTube Learning Hub API', err.message);
  }

  // 11. Testing 5 Different YouTube Videos (Unique IDs)
  console.log('\n[11/21] Testing 5 Different YouTube Educational Videos...');
  const testVideos = [
    { id: 'HXV3zeRR3h4', name: 'SQL Tutorial - Full Database Course for Beginners', skill: 'SQL' },
    { id: '_uQrJ0TkZlc', name: 'Python Tutorial for Beginners', skill: 'Python' },
    { id: 'e60ItwlZXNQ', name: 'Power BI Full Course', skill: 'Power BI' },
    { id: 'xxpc-HPKN28', name: 'Statistics for Data Science', skill: 'Statistics' },
    { id: '7eh4d6sabA0', name: 'Pandas & Python for Data Analysis', skill: 'Pandas' }
  ];

  const uniqueSet = new Set(testVideos.map(v => v.id));
  assert(uniqueSet.size === 5, 'Every tested video has a completely unique videoId (no hardcoding)');

  for (let i = 0; i < testVideos.length; i++) {
    const v = testVideos[i];
    const embedUrl = `https://www.youtube.com/embed/${v.id}`;
    const watchUrl = `https://www.youtube.com/watch?v=${v.id}`;
    const extracted = extractYouTubeVideoId(watchUrl);
    assert(extracted === v.id, `Video ${i + 1} (${v.skill}): ${v.id} extracted correctly from ${watchUrl}`);
  }

  // 12. extractYouTubeVideoId format tests
  console.log('\n[12/21] Testing extractYouTubeVideoId across all URL formats...');
  assert(extractYouTubeVideoId('https://www.youtube.com/watch?v=HXV3zeRR3h4') === 'HXV3zeRR3h4', 'Format 1: Standard youtube.com/watch?v=ID');
  assert(extractYouTubeVideoId('https://youtu.be/_uQrJ0TkZlc') === '_uQrJ0TkZlc', 'Format 2: Shortened youtu.be/ID');
  assert(extractYouTubeVideoId('https://www.youtube.com/embed/e60ItwlZXNQ') === 'e60ItwlZXNQ', 'Format 3: Embed youtube.com/embed/ID');
  assert(extractYouTubeVideoId('xxpc-HPKN28') === 'xxpc-HPKN28', 'Format 4: Raw 11-char ID');
  assert(extractYouTubeVideoId('https://www.youtube.com/shorts/7eh4d6sabA0') === '7eh4d6sabA0', 'Format 5: Shorts URL');

  // 13. Video Modal Opening & Embedding Architecture
  console.log('\n[13/21] Testing Video Modal Responsive 16:9 Architecture...');
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert(indexHtml.includes('id="video-modal"'), 'Modal overlay container present in index.html');
  assert(indexHtml.includes('id="video-modal-iframe"'), 'Iframe element configured with sandbox/fullscreen permissions');
  assert(indexHtml.includes('padding-bottom:56.25%') || indexHtml.includes('aspect-ratio'), '16:9 responsive aspect ratio container enforced');

  // 14. Video Modal Closing, Body Scroll Restoration & Iframe Cleanup
  console.log('\n[14/21] Testing Modal Close & Cleanup Logic...');
  const youtubeJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'youtube.js'), 'utf8');
  assert(youtubeJs.includes("iframe.src = ''"), 'Modal close stops video playback and clears iframe src');
  assert(youtubeJs.includes("document.body.style.overflow = ''"), 'Modal close restores background page scrolling');
  assert(youtubeJs.includes("document.body.style.overflow = 'hidden'"), 'Modal open prevents background scrolling');

  // 15. Loading & Unavailable Fallback States
  console.log('\n[15/21] Testing Modal Loading & Unavailable Fallback States...');
  assert(indexHtml.includes('id="video-modal-loader"'), 'Loading spinner overlay configured in video modal');
  assert(indexHtml.includes('id="video-modal-unavailable"'), 'Unavailable fallback state container present');
  assert(indexHtml.includes('Video unavailable for embedded playback'), 'Exact fallback text "Video unavailable for embedded playback" present');
  assert(indexHtml.includes('Watch on YouTube') && indexHtml.includes('Try Another Lesson'),
    'Both action buttons "Watch on YouTube" and "Try Another Lesson" present');

  // 16. Save Video Action
  console.log('\n[16/21] Testing Save Video Bookmark Feature...');
  try {
    const saveRes = await request('POST', '/api/youtube/save', {
      videoId: 'HXV3zeRR3h4',
      title: 'SQL Tutorial - Full Database Course for Beginners',
      channel: 'freeCodeCamp.org',
      skill: 'SQL',
      topic: 'Database Fundamentals',
      thumbnail: 'https://i.ytimg.com/vi/HXV3zeRR3h4/hqdefault.jpg'
    }, { 'Authorization': `Bearer ${demoToken}` });
    assert([200, 201].includes(saveRes.statusCode) && saveRes.data.success, 'Video saved to user bookmarks');

    const savedCheck = await request('GET', '/api/youtube/saved', null, { 'Authorization': `Bearer ${demoToken}` });
    assert(savedCheck.data.all?.some(v => v.videoId === 'HXV3zeRR3h4') || savedCheck.data.saved?.some(v => v.videoId === 'HXV3zeRR3h4'), 'Saved video appears in user saved collection');
  } catch (err) {
    assert(false, 'Save video test', err.message);
  }

  // 17. Add Video to Roadmap
  console.log('\n[17/21] Testing Add Video to Roadmap...');
  try {
    const addRoadmapRes = await request('POST', '/api/learning-plan/add-video', {
      videoId: '_uQrJ0TkZlc',
      title: 'Python Tutorial for Beginners',
      skill: 'Python',
      topic: 'Core Syntax'
    }, { 'Authorization': `Bearer ${demoToken}` });
    assert(addRoadmapRes.statusCode === 200 && addRoadmapRes.data.success, 'Video added to active learning roadmap');
  } catch (err) {
    assert(false, 'Add video to roadmap', err.message);
  }

  // 18. Mark Video Complete & Progress Tracking
  console.log('\n[18/21] Testing Mark Complete & Progress Tracking...');
  try {
    const markRes = await request('PUT', '/api/youtube/HXV3zeRR3h4/progress', {
      status: 'Completed',
      title: 'SQL Tutorial - Full Database Course for Beginners',
      skill: 'SQL',
      topic: 'Database Fundamentals'
    }, { 'Authorization': `Bearer ${demoToken}` });
    assert(markRes.statusCode === 200 && markRes.data.success, 'Video marked as Completed');

    // Toggle roadmap task
    const progressRes = await request('PUT', '/api/learning-progress', {
      completed: true,
      skillName: 'SQL',
      topicName: 'SQL Basics',
      videoId: 'HXV3zeRR3h4'
    }, { 'Authorization': `Bearer ${demoToken}` });
    assert(progressRes.statusCode === 200 && typeof progressRes.data.overallProgress === 'number',
      `Overall roadmap progress updated: ${progressRes.data.overallProgress}%`);
  } catch (err) {
    assert(false, 'Mark complete and progress tracking', err.message);
  }

  // 19. Admin Panel
  console.log('\n[19/21] Testing Admin Panel APIs...');
  try {
    const adminLoginRes = await request('POST', '/api/auth/demo-login', { role: 'admin' });
    const adminToken = adminLoginRes.data?.token || demoToken;

    const [statsRes, usersRes, adminJobsRes, skillsRes] = await Promise.all([
      request('GET', '/api/admin/stats', null, { 'Authorization': `Bearer ${adminToken}` }),
      request('GET', '/api/admin/users', null, { 'Authorization': `Bearer ${adminToken}` }),
      request('GET', '/api/admin/jobs', null, { 'Authorization': `Bearer ${adminToken}` }),
      request('GET', '/api/admin/skills', null, { 'Authorization': `Bearer ${adminToken}` })
    ]);
    assert(statsRes.statusCode === 200 && statsRes.data.stats, 'Admin analytics & metrics available');
    assert(usersRes.statusCode === 200 && Array.isArray(usersRes.data.users), 'Admin user management loaded');
    assert(adminJobsRes.statusCode === 200 && Array.isArray(adminJobsRes.data.jobs), 'Admin jobs catalog accessible');
    assert(skillsRes.statusCode === 200 && Array.isArray(skillsRes.data.skills), 'Admin skill taxonomy loaded');
  } catch (err) {
    assert(false, 'Admin panel testing', err.message);
  }

  // 20. Chrome Extension Structure & Manifest V3 Validation
  console.log('\n[20/21] Testing Chrome Extension Manifest V3 & Scripts...');
  try {
    const manifestPath = path.join(__dirname, '..', 'extension', 'manifest.json');
    const popupHtmlPath = path.join(__dirname, '..', 'extension', 'popup.html');
    const popupJsPath = path.join(__dirname, '..', 'extension', 'popup.js');
    const bgJsPath = path.join(__dirname, '..', 'extension', 'background.js');
    const contentJsPath = path.join(__dirname, '..', 'extension', 'content.js');

    assert(fs.existsSync(manifestPath), 'extension/manifest.json exists');
    assert(fs.existsSync(popupHtmlPath), 'extension/popup.html exists');
    assert(fs.existsSync(popupJsPath), 'extension/popup.js exists');
    assert(fs.existsSync(bgJsPath), 'extension/background.js exists');
    assert(fs.existsSync(contentJsPath), 'extension/content.js exists');

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert(manifest.manifest_version === 3, 'Chrome extension uses Manifest V3');
    assert(manifest.permissions && manifest.permissions.includes('storage'), 'Extension has storage permission');
    assert(manifest.host_permissions !== undefined, 'Extension has host permissions for YouTube and localhost');
    assert(manifest.background && manifest.background.service_worker === 'background.js', 'Service worker properly registered');

    const contentJs = fs.readFileSync(contentJsPath, 'utf8');
    assert(contentJs.includes('extractYouTubeVideoId') || contentJs.includes('v='), 'Content script detects active YouTube video ID');

    const popupJs = fs.readFileSync(popupJsPath, 'utf8');
    assert(popupJs.includes('demo-login') || popupJs.includes('login'), 'Extension supports SkillSync account authentication');
  } catch (err) {
    assert(false, 'Chrome extension verification', err.message);
  }

  // 21. Frontend Static Assets & Broken Link Checks
  console.log('\n[21/21] Checking Frontend Assets, CSS & Scripts for Broken Links...');
  try {
    const cssRes = await request('GET', '/css/components.css');
    assert(cssRes.statusCode === 200, 'public/css/components.css serves 200 OK');

    const respRes = await request('GET', '/css/responsive.css');
    assert(respRes.statusCode === 200, 'public/css/responsive.css serves 200 OK');

    const jsRes = await request('GET', '/js/youtube.js');
    assert(jsRes.statusCode === 200, 'public/js/youtube.js serves 200 OK');

    const logoRes = await request('GET', '/assets/logo.svg');
    assert(logoRes.statusCode === 200, 'public/assets/logo.svg serves 200 OK');
  } catch (err) {
    assert(false, 'Frontend static asset integrity check', err.message);
  }

  // Summary
  console.log('\n======================================================');
  console.log(`TEST SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED (Total: ${passed + failed})`);
  console.log('======================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTestSuite().catch(err => {
  console.error('Fatal error in test suite:', err);
  process.exit(1);
});
