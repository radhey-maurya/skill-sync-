// SkillSync Personalized Learning Roadmap Module
const roadmapModule = {
  currentViewTab: 'weekly', // 'weekly' or 'daily'

  async init() {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('roadmap-view');
    if (!container) return;

    try {
      const planRes = await api.get('/learning-plan');
      const plan = planRes.plan;
      const progresses = planRes.progresses || [];

      if (!plan) {
        container.innerHTML = `
          <div class="container section-padding text-center">
            <h2>No Active Learning Plan Found</h2>
            <p>Generate your first roadmap by analyzing a job's skill gaps.</p>
            <a href="#skill-analysis" class="btn btn-primary mt-16">Go to Skill Analysis</a>
          </div>
        `;
        return;
      }

      const isCompletedAll = plan.progress >= 100;

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Personalized Learning Roadmap</h2>
            <p>Tailored step-by-step roadmap built directly from your detected <strong>${plan.targetJob}</strong> skill gaps: ${(plan.missingSkills || []).join(', ')}.</p>
          </div>

          <!-- Roadmap Header & Progress Card -->
          <div class="card mb-24" style="background:var(--plan-cream); border-color:var(--plan-cream-border);">
            <div class="flex-between" style="flex-wrap:wrap; gap:16px;">
              <div>
                <span class="badge badge-plan">🎯 Active Roadmap</span>
                <h3 style="margin-top:6px; font-size:1.4rem; color:var(--primary-deep-blue);">
                  ${plan.targetJob} Career Track
                </h3>
                <p style="margin-top:4px;">
                  Target Timeframe: <strong>${plan.timeframe}</strong> • Missing Skills: <strong>${(plan.missingSkills || []).length}</strong>
                </p>
              </div>

              <!-- Completion Gauge & Re-Analyze Action (Requirement 26) -->
              <div style="text-align:right;">
                <div style="font-size:1.8rem; font-weight:800; color:${isCompletedAll ? 'var(--skill-match-green)' : 'var(--primary-deep-blue)'};">
                  ${plan.progress}% Completed
                </div>
                <div class="metric-progress-bar" style="width:200px; height:8px; margin-top:6px;">
                  <div class="progress-fill" style="width:${plan.progress}%; background:${isCompletedAll ? 'var(--skill-match-green)' : 'var(--primary-deep-blue)'};"></div>
                </div>

                <div style="margin-top:10px; display:flex; gap:8px; justify-content:flex-end; flex-wrap:wrap;">
                  <a href="#test" class="btn btn-outline btn-sm">📝 Verify with Skill Test</a>
                  ${isCompletedAll ? `
                    <button id="roadmap-reanalyze-btn" class="btn btn-success btn-sm">
                      ✓ Re-Analyze My Skills
                    </button>
                  ` : `
                    <small class="text-muted" style="display:block; margin-top:6px; width:100%;">Check off completed tasks to update progress</small>
                  `}
                </div>
              </div>
            </div>
          </div>

          <!-- Timeframe Selector & Plan Mode Tabs (Requirement 14) -->
          <div class="flex-between mb-24" style="flex-wrap:wrap; gap:16px;">
            <!-- Plan Duration Selector -->
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:0.9rem; font-weight:700; color:#475569;">Pace / Duration:</span>
              <div class="timeframe-selector-tabs">
                ${['1 Week', '2 Weeks', '1 Month', '3 Months', '6 Months'].map(tf => `
                  <button class="timeframe-tab ${plan.timeframe === tf ? 'active' : ''}" onclick="roadmapModule.changeTimeframe('${tf}')">
                    ${tf}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- View Mode Switch: Weekly Plan vs Daily Tasks -->
            <div style="display:flex; gap:6px; background:#e2e8f0; padding:4px; border-radius:var(--radius-md);">
              <button class="btn btn-sm ${this.currentViewTab === 'weekly' ? 'btn-primary' : ''}" style="${this.currentViewTab !== 'weekly' ? 'background:transparent; color:#475569; border:none;' : ''}" onclick="roadmapModule.switchTab('weekly')">
                📅 Weekly Plan
              </button>
              <button class="btn btn-sm ${this.currentViewTab === 'daily' ? 'btn-primary' : ''}" style="${this.currentViewTab !== 'daily' ? 'background:transparent; color:#475569; border:none;' : ''}" onclick="roadmapModule.switchTab('daily')">
                ⏱️ Daily Breakdown
              </button>
            </div>
          </div>

          <!-- Weekly View Container (Requirement 13) -->
          <div id="weekly-plan-view" style="${this.currentViewTab === 'weekly' ? '' : 'display:none;'}">
            ${(plan.weeks || []).map(w => `
              <div class="week-plan-card">
                <div class="week-header">
                  <div>
                    <h3 style="font-size:1.2rem; color:var(--text-main);">${w.title}</h3>
                    <p style="font-size:0.88rem; margin-top:2px;">${w.description}</p>
                  </div>
                  <span class="badge badge-blue">Week ${w.weekNumber}</span>
                </div>

                <div class="task-list">
                  ${(w.tasks || []).map(task => `
                    <div class="task-item-row">
                      <label class="task-checkbox-label ${task.completed ? 'completed-task' : ''}">
                        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="roadmapModule.toggleTask('${task.id}', this.checked, '${task.skill}', '${task.topic}', '${task.videoId || ''}')" />
                        <span>${task.text}</span>
                      </label>

                      <div style="display:flex; align-items:center; gap:8px;">
                        ${task.videoId ? `
                          <button class="btn btn-outline btn-sm" onclick="youtube.playVideoModal('${task.videoId}', '${(task.topic || task.text || '').replace(/'/g, "\\'")}', '${(task.skill || '').replace(/'/g, "\\'")}')">
                            ▶ Watch Video
                          </button>
                        ` : ''}
                        <span class="badge ${task.completed ? 'badge-match' : 'badge-gap'}">
                          ${task.completed ? '✓ Completed' : '☐ Not Started'}
                        </span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Daily Plan View Container (Requirement 14) -->
          <div id="daily-plan-view" style="${this.currentViewTab === 'daily' ? '' : 'display:none;'}">
            <div class="daily-plan-timeline">
              ${(plan.dailyTasks || []).map(dt => `
                <div class="daily-card ${dt.status === 'Completed' ? 'completed' : ''}">
                  <div>
                    <div class="flex-between mb-16">
                      <span class="badge badge-blue">Day ${dt.dayNumber}</span>
                      <span class="badge ${dt.status === 'Completed' ? 'badge-match' : 'badge-gap'}">${dt.status}</span>
                    </div>

                    <h4 style="font-size:1.05rem; margin-bottom:10px;">${dt.title}</h4>

                    <div style="font-size:0.85rem; display:flex; flex-direction:column; gap:6px; margin-bottom:16px;">
                      <div><strong>Learn:</strong> <span class="text-muted">${dt.learn}</span></div>
                      <div><strong>Watch:</strong> <span class="text-muted">${dt.watch}</span></div>
                      <div><strong>Practice:</strong> <span class="text-muted">${dt.practice}</span></div>
                    </div>
                  </div>

                  <div style="display:flex; gap:8px; margin-top:12px;">
                    ${dt.videoId ? `
                      <button class="btn btn-outline btn-sm" style="flex:1;" onclick="youtube.playVideoModal('${dt.videoId}', '${(dt.topic || dt.learn || '').replace(/'/g, "\\'")}', '${(dt.skill || '').replace(/'/g, "\\'")}')">
                        ▶ Watch Video
                      </button>
                    ` : ''}
                    <button class="btn ${dt.status === 'Completed' ? 'btn-outline' : 'btn-success'} btn-sm" style="flex:1;" onclick="roadmapModule.toggleDailyTask(${dt.dayNumber}, '${dt.status !== 'Completed'}', '${dt.skill}', '${dt.topic}', '${dt.videoId || ''}')">
                      ${dt.status === 'Completed' ? 'Mark Pending' : '✓ Complete'}
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      this.bindEvents(plan);
    } catch (err) {
      console.error('Roadmap render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading roadmap: ${err.message}</p></div>`;
    }
  },

  bindEvents(plan) {
    const reanalyzeBtn = document.getElementById('roadmap-reanalyze-btn');
    if (reanalyzeBtn) {
      reanalyzeBtn.addEventListener('click', async () => {
        try {
          const res = await api.post('/skill-analysis/re-analyze', { jobId: plan.targetJobId });
          api.showToast(res.message, 'success');
          window.location.hash = '#skill-analysis';
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }
  },

  switchTab(tab) {
    this.currentViewTab = tab;
    const weeklyEl = document.getElementById('weekly-plan-view');
    const dailyEl = document.getElementById('daily-plan-view');
    if (weeklyEl && dailyEl) {
      weeklyEl.style.display = tab === 'weekly' ? 'block' : 'none';
      dailyEl.style.display = tab === 'daily' ? 'block' : 'none';
    }
    this.render();
  },

  async changeTimeframe(newTimeframe) {
    try {
      await api.post('/learning-plan', { timeframe: newTimeframe });
      api.showToast(`Roadmap schedule updated to ${newTimeframe}!`, 'success');
      await this.render();
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async toggleTask(taskId, completed, skillName, topicName, videoId) {
    try {
      const res = await api.put('/learning-progress', {
        taskId,
        completed,
        skillName,
        topicName,
        videoId
      });
      api.showToast(`Task progress updated: ${res.overallProgress}%`, 'success');
      await this.render();
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async toggleDailyTask(dayNumber, makeComplete, skillName, topicName, videoId) {
    try {
      // Find matching weekly task or update progress
      const completed = makeComplete === 'true' || makeComplete === true;
      const res = await api.put('/learning-progress', {
        completed,
        skillName,
        topicName,
        videoId
      });
      api.showToast(`Day ${dayNumber} marked as ${completed ? 'Completed' : 'Pending'}!`, 'success');
      await this.render();
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  }
};
