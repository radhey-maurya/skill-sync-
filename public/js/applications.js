// SkillSync Job Application Tracker Module
const applicationsModule = {
  statusFilter: 'All',

  async init() {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('applications-view');
    if (!container) return;

    try {
      const endpoint = this.statusFilter !== 'All' ? `/applications?status=${this.statusFilter}` : '/applications';
      const res = await api.get(endpoint);
      const apps = res.applications || [];

      const statuses = ['All', 'Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Job Application Tracker</h2>
            <p>Organize and monitor your job hunt from first bookmark to final offer.</p>
          </div>

          <!-- Top Action Bar -->
          <div class="flex-between mb-24" style="flex-wrap:wrap; gap:14px;">
            <!-- Status Filter Tabs -->
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${statuses.map(st => `
                <button class="btn btn-sm ${this.statusFilter === st ? 'btn-primary' : 'btn-outline'}" onclick="applicationsModule.filterStatus('${st}')">
                  ${st}
                </button>
              `).join('')}
            </div>

            <button class="btn btn-primary btn-sm" onclick="applicationsModule.openAddModal()">
              + Track New Application
            </button>
          </div>

          <!-- Applications Table (Requirement 30) -->
          <div class="applications-table-wrapper">
            <table class="applications-table">
              <thead>
                <tr>
                  <th>Job Title & Company</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Notes</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${apps.length === 0 ? `
                  <tr>
                    <td colspan="6" style="text-align:center; padding:40px; color:#64748b;">
                      No applications found under this status.
                    </td>
                  </tr>
                ` : apps.map(app => `
                  <tr>
                    <td>
                      <strong style="color:var(--text-main); font-size:1rem;">${app.jobTitle}</strong>
                      <div style="font-size:0.85rem; color:var(--primary-deep-blue); font-weight:600;">${app.company}</div>
                    </td>
                    <td>${app.location || 'Remote'}</td>
                    <td>
                      <select class="form-control" style="width:auto; padding:4px 8px; font-size:0.85rem; border-color:${this.getStatusColor(app.status)};" onchange="applicationsModule.updateStatus('${app._id}', this.value)">
                        ${['Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'].map(s => `
                          <option value="${s}" ${app.status === s ? 'selected' : ''}>${s}</option>
                        `).join('')}
                      </select>
                    </td>
                    <td>${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>
                    <td style="max-width:240px; font-size:0.85rem; color:#475569;">
                      ${app.notes || '<span class="text-muted">No notes added</span>'}
                    </td>
                    <td style="text-align:right;">
                      <div style="display:flex; justify-content:flex-end; gap:8px;">
                        <button class="btn btn-outline btn-sm" onclick="applicationsModule.editNotes('${app._id}', '${(app.notes || '').replace(/'/g, "\\'")}')">
                          ✏️ Notes
                        </button>
                        <button class="btn btn-sm" style="background:#fee2e2; color:#dc2626; border:1px solid #fecaca;" onclick="applicationsModule.deleteApp('${app._id}')">
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Add Application Modal -->
        <div id="add-app-modal" class="modal-overlay">
          <div class="modal-card">
            <div class="modal-header">
              <h3>Track Job Application</h3>
              <button class="modal-close-btn" onclick="applicationsModule.closeAddModal()">&times;</button>
            </div>
            <form id="add-app-form">
              <div class="modal-body">
                <div class="form-group">
                  <label for="app-job-title">Job Title *</label>
                  <input type="text" id="app-job-title" class="form-control" required placeholder="e.g. Data Analyst" />
                </div>
                <div class="form-group">
                  <label for="app-company">Company Name *</label>
                  <input type="text" id="app-company" class="form-control" required placeholder="e.g. Acme Analytics" />
                </div>
                <div class="form-group">
                  <label for="app-location">Location</label>
                  <input type="text" id="app-location" class="form-control" placeholder="e.g. Remote / New York, NY" />
                </div>
                <div class="form-group">
                  <label for="app-status">Application Status</label>
                  <select id="app-status" class="form-control">
                    <option value="Applied" selected>Applied</option>
                    <option value="Saved">Saved</option>
                    <option value="Assessment">Assessment</option>
                    <option value="Interview">Interview</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="app-link">Job Listing URL</label>
                  <input type="url" id="app-link" class="form-control" placeholder="https://careers.example.com/job/123" />
                </div>
                <div class="form-group">
                  <label for="app-notes">Notes / Interview Date</label>
                  <textarea id="app-notes" class="form-control" placeholder="e.g. Phone screen on Tuesday, review SQL exercises..."></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline" onclick="applicationsModule.closeAddModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Application</button>
              </div>
            </form>
          </div>
        </div>
      `;

      this.bindModalEvents();
    } catch (err) {
      console.error('Applications render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading applications: ${err.message}</p></div>`;
    }
  },

  getStatusColor(status) {
    if (status === 'Selected') return '#10b981';
    if (status === 'Interview' || status === 'Assessment') return '#2563eb';
    if (status === 'Applied') return '#38bdf8';
    if (status === 'Saved') return '#f59e0b';
    return '#94a3b8';
  },

  filterStatus(status) {
    this.statusFilter = status;
    this.render();
  },

  openAddModal() {
    const modal = document.getElementById('add-app-modal');
    if (modal) modal.classList.add('active');
  },

  closeAddModal() {
    const modal = document.getElementById('add-app-modal');
    if (modal) modal.classList.remove('active');
  },

  bindModalEvents() {
    const form = document.getElementById('add-app-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const jobTitle = document.getElementById('app-job-title').value;
          const company = document.getElementById('app-company').value;
          const location = document.getElementById('app-location').value;
          const status = document.getElementById('app-status').value;
          const applicationUrl = document.getElementById('app-link').value;
          const notes = document.getElementById('app-notes').value;

          await api.post('/applications', {
            jobTitle,
            company,
            location,
            status,
            applicationUrl,
            notes
          });

          api.showToast('Job application tracked successfully!', 'success');
          this.closeAddModal();
          await this.render();
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }
  },

  async updateStatus(id, newStatus) {
    try {
      await api.put(`/applications/${id}`, { status: newStatus });
      api.showToast(`Status updated to ${newStatus}!`, 'success');
    } catch (err) {
      api.showToast(err.message, 'error');
    }
  },

  async editNotes(id, currentNotes) {
    const newNotes = prompt('Update notes / interview schedule for this application:', currentNotes);
    if (newNotes !== null) {
      try {
        await api.put(`/applications/${id}`, { notes: newNotes });
        api.showToast('Notes updated successfully.', 'success');
        await this.render();
      } catch (err) {
        api.showToast(err.message, 'error');
      }
    }
  },

  async deleteApp(id) {
    if (confirm('Delete this tracked application?')) {
      try {
        await api.delete(`/applications/${id}`);
        api.showToast('Application deleted.', 'info');
        await this.render();
      } catch (err) {
        api.showToast(err.message, 'error');
      }
    }
  }
};
