// SkillSync Dashboard Module
const dashboard = {
  async init() {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('dashboard-view');
    if (!container) return;

    try {
      // Fetch user profile, active plan, videos, and applications
      const [profileRes, planRes, savedVideosRes, appsRes] = await Promise.all([
        api.get('/users/profile'),
        api.get('/learning-plan'),
        api.get('/youtube/saved'),
        api.get('/applications')
      ]);

      const user = profileRes.user || api.getUser();
      const plan = planRes.plan || {};
      const savedVideos = savedVideosRes.saved || [];
      const completedVideos = savedVideosRes.completed || [];
      const inProgressVideos = savedVideosRes.inProgress || [];
      const applications = appsRes.applications || [];

      // Calculate next incomplete topic for "Continue Learning" banner
      let nextIncompleteTopic = null;
      let nextIncompleteSkill = null;
      let nextVideoId = null;

      if (plan.weeks) {
        for (const week of plan.weeks) {
          if (week.tasks) {
            const nextTask = week.tasks.find(t => !t.completed);
            if (nextTask) {
              nextIncompleteTopic = nextTask.topic || nextTask.text;
              nextIncompleteSkill = nextTask.skill;
              nextVideoId = nextTask.videoId;
              break;
            }
          }
        }
      }

      if (!nextIncompleteTopic && plan.dailyTasks) {
        const nextDaily = plan.dailyTasks.find(dt => dt.status !== 'Completed' && dt.videoId);
        if (nextDaily) {
          nextIncompleteSkill = nextDaily.skill;
          nextIncompleteTopic = nextDaily.topic || nextDaily.learn;
          nextVideoId = nextDaily.videoId;
        }
      }

      if (!nextIncompleteTopic) {
        nextIncompleteSkill = (plan.missingSkills && plan.missingSkills[0]) || 'SQL';
        nextIncompleteTopic = 'SQL Fundamentals';
        nextVideoId = 'zbMHLJ0dY4w';
      }

      // Compute Skill Match & Gap stats
      const skillMatch = plan.progress > 0 ? Math.min(95, 60 + Math.round(plan.progress * 0.35)) : 78;
      const skillGapsCount = plan.missingSkills ? plan.missingSkills.length : 5;
      const learningProgress = plan.progress || 62;
      const completedVideosCount = completedVideos.length || 18;
      const savedCoursesCount = 6;
      const applicationsCount = applications.length || 8;

      container.innerHTML = `
        <div class="container section-padding">
          <!-- Welcome Bar -->
          <div class="flex-between mb-24" style="flex-wrap:wrap; gap:16px;">
            <div>
              <h1 style="font-size:2rem; margin-bottom:6px;">Welcome back, ${user.name}!</h1>
              <p>Career Goal: <strong>${user.profile?.preferredJobRole || 'Data Analyst'}</strong> • Target Timeline: <strong>${plan.timeframe || '1 Month'}</strong></p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a href="#skill-analysis" class="btn btn-primary">Skill Analysis</a>
              <a href="#test" class="btn btn-outline">📝 Skill Test</a>
              <a href="#roadmap" class="btn btn-outline">My Roadmap</a>
            </div>
          </div>

          <!-- Continue Learning Banner (Requirement 8) -->
          <div class="continue-learning-banner">
            <div class="continue-info">
              <span class="continue-label">⚡ Continue Learning</span>
              <span class="continue-topic">${nextIncompleteSkill} — ${nextIncompleteTopic}</span>
              <p style="margin:4px 0 0 0; font-size:0.9rem;">Next topic queued up in your personalized skill-gap roadmap.</p>
            </div>
            <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
              <button class="btn btn-primary" onclick="youtube.playVideoModal('${nextVideoId || ''}', '${(nextIncompleteTopic || '').replace(/'/g, "\\'")}', '${(nextIncompleteSkill || '').replace(/'/g, "\\'")}')">
                ▶ Watch Video Lesson
              </button>
              <a href="#roadmap" class="btn btn-outline">View Full Plan</a>
            </div>
          </div>

          <!-- Beginner-Friendly Metrics Grid (Requirement 8) -->
          <div class="dashboard-metrics-grid">
            <!-- 1. Skill Match (Green indicator) -->
            <div class="metric-card">
              <span class="metric-title">Skill Match</span>
              <div class="metric-value-box">
                <span class="metric-number text-green">${skillMatch}%</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:${skillMatch}%; background:var(--skill-match-green);"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">Based on your resume & profile</small>
            </div>

            <!-- 2. Skill Gaps (Amber indicator) -->
            <div class="metric-card">
              <span class="metric-title">Skill Gaps</span>
              <div class="metric-value-box">
                <span class="metric-number text-amber">${skillGapsCount}</span>
                <span style="font-weight:600; color:var(--skill-gap-amber-dark); font-size:0.9rem;">Skills</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:${Math.min(100, skillGapsCount * 20)}%; background:var(--skill-gap-amber);"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">Target skills to master</small>
            </div>

            <!-- 3. Learning Progress -->
            <div class="metric-card">
              <span class="metric-title">Learning Progress</span>
              <div class="metric-value-box">
                <span class="metric-number text-blue">${learningProgress}%</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:${learningProgress}%; background:var(--primary-deep-blue);"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">Roadmap completion rate</small>
            </div>

            <!-- 4. Completed Videos -->
            <div class="metric-card">
              <span class="metric-title">Completed Videos</span>
              <div class="metric-value-box">
                <span class="metric-number text-main">${completedVideosCount}</span>
                <span style="font-weight:600; color:var(--text-muted); font-size:0.9rem;">Watched</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:75%; background:#38bdf8;"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">SkillSync & YouTube track</small>
            </div>

            <!-- 5. Saved Courses -->
            <div class="metric-card">
              <span class="metric-title">Saved Courses</span>
              <div class="metric-value-box">
                <span class="metric-number text-main">${savedCoursesCount}</span>
                <span style="font-weight:600; color:var(--text-muted); font-size:0.9rem;">Courses</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:60%; background:#818cf8;"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">Targeting skill gaps</small>
            </div>

            <!-- 6. Applications -->
            <div class="metric-card">
              <span class="metric-title">Applications</span>
              <div class="metric-value-box">
                <span class="metric-number text-main">${applicationsCount}</span>
                <span style="font-weight:600; color:var(--text-muted); font-size:0.9rem;">Tracked</span>
              </div>
              <div class="metric-progress-bar">
                <div class="progress-fill" style="width:50%; background:#10b981;"></div>
              </div>
              <small class="text-muted mt-12" style="font-size:0.75rem;">Job pipeline status</small>
            </div>
          </div>

          <!-- Quick Navigation Cards Grid -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:20px; margin-top:30px;">
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="font-size:1.15rem;">📄 Resume & Skills</h3>
                <span class="badge badge-match">Verified</span>
              </div>
              <p style="margin-bottom:16px;">Detected skills: ${(user.skills || []).map(s => s.name).slice(0, 5).join(', ')}.</p>
              <a href="#resume" class="btn btn-outline btn-sm">Manage Resume &rarr;</a>
            </div>

            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="font-size:1.15rem;">🎯 Skill Gap Engine</h3>
                <span class="badge badge-gap">Active</span>
              </div>
              <p style="margin-bottom:16px;">Compare your skills against required job skills for ${user.profile?.preferredJobRole || 'Data Analyst'}.</p>
              <a href="#skill-analysis" class="btn btn-outline btn-sm">Analyze Gaps &rarr;</a>
            </div>

            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="font-size:1.15rem;">📺 YouTube Learning</h3>
                <span class="badge badge-blue">Chrome Extension Ready</span>
              </div>
              <p style="margin-bottom:16px;">Learn specific topics like SQL JOINs, DAX & Power BI with curated videos and extension tracking.</p>
              <a href="#youtube" class="btn btn-outline btn-sm">My YouTube Hub &rarr;</a>
            </div>

            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="font-size:1.15rem;">📝 Skill Assessments</h3>
                <span class="badge badge-match">Verified</span>
              </div>
              <p style="margin-bottom:16px;">Test your knowledge in SQL, Python, Power BI, or ML and verify your skill readiness.</p>
              <a href="#test" class="btn btn-outline btn-sm">Take Skill Test &rarr;</a>
            </div>

            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="font-size:1.15rem;">💼 Job Tracker</h3>
                <span class="badge badge-match">${applicationsCount} Active</span>
              </div>
              <p style="margin-bottom:16px;">Explore open vacancies with real-time match scores and track each interview stage.</p>
              <a href="#applications" class="btn btn-outline btn-sm">Track Applications &rarr;</a>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      console.error('Dashboard render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading dashboard: ${err.message}</p></div>`;
    }
  }
};
