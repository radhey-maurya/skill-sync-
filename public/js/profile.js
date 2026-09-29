// SkillSync Profile Management Module
const profileModule = {
  async init() {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('profile-view');
    if (!container) return;

    try {
      const res = await api.get('/users/profile');
      const user = res.user;
      const prof = user.profile || {};

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Your Professional Profile</h2>
            <p>Maintain your educational background, career goals, and verified skills to optimize your matching accuracy.</p>
          </div>

          <div class="card" style="max-width:850px; margin:0 auto;">
            <form id="profile-edit-form">
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="form-group">
                  <label for="prof-name">Full Name *</label>
                  <input type="text" id="prof-name" class="form-control" value="${user.name || ''}" required />
                </div>
                <div class="form-group">
                  <label for="prof-email">Email Address</label>
                  <input type="email" id="prof-email" class="form-control" value="${user.email || ''}" disabled style="background:#f1f5f9;" />
                </div>
              </div>

              <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="form-group">
                  <label for="prof-phone">Phone Number</label>
                  <input type="tel" id="prof-phone" class="form-control" value="${prof.phone || ''}" placeholder="+1 (555) 000-0000" />
                </div>
                <div class="form-group">
                  <label for="prof-location">Preferred Location</label>
                  <input type="text" id="prof-location" class="form-control" value="${prof.preferredLocation || 'Remote'}" placeholder="e.g. Remote / New York" />
                </div>
              </div>

              <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="form-group">
                  <label for="prof-goal">Career Goal</label>
                  <input type="text" id="prof-goal" class="form-control" value="${prof.careerGoal || ''}" placeholder="e.g. Become a Senior Data Analyst" />
                </div>
                <div class="form-group">
                  <label for="prof-target-role">Preferred Job Role</label>
                  <input type="text" id="prof-target-role" class="form-control" value="${prof.preferredJobRole || 'Data Analyst'}" placeholder="e.g. Data Analyst" />
                </div>
              </div>

              <div style="display:grid; grid-template-columns:2fr 1fr; gap:16px;">
                <div class="form-group">
                  <label for="prof-college">College / University</label>
                  <input type="text" id="prof-college" class="form-control" value="${prof.college || ''}" placeholder="e.g. State University" />
                </div>
                <div class="form-group">
                  <label for="prof-grad-year">Graduation Year</label>
                  <input type="text" id="prof-grad-year" class="form-control" value="${prof.graduationYear || '2025'}" placeholder="2025" />
                </div>
              </div>

              <div class="form-group">
                <label for="prof-degree">Degree & Major</label>
                <input type="text" id="prof-degree" class="form-control" value="${prof.degree || ''}" placeholder="e.g. B.S. in Computer Science" />
              </div>

              <div class="form-group">
                <label for="prof-skills-input">Skills (comma-separated)</label>
                <input type="text" id="prof-skills-input" class="form-control" value="${(user.skills || []).map(s => s.name).join(', ')}" placeholder="Python, SQL, Pandas, Excel, Git..." />
                <small class="text-muted" style="font-size:0.8rem;">Adding skills here immediately informs your real-time Skill Match calculation.</small>
              </div>

              <div class="form-group">
                <label for="prof-experience">Experience Summary</label>
                <textarea id="prof-experience" class="form-control" placeholder="Describe your internships, analyst experience, or academic background...">${prof.experience || ''}</textarea>
              </div>

              <div class="flex-between mt-24">
                <a href="#dashboard" class="btn btn-outline">Back to Dashboard</a>
                <button type="submit" class="btn btn-primary">Save Profile Changes</button>
              </div>
            </form>
          </div>
        </div>
      `;

      this.bindEvents(user);
    } catch (err) {
      console.error('Profile render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading profile: ${err.message}</p></div>`;
    }
  },

  bindEvents(user) {
    const form = document.getElementById('profile-edit-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const name = document.getElementById('prof-name').value;
          const phone = document.getElementById('prof-phone').value;
          const preferredLocation = document.getElementById('prof-location').value;
          const careerGoal = document.getElementById('prof-goal').value;
          const preferredJobRole = document.getElementById('prof-target-role').value;
          const college = document.getElementById('prof-college').value;
          const graduationYear = document.getElementById('prof-grad-year').value;
          const degree = document.getElementById('prof-degree').value;
          const skillsRaw = document.getElementById('prof-skills-input').value;
          const experience = document.getElementById('prof-experience').value;

          const skills = skillsRaw.split(',').map(s => s.trim()).filter(Boolean).map(sName => ({
            name: sName,
            level: 'Beginner to IntermediateI',
            source: 'profile'
          }));

          const res = await api.put('/users/profile', {
            name,
            phone,
            preferredLocation,
            careerGoal,
            preferredJobRole,
            college,
            graduationYear,
            degree,
            experience,
            skills
          });

          api.setUser(res.user);
          auth.updateNavbar();
          api.showToast('Profile updated successfully!', 'success');
          await this.render();
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }
  }
};
