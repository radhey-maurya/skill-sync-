// SkillSync Skill Analysis & Gap Engine Module
const skillAnalysisModule = {
  currentJobId: null,

  async init(targetJobId = null) {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    this.currentJobId = targetJobId;
    await this.render();
  },

  async render() {
    const container = document.getElementById('skill-analysis-view');
    if (!container) return;

    try {
      // 1. Fetch available jobs for dropdown
      const jobsRes = await api.get('/jobs');
      const allJobs = jobsRes.jobs || [];

      let selectedJob = null;
      if (this.currentJobId) {
        selectedJob = allJobs.find(j => String(j._id) === String(this.currentJobId));
      }
      if (!selectedJob && allJobs.length > 0) {
        selectedJob = allJobs.find(j => j.title === 'Data Analyst') || allJobs[0];
        this.currentJobId = selectedJob._id;
      }

      if (!selectedJob) {
        container.innerHTML = `<div class="container section-padding"><p>No jobs found.</p></div>`;
        return;
      }

      // 2. Fetch analysis for this selected job
      const analysisRes = await api.get(`/skill-analysis/${selectedJob._id}`);
      const analysis = analysisRes.analysis;

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Skill Analysis & Gap Engine</h2>
            <p>Compare your existing profile and resume skills against required industry job roles to identify matched skills and critical skill gaps.</p>
          </div>

          <!-- Job Selector Bar -->
          <div class="job-selector-bar">
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <label for="analysis-job-select" style="font-weight:700; font-size:0.95rem; color:#1e293b;">
                Target Career Role:
              </label>
              <select id="analysis-job-select" class="form-control" style="width:auto; min-width:260px;">
                ${allJobs.map(j => `
                  <option value="${j._id}" ${String(j._id) === String(selectedJob._id) ? 'selected' : ''}>
                    ${j.title} — ${j.company} (${j.workplaceType})
                  </option>
                `).join('')}
              </select>
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button id="re-analyze-btn" class="btn btn-outline btn-sm">
                🔄 Re-Analyze My Skills
              </button>
              <button id="create-plan-global-btn" class="btn btn-primary btn-sm">
                ⚡ Create Learning Plan
              </button>
            </div>
          </div>

          <!-- Score Summary Cards (Green Match vs Amber Gap) -->
          <div class="skill-analysis-summary-box">
            <!-- 1. Skill Match (GREEN) -->
            <div class="match-score-card">
              <div class="match-circle-wrap">
                <span class="match-pct-text">${analysis.matchPercentage}%</span>
              </div>
              <div>
                <h3 style="color:var(--skill-match-green); font-size:1.3rem; margin-bottom:4px;">
                  Skill Match
                </h3>
                <p style="font-size:0.95rem; margin-bottom:6px;">
                  You possess <strong>${analysis.matchedCount}</strong> out of <strong>${analysis.totalRequiredSkills}</strong> required skills for this job.
                </p>
                <span class="badge badge-match">✓ Informational Matching Data</span>
              </div>
            </div>

            <!-- 2. Skill Gap (AMBER/ORANGE) -->
            <div class="gap-score-card">
              <div class="gap-circle-wrap">
                <span class="gap-count-text">${analysis.missingCount}</span>
              </div>
              <div>
                <h3 style="color:var(--skill-gap-amber-dark); font-size:1.3rem; margin-bottom:4px;">
                  Skill Gap Identified
                </h3>
                <p style="font-size:0.95rem; margin-bottom:6px;">
                  You have <strong>${analysis.missingCount} missing skill(s)</strong> that need to be learned before applying.
                </p>
                <span class="badge badge-gap">! Targeted Learning Required</span>
              </div>
            </div>
          </div>

          <!-- Two Column Comparison: Skills You Have (GREEN) vs Skills You Need (AMBER) -->
          <div class="skills-comparison-columns">
            <!-- Skills You Have (GREEN) -->
            <div class="skill-list-column">
              <div class="column-header-green">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="color:var(--skill-match-green); font-size:1.4rem;">✓</span>
                  <h3 style="font-size:1.2rem; color:var(--text-main);">Skills You Have</h3>
                </div>
                <span class="badge badge-match">${analysis.matchedSkills.length} Matched</span>
              </div>

              ${analysis.matchedSkills.length === 0 ? `
                <p class="text-muted" style="padding:16px 0;">No matching skills detected yet. Upload your resume or update your profile.</p>
              ` : `
                <div class="skills-stack">
                  ${analysis.matchedSkills.map(s => `
                    <div class="skill-item-card matched">
                      <div>
                        <strong style="font-size:1.05rem; color:#0f172a;">${s.name}</strong>
                        <div style="display:flex; gap:8px; margin-top:4px;">
                          <span class="badge badge-blue">Level: ${s.userLevel}</span>
                          <span class="badge" style="background:#f1f5f9; color:#64748b;">Source: ${s.source}</span>
                        </div>
                      </div>
                      <span style="color:var(--skill-match-green); font-weight:800; font-size:1.2rem;">✓</span>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <!-- Skills You Need to Learn (AMBER/ORANGE) -->
            <div class="skill-list-column">
              <div class="column-header-amber">
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="color:var(--skill-gap-amber); font-size:1.4rem;">!</span>
                  <h3 style="font-size:1.2rem; color:var(--text-main);">Skills You Need to Learn</h3>
                </div>
                <span class="badge badge-gap">${analysis.missingSkills.length} Skill Gaps</span>
              </div>

              ${analysis.missingSkills.length === 0 ? `
                <div style="text-align:center; padding:30px 10px;">
                  <div style="font-size:36px; margin-bottom:10px;">🎉</div>
                  <h4 style="color:var(--skill-match-green);">All Required Skills Mastered!</h4>
                  <p style="margin-top:6px;">You are fully ready to apply for this job listing.</p>
                  <a href="#jobs" class="btn btn-success mt-16">Apply for this Job Now</a>
                </div>
              ` : `
                <div class="skills-stack">
                  ${analysis.missingSkills.map(ms => `
                    <div class="skill-item-card missing">
                      <div class="flex-between" style="width:100%;">
                        <div>
                          <strong style="font-size:1.1rem; color:#b45309;">! ${ms.name}</strong>
                          <p style="font-size:0.85rem; margin-top:2px;">${ms.description}</p>
                        </div>
                        <span class="badge badge-gap">${ms.importance} Priority</span>
                      </div>

                      <!-- Detailed Missing Skill Attributes (Requirement 12) -->
                      <div class="missing-details-grid" style="background:#fffbeb; padding:10px 12px; border-radius:6px; border:1px solid #fef3c7;">
                        <div>
                          <span style="display:block; font-size:0.75rem; color:#78350f;">Current Level:</span>
                          <strong>${ms.currentLevel}</strong>
                        </div>
                        <div>
                          <span style="display:block; font-size:0.75rem; color:#78350f;">Required Level:</span>
                          <strong>${ms.requiredLevel}</strong>
                        </div>
                        <div>
                          <span style="display:block; font-size:0.75rem; color:#78350f;">Estimated Duration:</span>
                          <strong>${ms.estimatedLearningDuration}</strong>
                        </div>
                      </div>

                      <!-- Recommended Topics -->
                      <div style="width:100%; font-size:0.85rem; margin-top:4px;">
                        <span style="font-weight:600; color:#475569;">Recommended Topics:</span>
                        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;">
                          ${(ms.topics || []).slice(0, 4).map(t => `<span class="badge" style="background:#ffffff; border:1px solid #fed7aa; color:#9a3412;">${t}</span>`).join('')}
                        </div>
                      </div>

                      <div style="margin-top:8px; display:flex; gap:10px; width:100%; flex-wrap:wrap;">
                        <button class="btn btn-amber btn-sm" onclick="skillAnalysisModule.createSinglePlan('${ms.name}')">
                          ⚡ Create Learning Plan
                        </button>
                        <a href="#test?skill=${encodeURIComponent(ms.name)}" class="btn btn-outline btn-sm">
                          📝 Take Skill Test
                        </a>
                        <a href="#youtube" class="btn btn-outline btn-sm" onclick="youtube.filterBySkill('${ms.name}')">
                          📺 Watch YouTube Videos
                        </a>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <!-- Informational Footnote -->
          <div class="card" style="background:#f8fafc; border-color:var(--border-subtle); text-align:center;">
            <p style="font-size:0.85rem;">
              <strong>SkillSync Engine Note:</strong> ${analysis.disclaimer}
            </p>
          </div>
        </div>
      `;

      this.bindEvents(selectedJob, analysis);
    } catch (err) {
      console.error('Skill analysis error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading skill analysis: ${err.message}</p></div>`;
    }
  },

  bindEvents(selectedJob, analysis) {
    const jobSelect = document.getElementById('analysis-job-select');
    if (jobSelect) {
      jobSelect.addEventListener('change', (e) => {
        this.currentJobId = e.target.value;
        this.render();
      });
    }

    const reAnalyzeBtn = document.getElementById('re-analyze-btn');
    if (reAnalyzeBtn) {
      reAnalyzeBtn.addEventListener('click', async () => {
        try {
          reAnalyzeBtn.textContent = 'Recalculating...';
          const res = await api.post('/skill-analysis/re-analyze', { jobId: selectedJob._id });
          api.showToast(res.message, 'success');
          await this.render();
        } catch (err) {
          api.showToast(err.message, 'error');
        } finally {
          if (reAnalyzeBtn) reAnalyzeBtn.textContent = '🔄 Re-Analyze My Skills';
        }
      });
    }

    const createPlanBtn = document.getElementById('create-plan-global-btn');
    if (createPlanBtn) {
      createPlanBtn.addEventListener('click', async () => {
        try {
          const res = await api.post('/learning-plan', { jobId: selectedJob._id });
          api.showToast('Learning roadmap generated based on your skill gaps!', 'success');
          window.location.hash = '#roadmap';
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }
  },

  async createSinglePlan(skillName) {
    try {
      const res = await api.post('/learning-plan', {
        jobId: this.currentJobId,
        customMissingSkills: [skillName]
      });
      api.showToast(`Personalized roadmap generated for ${skillName}!`, 'success');
      window.location.hash = '#roadmap';
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  }
};
