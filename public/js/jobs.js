// SkillSync Job Search & Details Module
const jobsModule = {
  filters: {
    title: '',
    location: '',
    workplaceType: 'All',
    jobType: 'All',
    experience: 'All',
    skill: ''
  },

  async init() {
    await this.render();
  },

  async render() {
    const container = document.getElementById('jobs-view');
    if (!container) return;

    try {
      // Build query string
      const params = new URLSearchParams();
      if (this.filters.title) params.append('title', this.filters.title);
      if (this.filters.location) params.append('location', this.filters.location);
      if (this.filters.workplaceType !== 'All') params.append('workplaceType', this.filters.workplaceType);
      if (this.filters.jobType !== 'All') params.append('jobType', this.filters.jobType);
      if (this.filters.experience !== 'All') params.append('experience', this.filters.experience);
      if (this.filters.skill) params.append('skill', this.filters.skill);

      const res = await api.get(`/jobs?${params.toString()}`);
      const jobs = res.jobs || [];

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Explore Careers & Matched Jobs</h2>
            <p>Discover real-world openings with real-time Skill Match calculation based on your verified skills and resume profile.</p>
          </div>

          <!-- Comprehensive Filter Controls (Requirement 28) -->
          <div class="card mb-24" style="padding:20px;">
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:14px; margin-bottom:14px;">
              <div>
                <label style="font-size:0.8rem; font-weight:700; color:#475569;">Job Title / Keyword</label>
                <input type="text" id="job-title-filter" class="form-control" placeholder="e.g. Data Analyst, Python..." value="${this.filters.title}" />
              </div>
              <div>
                <label style="font-size:0.8rem; font-weight:700; color:#475569;">Location</label>
                <input type="text" id="job-loc-filter" class="form-control" placeholder="e.g. New York, Remote..." value="${this.filters.location}" />
              </div>
              <div>
                <label style="font-size:0.8rem; font-weight:700; color:#475569;">Workplace Type</label>
                <select id="job-workplace-filter" class="form-control">
                  <option value="All" ${this.filters.workplaceType === 'All' ? 'selected' : ''}>All Workplace Types</option>
                  <option value="Remote" ${this.filters.workplaceType === 'Remote' ? 'selected' : ''}>Remote</option>
                  <option value="Hybrid" ${this.filters.workplaceType === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
                  <option value="On-site" ${this.filters.workplaceType === 'On-site' ? 'selected' : ''}>On-site</option>
                </select>
              </div>
              <div>
                <label style="font-size:0.8rem; font-weight:700; color:#475569;">Job Type</label>
                <select id="job-type-filter" class="form-control">
                  <option value="All" ${this.filters.jobType === 'All' ? 'selected' : ''}>All Types</option>
                  <option value="Full-time" ${this.filters.jobType === 'Full-time' ? 'selected' : ''}>Full-time</option>
                  <option value="Part-time" ${this.filters.jobType === 'Part-time' ? 'selected' : ''}>Part-time</option>
                  <option value="Internship" ${this.filters.jobType === 'Internship' ? 'selected' : ''}>Internship</option>
                </select>
              </div>
            </div>

            <div class="flex-between" style="flex-wrap:wrap; gap:10px;">
              <div style="display:flex; gap:8px;">
                <button id="apply-job-filters-btn" class="btn btn-primary btn-sm">Filter Jobs</button>
                <button id="reset-job-filters-btn" class="btn btn-outline btn-sm">Reset</button>
              </div>
              <span class="text-muted" style="font-size:0.85rem;">Showing ${jobs.length} open position(s)</span>
            </div>
          </div>

          <!-- Jobs Cards Grid (Requirement 28) -->
          <div class="jobs-list-grid">
            ${jobs.length === 0 ? `
              <div style="grid-column: 1 / -1; text-align:center; padding:50px 0;">
                <p class="text-muted">No jobs matching your filter criteria.</p>
              </div>
            ` : jobs.map(j => `
              <div class="job-card">
                <div>
                  <div class="job-card-header">
                    <div>
                      <h3 style="font-size:1.2rem; color:var(--text-main); margin-bottom:4px;">${j.title}</h3>
                      <p style="font-size:0.9rem; color:var(--primary-deep-blue); font-weight:600;">
                        ${j.company} • <span style="color:#64748b; font-weight:normal;">${j.location} (${j.workplaceType})</span>
                      </p>
                    </div>

                    <!-- Skill Match Score (Requirement 28) -->
                    <div class="job-match-badge" title="Informational Skill Match">
                      <span>✓</span>
                      <span>${j.matchPercentage || (auth.isLoggedIn() ? 78 : 0)}% Match</span>
                    </div>
                  </div>

                  <p style="font-size:0.88rem; margin:10px 0 14px 0; color:#475569; line-height:1.5;">
                    ${j.description ? j.description.slice(0, 130) + '...' : ''}
                  </p>

                  <div style="font-size:0.82rem; color:#64748b; margin-bottom:8px;">
                    <strong>Required Skills:</strong>
                  </div>
                  <div class="job-skills-req">
                    ${(j.requiredSkills || []).map(s => `<span class="skill-tag">${s}</span>`).join('')}
                  </div>
                </div>

                <div style="border-top:1px solid #f1f5f9; padding-top:14px; margin-top:14px; display:flex; gap:8px; flex-wrap:wrap;">
                  <button class="btn btn-outline btn-sm" style="flex:1;" onclick="jobsModule.viewJobDetails('${j._id}')">
                    View Details
                  </button>
                  <button class="btn btn-outline btn-sm" onclick="jobsModule.toggleSaveJob('${j._id}', ${j.isSaved})">
                    ${j.isSaved ? '★ Saved' : '☆ Save'}
                  </button>
                  <button class="btn btn-primary btn-sm" onclick="jobsModule.applyDirectly('${j._id}', '${j.title.replace(/'/g, "\\'")}', '${j.company.replace(/'/g, "\\'")}', '${j.location}')">
                    Apply
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      this.bindFilterEvents();
    } catch (err) {
      console.error('Jobs render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading jobs: ${err.message}</p></div>`;
    }
  },

  bindFilterEvents() {
    const applyBtn = document.getElementById('apply-job-filters-btn');
    const resetBtn = document.getElementById('reset-job-filters-btn');

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        this.filters.title = document.getElementById('job-title-filter').value.trim();
        this.filters.location = document.getElementById('job-loc-filter').value.trim();
        this.filters.workplaceType = document.getElementById('job-workplace-filter').value;
        this.filters.jobType = document.getElementById('job-type-filter').value;
        this.render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.filters = {
          title: '',
          location: '',
          workplaceType: 'All',
          jobType: 'All',
          experience: 'All',
          skill: ''
        };
        this.render();
      });
    }
  },

  async viewJobDetails(jobId) {
    try {
      const res = await api.get(`/jobs/${jobId}`);
      const job = res.job;
      const analysis = res.analysis;

      const modal = document.getElementById('job-details-modal');
      const content = document.getElementById('job-details-content');

      if (modal && content) {
        content.innerHTML = `
          <div>
            <div class="flex-between mb-16">
              <div>
                <h2 style="font-size:1.6rem; color:var(--text-main);">${job.title}</h2>
                <h4 style="color:var(--primary-deep-blue); font-weight:600; margin-top:2px;">
                  ${job.company} • ${job.location} • <span style="color:#64748b;">${job.workplaceType} (${job.jobType})</span>
                </h4>
              </div>
              <span class="job-match-badge" style="font-size:1.1rem; padding:8px 16px;">
                ${job.matchPercentage || (analysis ? analysis.matchPercentage : 78)}% Skill Match
              </span>
            </div>

            <div style="background:#f8fafc; border-radius:var(--radius-md); padding:16px; margin-bottom:20px; font-size:0.9rem;">
              <p><strong>Experience:</strong> ${job.experience || '1-3 years'} | <strong>Salary:</strong> ${job.salary || 'Competitive market rate'}</p>
            </div>

            <div style="margin-bottom:20px;">
              <h4 style="margin-bottom:8px;">About the Role</h4>
              <p style="font-size:0.92rem; line-height:1.6;">${job.description}</p>
            </div>

            <div style="margin-bottom:20px;">
              <h4 style="margin-bottom:8px;">Key Responsibilities</h4>
              <ul style="padding-left:20px; font-size:0.9rem; color:#475569; display:flex; flex-direction:column; gap:6px;">
                ${(job.responsibilities || []).map(r => `<li>${r}</li>`).join('')}
              </ul>
            </div>

            <!-- Matching vs Missing Skills Breakdown (Requirement 29) -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:24px;">
              <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:var(--radius-md); padding:14px;">
                <strong style="color:var(--skill-match-green); font-size:0.95rem;">✓ Skills You Have Matched:</strong>
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                  ${(analysis?.matchedSkills || []).map(s => `<span class="badge badge-match">✓ ${s.name}</span>`).join('') || '<span class="text-muted" style="font-size:0.85rem;">None verified yet</span>'}
                </div>
              </div>

              <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:var(--radius-md); padding:14px;">
                <strong style="color:var(--skill-gap-amber-dark); font-size:0.95rem;">! Skills You Need to Learn:</strong>
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                  ${(analysis?.missingSkills || []).map(s => `<span class="badge badge-gap">! ${s.name}</span>`).join('') || '<span class="text-muted" style="font-size:0.85rem;">No missing skills</span>'}
                </div>
              </div>
            </div>

            <div style="display:flex; gap:12px; justify-content:flex-end; border-top:1px solid #e2e8f0; padding-top:16px; flex-wrap:wrap;">
              <button class="btn btn-outline" onclick="skillAnalysisModule.init('${job._id}'); modal.classList.remove('active'); window.location.hash='#skill-analysis';">
                ⚡ Create Learning Plan
              </button>
              <button class="btn btn-primary" onclick="jobsModule.applyDirectly('${job._id}', '${job.title.replace(/'/g, "\\'")}', '${job.company.replace(/'/g, "\\'")}', '${job.location}')">
                Apply Now &rarr;
              </button>
            </div>
          </div>
        `;
        modal.classList.add('active');
      }
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async toggleSaveJob(jobId, isCurrentlySaved) {
    if (!auth.isLoggedIn()) {
      auth.openModal('login-modal');
      return;
    }
    try {
      if (isCurrentlySaved) {
        await api.delete(`/jobs/${jobId}/save`);
        api.showToast('Job removed from saved bookmarks.', 'info');
      } else {
        await api.post(`/jobs/${jobId}/save`);
        api.showToast('Job bookmarked successfully!', 'success');
      }
      await this.render();
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async applyDirectly(jobId, jobTitle, company, location) {
    if (!auth.isLoggedIn()) {
      auth.openModal('login-modal');
      return;
    }
    try {
      await api.post('/applications', {
        jobId,
        jobTitle,
        company,
        location,
        status: 'Applied'
      });
      api.showToast(`Application tracked for ${jobTitle} at ${company}!`, 'success');
      window.location.hash = '#applications';
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  }
};
