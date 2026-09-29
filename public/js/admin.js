// SkillSync Admin Dashboard Module
const adminModule = {
  currentSection: 'overview', // 'overview' | 'users' | 'jobs' | 'skills' | 'courses' | 'resources' | 'applications'

  async init() {
    if (!auth.isLoggedIn() || !auth.isAdmin()) {
      window.location.hash = '#home';
      api.showToast('Administrator privileges required to view Admin Console.', 'error');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('admin-view');
    if (!container) return;

    try {
      const statsRes = await api.get('/admin/stats');
      const stats = statsRes.stats || {};

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>SkillSync Admin Control Console</h2>
            <p>Platform-level administration for user accounts, job postings, skills taxonomy, and educational content.</p>
          </div>

          <div class="admin-layout">
            <!-- Admin Sidebar Navigation (Requirement 33) -->
            <aside class="admin-sidebar">
              <div class="admin-nav-item ${this.currentSection === 'overview' ? 'active' : ''}" onclick="adminModule.switchSection('overview')">
                📊 Platform Overview
              </div>
              <div class="admin-nav-item ${this.currentSection === 'users' ? 'active' : ''}" onclick="adminModule.switchSection('users')">
                👥 Manage Users (${stats.totalUsers || 0})
              </div>
              <div class="admin-nav-item ${this.currentSection === 'jobs' ? 'active' : ''}" onclick="adminModule.switchSection('jobs')">
                💼 Manage Jobs (${stats.totalJobs || 0})
              </div>
              <div class="admin-nav-item ${this.currentSection === 'skills' ? 'active' : ''}" onclick="adminModule.switchSection('skills')">
                ⚡ Skills Catalog (${stats.totalSkills || 0})
              </div>
              <div class="admin-nav-item ${this.currentSection === 'courses' ? 'active' : ''}" onclick="adminModule.switchSection('courses')">
                🎓 Courses (${stats.totalCourses || 0})
              </div>
              <div class="admin-nav-item ${this.currentSection === 'resources' ? 'active' : ''}" onclick="adminModule.switchSection('resources')">
                📺 YouTube Resources (${stats.totalResources || 0})
              </div>
              <div class="admin-nav-item ${this.currentSection === 'applications' ? 'active' : ''}" onclick="adminModule.switchSection('applications')">
                📋 Applications (${stats.totalApplications || 0})
              </div>
            </aside>

            <!-- Admin Dynamic Content Area -->
            <main id="admin-section-content" class="card" style="padding:24px;">
              ${await this.getSectionContent(stats)}
            </main>
          </div>
        </div>

        <!-- Add Job Modal -->
        <div id="admin-job-modal" class="modal-overlay">
          <div class="modal-card">
            <div class="modal-header">
              <h3>Post New Career Role</h3>
              <button class="modal-close-btn" onclick="adminModule.closeModal('admin-job-modal')">&times;</button>
            </div>
            <form id="admin-job-form">
              <div class="modal-body">
                <div class="form-group">
                  <label>Job Title *</label>
                  <input type="text" id="ajob-title" class="form-control" required placeholder="e.g. Senior Machine Learning Engineer" />
                </div>
                <div class="form-group">
                  <label>Company *</label>
                  <input type="text" id="ajob-company" class="form-control" required placeholder="e.g. DeepMind Tech" />
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                  <div class="form-group">
                    <label>Location</label>
                    <input type="text" id="ajob-location" class="form-control" placeholder="Remote / San Francisco" />
                  </div>
                  <div class="form-group">
                    <label>Workplace Type</label>
                    <select id="ajob-workplace" class="form-control">
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-site">On-site</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label>Required Skills (comma-separated) *</label>
                  <input type="text" id="ajob-skills" class="form-control" required placeholder="Python, SQL, Machine Learning..." />
                </div>
                <div class="form-group">
                  <label>Job Description *</label>
                  <textarea id="ajob-desc" class="form-control" required placeholder="Detailed role description..."></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="adminModule.closeModal('admin-job-modal')">Cancel</button>
                <button type="submit" class="btn btn-primary">Create Job</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Add Skill Modal -->
        <div id="admin-skill-modal" class="modal-overlay">
          <div class="modal-card">
            <div class="modal-header">
              <h3>Add Skill to Taxonomy</h3>
              <button class="modal-close-btn" onclick="adminModule.closeModal('admin-skill-modal')">&times;</button>
            </div>
            <form id="admin-skill-form">
              <div class="modal-body">
                <div class="form-group">
                  <label>Skill Name *</label>
                  <input type="text" id="askill-name" class="form-control" required placeholder="e.g. TypeScript" />
                </div>
                <div class="form-group">
                  <label>Category *</label>
                  <input type="text" id="askill-category" class="form-control" required placeholder="e.g. Web Development" />
                </div>
                <div class="form-group">
                  <label>Key Subtopics (comma-separated)</label>
                  <input type="text" id="askill-topics" class="form-control" placeholder="Generics, Interfaces, Types..." />
                </div>
                <div class="form-group">
                  <label>Estimated Learning Duration</label>
                  <input type="text" id="askill-duration" class="form-control" value="3 Weeks" />
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="adminModule.closeModal('admin-skill-modal')">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Skill</button>
              </div>
            </form>
          </div>
        </div>
      `;

      this.bindAdminForms();
    } catch (err) {
      console.error('Admin render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading Admin Console: ${err.message}</p></div>`;
    }
  },

  async switchSection(section) {
    this.currentSection = section;
    await this.render();
  },

  async getSectionContent(stats) {
    if (this.currentSection === 'overview') {
      return `
        <div>
          <h3 style="margin-bottom:16px;">Platform Metrics Summary</h3>
          <div class="admin-stats-summary">
            <div class="stat-box">
              <span class="stat-label">Total Users</span>
              <span class="stat-value text-blue">${stats.totalUsers || 0}</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">Active Jobs</span>
              <span class="stat-value text-green">${stats.totalJobs || 0}</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">Skills Catalog</span>
              <span class="stat-value text-amber">${stats.totalSkills || 0}</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">YouTube Resources</span>
              <span class="stat-value text-main">${stats.totalResources || 0}</span>
            </div>
          </div>
          <p class="text-muted" style="font-size:0.9rem; line-height:1.6;">
            SkillSync's automated engine keeps users synchronized with current market job criteria, extracting factual resume skills, calculating exact Skill Match percentages (GREEN), highlighting Skill Gaps (AMBER), and delivering connected YouTube video lessons and roadmaps.
          </p>
        </div>
      `;
    }

    if (this.currentSection === 'users') {
      const res = await api.get('/admin/users');
      const users = res.users || [];
      return `
        <div>
          <div class="flex-between mb-16">
            <h3>Registered User Accounts (${users.length})</h3>
          </div>
          <table class="applications-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Detected Skills</th>
                <th>Account Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><strong>${u.name}</strong></td>
                  <td>${u.email}</td>
                  <td><span class="badge ${u.role === 'Admin' ? 'badge-blue' : 'badge-match'}">${u.role}</span></td>
                  <td>${(u.skills || []).length} Skills</td>
                  <td><span class="badge ${u.isDisabled ? 'badge-gap' : 'badge-match'}">${u.isDisabled ? 'Disabled' : 'Active'}</span></td>
                  <td>
                    ${u.role !== 'Admin' ? `
                      <button class="btn btn-sm btn-outline" onclick="adminModule.toggleUserStatus('${u._id}')">
                        ${u.isDisabled ? 'Enable' : 'Disable'}
                      </button>
                    ` : '<small class="text-muted">Protected</small>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (this.currentSection === 'jobs') {
      const res = await api.get('/admin/jobs');
      const jobs = res.jobs || [];
      return `
        <div>
          <div class="flex-between mb-16">
            <h3>Job Listings (${jobs.length})</h3>
            <button class="btn btn-primary btn-sm" onclick="adminModule.openModal('admin-job-modal')">+ Add Job</button>
          </div>
          <table class="applications-table">
            <thead>
              <tr>
                <th>Title & Company</th>
                <th>Location</th>
                <th>Required Skills</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${jobs.map(j => `
                <tr>
                  <td>
                    <strong>${j.title}</strong>
                    <div style="font-size:0.82rem; color:#64748b;">${j.company}</div>
                  </td>
                  <td>${j.location} (${j.workplaceType})</td>
                  <td>${(j.requiredSkills || []).slice(0, 3).join(', ')}...</td>
                  <td><span class="badge badge-match">${j.status || 'Active'}</span></td>
                  <td>
                    <button class="btn btn-sm" style="background:#fee2e2; color:#dc2626;" onclick="adminModule.deleteJob('${j._id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (this.currentSection === 'skills') {
      const res = await api.get('/admin/skills');
      const skills = res.skills || [];
      return `
        <div>
          <div class="flex-between mb-16">
            <h3>Skills Taxonomy (${skills.length})</h3>
            <button class="btn btn-primary btn-sm" onclick="adminModule.openModal('admin-skill-modal')">+ Add Skill</button>
          </div>
          <table class="applications-table">
            <thead>
              <tr>
                <th>Skill Name</th>
                <th>Category</th>
                <th>Subtopics</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${skills.map(s => `
                <tr>
                  <td><strong>${s.name}</strong></td>
                  <td><span class="badge badge-blue">${s.category}</span></td>
                  <td style="max-width:280px; font-size:0.85rem;">${(s.topics || []).slice(0, 4).join(', ')}</td>
                  <td>${s.estimatedLearningDuration || '2 Weeks'}</td>
                  <td>
                    <button class="btn btn-sm" style="background:#fee2e2; color:#dc2626;" onclick="adminModule.deleteSkill('${s._id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (this.currentSection === 'resources') {
      const res = await api.get('/admin/resources');
      const resources = res.resources || [];
      return `
        <div>
          <div class="flex-between mb-16">
            <h3>YouTube Educational Resources (${resources.length})</h3>
          </div>
          <table class="applications-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Skill & Topic</th>
                <th>Channel</th>
                <th>Duration</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${resources.map(r => `
                <tr>
                  <td><strong style="font-size:0.9rem;">${r.title}</strong></td>
                  <td><span class="badge badge-blue">${r.skill} • ${r.topic}</span></td>
                  <td>${r.channel}</td>
                  <td>${r.duration}</td>
                  <td>
                    <button class="btn btn-sm" style="background:#fee2e2; color:#dc2626;" onclick="adminModule.deleteResource('${r._id}')">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (this.currentSection === 'applications') {
      const res = await api.get('/admin/applications');
      const apps = res.applications || [];
      return `
        <div>
          <div class="flex-between mb-16">
            <h3>Platform Job Applications Tracker (${apps.length})</h3>
          </div>
          <table class="applications-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              ${apps.map(a => `
                <tr>
                  <td><strong>${a.jobTitle}</strong></td>
                  <td>${a.company}</td>
                  <td><span class="badge badge-match">${a.status}</span></td>
                  <td>${new Date(a.appliedDate || a.createdAt).toLocaleDateString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    return `<div>Select a tab from the sidebar</div>`;
  },

  openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  },

  closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  },

  bindAdminForms() {
    const jobForm = document.getElementById('admin-job-form');
    if (jobForm) {
      jobForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const title = document.getElementById('ajob-title').value;
          const company = document.getElementById('ajob-company').value;
          const location = document.getElementById('ajob-location').value;
          const workplaceType = document.getElementById('ajob-workplace').value;
          const requiredSkills = document.getElementById('ajob-skills').value;
          const description = document.getElementById('ajob-desc').value;

          await api.post('/admin/jobs', {
            title,
            company,
            location,
            workplaceType,
            requiredSkills,
            description
          });

          api.showToast('Job created successfully!', 'success');
          this.closeModal('admin-job-modal');
          await this.render();
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }

    const skillForm = document.getElementById('admin-skill-form');
    if (skillForm) {
      skillForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const name = document.getElementById('askill-name').value;
          const category = document.getElementById('askill-category').value;
          const topics = document.getElementById('askill-topics').value;
          const estimatedLearningDuration = document.getElementById('askill-duration').value;

          await api.post('/admin/skills', {
            name,
            category,
            topics,
            estimatedLearningDuration
          });

          api.showToast('Skill registered successfully!', 'success');
          this.closeModal('admin-skill-modal');
          await this.render();
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }
  },

  async toggleUserStatus(userId) {
    try {
      const res = await api.put(`/admin/users/${userId}/disable`);
      api.showToast(res.message, 'info');
      await this.render();
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async deleteJob(jobId) {
    if (confirm('Delete this job listing?')) {
      try {
        await api.delete(`/admin/jobs/${jobId}`);
        api.showToast('Job listing removed.', 'info');
        await this.render();
      } catch (err) {
        api.showToast(err.message, 'error');
      }
    }
  },

  async deleteSkill(skillId) {
    if (confirm('Delete this skill from taxonomy?')) {
      try {
        await api.delete(`/admin/skills/${skillId}`);
        api.showToast('Skill removed.', 'info');
        await this.render();
      } catch (err) {
        api.showToast(err.message, 'error');
      }
    }
  },

  async deleteResource(id) {
    if (confirm('Delete this YouTube resource?')) {
      try {
        await api.delete(`/admin/resources/${id}`);
        api.showToast('YouTube resource removed.', 'info');
        await this.render();
      } catch (err) {
        api.showToast(err.message, 'error');
      }
    }
  }
};
