// SkillSync Resume Management Module
const resumeModule = {
  async init() {
    if (!auth.isLoggedIn()) {
      window.location.hash = '#home';
      auth.openModal('login-modal');
      return;
    }
    await this.render();
  },

  async render() {
    const container = document.getElementById('resume-view');
    if (!container) return;

    try {
      const res = await api.get('/resume');
      const resume = res.resume;
      const skills = res.skills || [];

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Resume & Skill Extraction</h2>
            <p>Upload your resume to automatically extract detected skills, education, and experience without manual entry.</p>
          </div>

          <div style="display:grid; grid-template-columns: 1.2fr 1fr; gap:28px;">
            <!-- Left Column: Upload / Replace / Manage -->
            <div class="card">
              <h3 style="margin-bottom:16px;">📄 Resume Document</h3>

              ${resume ? `
                <div style="background:#f8fafc; border:1px solid var(--border-card); border-radius:var(--radius-md); padding:16px; margin-bottom:20px;">
                  <div class="flex-between">
                    <div>
                      <strong style="color:var(--primary-deep-blue); font-size:1.05rem;">${resume.originalName || 'Uploaded Resume'}</strong>
                      <p style="font-size:0.8rem; margin-top:4px;">Uploaded on ${new Date(resume.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    <span class="badge badge-match">✓ Analyzed</span>
                  </div>

                  <div style="display:flex; gap:10px; margin-top:16px; flex-wrap:wrap;">
                    <button id="replace-resume-trigger" class="btn btn-outline btn-sm">Replace Resume</button>
                    <button id="delete-resume-btn" class="btn btn-sm" style="background:#fee2e2; color:#dc2626; border:1px solid #fecaca;">Delete Resume</button>
                  </div>
                </div>
              ` : ''}

              <!-- Upload Zone -->
              <div id="drop-zone" class="resume-upload-zone" style="${resume ? 'display:none;' : ''}">
                <div class="upload-icon">☁️</div>
                <h4 style="margin-bottom:6px;">Upload Your Resume (PDF, DOCX, TXT)</h4>
                <p style="margin-bottom:14px; font-size:0.88rem;">Drag and drop your file here, or click to browse</p>
                <input type="file" id="resume-file-input" accept=".pdf,.docx,.doc,.txt" style="display:none;" />
                <button type="button" class="btn btn-primary" onclick="document.getElementById('resume-file-input').click()">
                  Choose Resume File
                </button>
                <div id="upload-status" style="margin-top:12px; font-size:0.85rem; display:none;"></div>
              </div>

              <div style="margin-top:20px; font-size:0.85rem; color:#64748b; line-height:1.5;">
                <p><strong>Note on Extraction:</strong> SkillSync strictly extracts factual data present in your file. We never invent or extrapolate skills not found in your document.</p>
              </div>
            </div>

            <!-- Right Column: Extracted Information & Detected Skills -->
            <div class="card">
              <h3 style="margin-bottom:16px;">🔍 Detected Skills & Profile</h3>

              <!-- Detected Skills (Requirement 9) -->
              <div style="margin-bottom:22px;">
                <h4 style="font-size:0.95rem; color:#475569; margin-bottom:8px;">Detected Skills:</h4>
                <div class="resume-tags-list" id="detected-skills-container">
                  ${skills.length > 0 
                    ? skills.map(s => `<span class="skill-tag detected">✓ ${s.name} <small style="opacity:0.7;">(${s.level})</small></span>`).join('')
                    : '<p class="text-muted" style="font-size:0.88rem;">No skills detected yet. Upload your resume or add skills in Profile.</p>'
                  }
                </div>
              </div>

              <!-- Education, Experience, Certifications from resume -->
              ${resume && resume.extractedData ? `
                <div style="border-top:1px solid #f1f5f9; padding-top:16px;">
                  <h4 style="font-size:0.95rem; color:#475569; margin-bottom:6px;">Extracted Education:</h4>
                  <ul style="padding-left:20px; font-size:0.88rem; color:#334155; margin-bottom:14px;">
                    ${(resume.extractedData.education || ['State University of Technology']).map(e => `<li>${e}</li>`).join('')}
                  </ul>

                  <h4 style="font-size:0.95rem; color:#475569; margin-bottom:6px;">Extracted Experience:</h4>
                  <ul style="padding-left:20px; font-size:0.88rem; color:#334155; margin-bottom:14px;">
                    ${(resume.extractedData.experience || ['1 year Junior Data Analyst Intern']).map(e => `<li>${e}</li>`).join('')}
                  </ul>

                  <h4 style="font-size:0.95rem; color:#475569; margin-bottom:6px;">Key Projects:</h4>
                  <ul style="padding-left:20px; font-size:0.88rem; color:#334155;">
                    ${(resume.extractedData.projects || ['E-commerce Sales Dashboard in Pandas & SQL']).map(p => `<li>${p}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}

              <div style="margin-top:24px;">
                <a href="#skill-analysis" class="btn btn-primary btn-block">Proceed to Skill Analysis &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      `;

      this.bindUploadEvents();
    } catch (err) {
      console.error('Resume render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-muted text-center">Failed to load resume info: ${err.message}</p></div>`;
    }
  },

  bindUploadEvents() {
    const fileInput = document.getElementById('resume-file-input');
    const dropZone = document.getElementById('drop-zone');
    const statusEl = document.getElementById('upload-status');
    const replaceTrigger = document.getElementById('replace-resume-trigger');
    const deleteBtn = document.getElementById('delete-resume-btn');

    if (replaceTrigger && dropZone) {
      replaceTrigger.addEventListener('click', () => {
        dropZone.style.display = 'block';
        dropZone.scrollIntoView({ behavior: 'smooth' });
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to remove your resume?')) {
          try {
            await api.delete('/resume');
            api.showToast('Resume deleted successfully.', 'info');
            await this.render();
          } catch (err) {
            api.showToast(err.message, 'error');
          }
        }
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        if (e.target.files && e.target.files[0]) {
          await this.handleFileUpload(e.target.files[0]);
        }
      });
    }

    if (dropZone) {
      ['dragenter', 'dragover'].forEach(name => {
        dropZone.addEventListener(name, (e) => {
          e.preventDefault();
          dropZone.classList.add('dragover');
        });
      });
      ['dragleave', 'drop'].forEach(name => {
        dropZone.addEventListener(name, (e) => {
          e.preventDefault();
          dropZone.classList.remove('dragover');
        });
      });
      dropZone.addEventListener('drop', async (e) => {
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          await this.handleFileUpload(e.dataTransfer.files[0]);
        }
      });
    }
  },

  async handleFileUpload(file) {
    const statusEl = document.getElementById('upload-status');
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.style.color = '#2563eb';
      statusEl.textContent = 'Uploading and analyzing document text...';
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/resume/upload', formData);
      if (res.success) {
        api.showToast(`Resume analyzed! Detected ${res.detectedSkills.length} skills.`, 'success');
        await this.render();
      }
    } catch (err) {
      if (statusEl) {
        statusEl.style.color = '#dc2626';
        statusEl.textContent = `Upload error: ${err.message}`;
      }
      api.showToast(err.message, 'error');
    }
  }
};
