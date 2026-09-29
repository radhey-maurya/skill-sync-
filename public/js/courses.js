// SkillSync Course Recommendations Module
const coursesModule = {
  activeCategory: 'All',
  searchQuery: '',

  async init() {
    await this.render();
  },

  async render() {
    const container = document.getElementById('courses-view');
    if (!container) return;

    try {
      const categories = [
        'All', 'Python', 'SQL', 'Data Science', 'Data Analytics', 
        'Machine Learning', 'AI', 'Data Engineering', 'DSA', 'Cloud', 
        'Git/GitHub', 'Web Development'
      ];

      let endpoint = `/courses?category=${this.activeCategory}`;
      if (this.searchQuery) endpoint += `&search=${encodeURIComponent(this.searchQuery)}`;

      const res = await api.get(endpoint);
      const courses = res.courses || [];

      container.innerHTML = `
        <div class="container section-padding">
          <div class="section-header">
            <h2>Recommended Professional Courses</h2>
            <p>Curated learning programs from Coursera, Udemy, and edX mapped specifically to your missing technical skill gaps.</p>
          </div>

          <!-- Search & Filter Controls -->
          <div class="card mb-24" style="padding:16px 20px;">
            <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap;">
              <input type="text" id="course-search-input" class="form-control" style="flex:1; min-width:240px;" placeholder="Search courses by skill (e.g., Power BI, SQL, Python, React)..." value="${this.searchQuery}">
              <button id="course-search-btn" class="btn btn-primary btn-sm">Search</button>
            </div>
          </div>

          <!-- Category Pills (Requirement 15) -->
          <div class="category-filter-pills">
            ${categories.map(cat => `
              <button class="category-pill ${this.activeCategory === cat ? 'active' : ''}" onclick="coursesModule.filterCategory('${cat}')">
                ${cat}
              </button>
            `).join('')}
          </div>

          <!-- Courses Grid -->
          <div class="course-grid">
            ${courses.length === 0 ? `
              <div style="grid-column: 1 / -1; text-align:center; padding:40px 0;">
                <p class="text-muted">No courses found matching this criteria.</p>
              </div>
            ` : courses.map(c => `
              <div class="course-card">
                <div class="course-card-body">
                  <div>
                    <div class="flex-between mb-12">
                      <span class="badge ${c.isRecommendedForGap ? 'badge-gap' : 'badge-blue'}">
                        ${c.isRecommendedForGap ? '🔥 Matches Your Skill Gap' : c.category}
                      </span>
                      <span style="font-weight:700; color:#eab308; font-size:0.9rem;">
                        ★ ${c.rating || 4.8}
                      </span>
                    </div>

                    <h3 class="course-card-title">${c.title}</h3>
                    <p style="font-size:0.88rem; margin-bottom:14px;">${c.description}</p>
                  </div>

                  <div>
                    <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:#64748b; margin-bottom:14px; border-top:1px solid #f1f5f9; padding-top:10px;">
                      <span><strong>Platform:</strong> ${c.platform}</span>
                      <span><strong>Skill:</strong> ${c.skill}</span>
                      <span><strong>Duration:</strong> ${c.duration}</span>
                    </div>

                    <a href="${c.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-block">
                      Start Learning &rarr;
                    </a>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      this.bindEvents();
    } catch (err) {
      console.error('Courses render error:', err);
      container.innerHTML = `<div class="container section-padding"><p class="text-center text-muted">Error loading courses: ${err.message}</p></div>`;
    }
  },

  bindEvents() {
    const searchInput = document.getElementById('course-search-input');
    const searchBtn = document.getElementById('course-search-btn');

    const executeSearch = () => {
      this.searchQuery = searchInput.value.trim();
      this.render();
    };

    if (searchBtn) searchBtn.addEventListener('click', executeSearch);
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') executeSearch();
      });
    }
  },

  filterCategory(cat) {
    this.activeCategory = cat;
    this.render();
  }
};
