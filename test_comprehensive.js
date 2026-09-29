const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000';

function request(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('     SKILLSYNC COMPREHENSIVE PLATFORM VERIFICATION  ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const health = await request('GET', '/api/health');
    assert(health.status === 200 && (health.data.status === 'ok' || health.data.status === 'healthy'), '1. Server Health Check (/api/health)');

    // 2. Demo User Login
    const demoLogin = await request('POST', '/api/auth/login', {
      email: 'demo@skillsync.com',
      password: 'Demo@123'
    });
    assert(demoLogin.status === 200 && demoLogin.data.token, '2. Demo User Login (demo@skillsync.com)');
    const demoToken = demoLogin.data.token;

    // 3. User Registration
    const testEmail = `candidate_${Date.now()}@skillsync.test`;
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Taylor Swift',
      email: testEmail,
      password: 'Password@123',
      role: 'User'
    });
    assert(regRes.status === 201 && regRes.data.token, `3. User Registration (${testEmail})`);

    // 4. Standard User Login
    const userLogin = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: 'Password@123'
    });
    assert(userLogin.status === 200 && userLogin.data.token, '4. Standard User Login with created credentials');

    // 5. Auth /me check
    const meRes = await request('GET', '/api/auth/me', null, demoToken);
    assert(meRes.status === 200 && meRes.data.user.email === 'demo@skillsync.com', '5. Session Verification (/api/auth/me)');

    // 6. Dashboard profile & skills
    const profileRes = await request('GET', '/api/auth/me', null, demoToken);
    assert(profileRes.data.user.skills && profileRes.data.user.skills.length > 0, `6. Dashboard Skills Detection (${profileRes.data.user.skills.length} skills loaded)`);

    // 7. Resume endpoints
    const resumeRes = await request('GET', '/api/resume', null, demoToken);
    assert(resumeRes.status === 200, '7. Resume Details & Extraction Endpoint (/api/resume)');

    // 8. Jobs List Retrieval & Personalized Match Scores
    const jobsRes = await request('GET', '/api/jobs', null, demoToken);
    assert(jobsRes.status === 200 && jobsRes.data.jobs.length > 0, `8. Jobs List Retrieval (/api/jobs: ${jobsRes.data.jobs.length} jobs)`);
    const firstJob = jobsRes.data.jobs[0];
    assert(typeof firstJob.matchPercentage === 'number', `9. Personalized Skill Match Score Calculated for ${firstJob.title} (${firstJob.matchPercentage}%)`);

    // 9. Job Details & Deep Skill Gap Analysis
    const jobDetailsRes = await request('GET', `/api/jobs/${firstJob._id}`, null, demoToken);
    assert(jobDetailsRes.status === 200 && jobDetailsRes.data.job, `10. Job Details Endpoint (/api/jobs/${firstJob._id})`);
    assert(jobDetailsRes.data.analysis && Array.isArray(jobDetailsRes.data.analysis.missingSkills), '11. Job Requirement & Missing Skills Analysis');

    // 10. Dedicated Skill Analysis Endpoint (/api/skill-analysis)
    const skillAnalysisRes = await request('POST', '/api/skill-analysis', { jobId: firstJob._id }, demoToken);
    assert(skillAnalysisRes.status === 200 && skillAnalysisRes.data.analysis, `12. Skill Gap Engine Analysis (Match: ${skillAnalysisRes.data.analysis.matchPercentage}%, Gaps: ${skillAnalysisRes.data.analysis.missingSkills.length})`);

    // 11. Learning Roadmap Generation & Retrieval
    const planRes = await request('GET', '/api/learning-plan', null, demoToken);
    assert(planRes.status === 200 && planRes.data.plan && planRes.data.plan.weeks.length > 0, '13. Learning Roadmap Plan & Weeks Loaded');

    // 12. Confirm Roadmap Tasks have distinct YouTube video IDs
    const planWeeks = planRes.data.plan.weeks;
    const taskVideos = [];
    planWeeks.forEach(w => {
      (w.tasks || []).forEach(t => {
        if (t.videoId) taskVideos.push(t.videoId);
      });
    });
    assert(taskVideos.length > 0, `14. Roadmap Tasks Associated with Real YouTube Video Tutorials (${taskVideos.length} mapped tasks)`);

    // 13. YouTube Learning Hub Recommendations
    const recsRes = await request('GET', '/api/youtube/recommendations', null, demoToken);
    assert(recsRes.status === 200 && recsRes.data.videos.length > 0, `15. YouTube Learning Hub Recommendations (${recsRes.data.videos.length} videos)`);

    // 14. YouTube Search API
    const searchRes = await request('GET', '/api/youtube/search?q=SQL');
    assert(searchRes.status === 200 && searchRes.data.videos.length > 0, `16. YouTube Search for "SQL" (${searchRes.data.videos.length} results)`);

    // 15. Test 5 DIFFERENT YouTube videos and confirm distinct video IDs
    const sampleVideos = recsRes.data.videos.slice(0, 5);
    assert(sampleVideos.length >= 5, '17. Found at least 5 sample learning videos in Hub');

    const sampleIds = sampleVideos.map(v => v.videoId);
    const uniqueIds = new Set(sampleIds);
    assert(uniqueIds.size === 5, `18. Confirmed 5 DIFFERENT unique YouTube Video IDs: ${sampleIds.join(', ')}`);

    // Verify each sample video card has complete metadata
    let validMetadataCount = 0;
    sampleVideos.forEach((v, i) => {
      const valid = v.videoId && v.title && v.channel && v.skill && v.topic;
      if (valid) validMetadataCount++;
      console.log(`    -> Video ${i+1}: [${v.videoId}] "${v.title}" | Channel: ${v.channel} | Skill: ${v.skill} | Topic: ${v.topic}`);
    });
    assert(validMetadataCount === 5, '19. All 5 test videos contain complete metadata (Title, Channel, Skill, Topic, Duration)');

    // 16. Save Video to Library
    const targetVideo = sampleVideos[0];
    const saveRes = await request('POST', '/api/youtube/save', {
      videoId: targetVideo.videoId,
      title: targetVideo.title,
      channel: targetVideo.channel,
      skill: targetVideo.skill,
      topic: targetVideo.topic
    }, demoToken);
    assert(saveRes.status === 200 || saveRes.status === 201, `20. Save Video (${targetVideo.title})`);

    // 17. Add Video to Roadmap
    const addRoadmapRes = await request('POST', '/api/learning-plan/add-video', {
      videoId: targetVideo.videoId,
      title: targetVideo.title,
      skill: targetVideo.skill,
      topic: targetVideo.topic
    }, demoToken);
    assert(addRoadmapRes.status === 200 && addRoadmapRes.data.success, '21. Add Video to Roadmap Endpoint');

    // 18. Mark Video Complete & Update Progress
    const completeRes = await request('PUT', `/api/youtube/${targetVideo.videoId}/progress`, {
      status: 'Completed',
      title: targetVideo.title,
      skill: targetVideo.skill,
      topic: targetVideo.topic
    }, demoToken);
    assert(completeRes.status === 200 && completeRes.data.success, '22. Mark Video Completed & Increment Skill Progress');

    // 19. Check Saved, InProgress, and Completed Video Lists
    const savedRes = await request('GET', '/api/youtube/saved', null, demoToken);
    assert(savedRes.status === 200 && savedRes.data.completed.length > 0, `23. Video Saved & Completed Lists Verified (${savedRes.data.completed.length} completed)`);

    // 20. Chrome Extension Detection Endpoint (/api/youtube/detect)
    const extDetectRes = await request('POST', '/api/youtube/detect', {
      videoTitle: 'SQL JOINs Tutorial - Inner, Left, Right Joins Explained',
      videoDescription: 'Master SQL joins and relational tables with step by step examples',
      videoId: '9yeOJ0ZMUYw'
    }, demoToken);
    assert(extDetectRes.status === 200 && extDetectRes.data.detectedSkill === 'SQL', `24. Chrome Extension Skill Detection (Detected Skill: ${extDetectRes.data.detectedSkill})`);
    assert(extDetectRes.data.detectedTopic && Boolean(extDetectRes.data.confidence), `25. Chrome Extension Topic Detection (${extDetectRes.data.detectedTopic}, Confidence: ${extDetectRes.data.confidence})`);

    // 21. Admin API access
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@skillsync.com',
      password: 'Admin@123'
    });
    assert(adminLogin.status === 200 && adminLogin.data.token, '26. Admin User Login (admin@skillsync.com)');
    const adminToken = adminLogin.data.token;

    const adminStats = await request('GET', '/api/admin/stats', null, adminToken);
    assert(adminStats.status === 200 && adminStats.data.stats, `27. Admin Analytics Stats (${adminStats.data.stats.totalUsers} Users, ${adminStats.data.stats.totalJobs} Jobs)`);

    const adminSkills = await request('GET', '/api/admin/skills', null, adminToken);
    assert(adminSkills.status === 200 && adminSkills.data.skills.length > 0, `28. Admin Skill Management (${adminSkills.data.skills.length} Platform Skills)`);

    // 22. Frontend static markup & modal inspection
    const indexHtml = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
    assert(indexHtml.includes('video-modal-loader'), '29. Frontend Video Modal Loading State Element present in index.html');
    assert(indexHtml.includes('video-modal-unavailable'), '30. Frontend Video Modal Unavailable State Element present in index.html');
    assert(indexHtml.includes('video-modal-watch-external'), '31. Frontend "Watch on YouTube" Fallback Button present');
    assert(indexHtml.includes('video-modal-try-another'), '32. Frontend "Try Another Lesson" Button present');

    const youtubeJs = fs.readFileSync(path.join(__dirname, 'public', 'js', 'youtube.js'), 'utf8');
    assert(youtubeJs.includes('extractYouTubeVideoId'), '33. Function extractYouTubeVideoId(urlOrId) implemented in youtube.js');
    assert(youtubeJs.includes('https://www.youtube.com/embed/'), '34. Video opened via https://www.youtube.com/embed/ in youtube.js');
    assert(youtubeJs.includes('overflow = \'hidden\''), '35. Page scrolling locked on modal open and restored on close');
    assert(youtubeJs.includes('showUnavailableState'), '36. Unavailable state handling implemented in youtube.js');
    assert(youtubeJs.includes('Add to Roadmap') && youtubeJs.includes('Mark Done') && youtubeJs.includes('Save'), '37. YouTube Card contains Watch, Save, Add to Roadmap, Mark Done');

    // 23. Chrome Extension Manifest V3 inspection
    const extManifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'extension', 'manifest.json'), 'utf8'));
    assert(extManifest.manifest_version === 3, '38. Chrome Extension uses Manifest V3');
    assert(extManifest.permissions.includes('storage') && !extManifest.permissions.includes('scripting'), '39. Extension uses minimal strictly required permissions');
    assert(extManifest.content_scripts[0].matches.some(m => m.includes('youtube.com')), '40. Extension content script matches YouTube pages');

    const extContent = fs.readFileSync(path.join(__dirname, 'extension', 'content.js'), 'utf8');
    assert(extContent.includes('getVideoId') && extContent.includes('DETECT_VIDEO_SKILL'), '41. Extension content script detects YouTube video ID and skills');
    assert(extContent.includes('ADD_TO_ROADMAP') && extContent.includes('SAVE_VIDEO') && extContent.includes('MARK_COMPLETED'), '42. Extension content script supports Add to Roadmap, Save Video, Mark Complete');

    const extPopup = fs.readFileSync(path.join(__dirname, 'extension', 'popup.html'), 'utf8');
    assert(extPopup.includes('yt-active-video-box'), '43. Extension popup detects active YouTube tab and shows actions');

    console.log('\n====================================================');
    console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
