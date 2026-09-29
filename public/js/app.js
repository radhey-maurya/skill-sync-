// SkillSync Main Application Router & Entry Point
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Auth
  auth.init();

  // Mobile Hamburger Toggle
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-active');
    });
  }

  // Handle Hash Routing
  window.addEventListener('hashchange', handleRouteChange);

  // Close mobile menu on nav link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu) navMenu.classList.remove('mobile-active');
    });
  });

  // Global Auth Events
  window.addEventListener('auth:login', () => {
    auth.updateNavbar();
  });

  window.addEventListener('auth:logout', () => {
    auth.updateNavbar();
    handleRouteChange();
  });

  // Initial Route Load
  if (!window.location.hash) {
    window.location.hash = '#home';
  } else {
    handleRouteChange();
  }
});

function handleRouteChange() {
  const hash = window.location.hash || '#home';
  const cleanRoute = hash.replace('#', '').split('?')[0] || 'home';

  // Hide all view sections
  const viewSections = document.querySelectorAll('.app-view');
  viewSections.forEach(v => v.style.display = 'none');

  // Update active navbar link
  document.querySelectorAll('.nav-link').forEach(link => {
    const target = link.getAttribute('href');
    if (target === `#${cleanRoute}` || (cleanRoute === 'skill-gap' && target === '#skill-analysis')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Show target view section & trigger module initialization
  switch (cleanRoute) {
    case 'home':
      showView('home-view');
      break;

    case 'dashboard':
      showView('dashboard-view');
      dashboard.init();
      break;

    case 'resume':
      showView('resume-view');
      resumeModule.init();
      break;

    case 'skill-analysis':
    case 'skill-gap':
      showView('skill-analysis-view');
      skillAnalysisModule.init();
      break;

    case 'roadmap':
    case 'learning-roadmap':
      showView('roadmap-view');
      roadmapModule.init();
      break;

    case 'courses':
      showView('courses-view');
      coursesModule.init();
      break;

    case 'youtube':
    case 'youtube-learning':
      showView('youtube-view');
      youtube.init();
      break;

    case 'test':
    case 'skill-test':
    case 'assessment':
      showView('test-view');
      testModule.init();
      break;

    case 'jobs':
      showView('jobs-view');
      jobsModule.init();
      break;

    case 'applications':
      showView('applications-view');
      applicationsModule.init();
      break;

    case 'profile':
      showView('profile-view');
      profileModule.init();
      break;

    case 'admin':
      showView('admin-view');
      adminModule.init();
      break;

    default:
      showView('home-view');
  }

  // Scroll to top upon route change
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showView(viewId) {
  const target = document.getElementById(viewId);
  if (target) {
    target.style.display = 'block';
  }
}
