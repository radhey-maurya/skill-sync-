// SkillSync Authentication & Session Handling
const auth = {
  init() {
    this.bindEvents();
    this.updateNavbar();
    this.validateSession();
  },

  isLoggedIn() {
    return !!api.getToken() && !!api.getUser();
  },

  isAdmin() {
    const user = api.getUser();
    return user && user.role === 'Admin';
  },

  updateNavbar() {
    const guestNav = document.getElementById('nav-guest-actions');
    const userNav = document.getElementById('nav-user-actions');
    const adminLink = document.getElementById('nav-admin-link');
    const userNameLabel = document.getElementById('nav-user-name');

    if (this.isLoggedIn()) {
      const user = api.getUser();
      if (guestNav) guestNav.style.display = 'none';
      if (userNav) userNav.style.display = 'flex';
      if (userNameLabel) userNameLabel.textContent = user.name || 'My Account';
      if (adminLink) {
        adminLink.style.display = this.isAdmin() ? 'flex' : 'none';
      }
    } else {
      if (guestNav) guestNav.style.display = 'flex';
      if (userNav) userNav.style.display = 'none';
      if (adminLink) adminLink.style.display = 'none';
    }
  },

  bindEvents() {
    // Open Login Modal
    document.querySelectorAll('.open-login-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openModal('login-modal');
      });
    });

    // Open Register Modal
    document.querySelectorAll('.open-register-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openModal('register-modal');
      });
    });

    // Close Modals
    document.querySelectorAll('.modal-close-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        this.closeAllModals();
      });
    });

    // Switch between Login and Register
    const toRegisterLink = document.getElementById('switch-to-register');
    if (toRegisterLink) {
      toRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeAllModals();
        this.openModal('register-modal');
      });
    }

    const toLoginLink = document.getElementById('switch-to-login');
    if (toLoginLink) {
      toLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeAllModals();
        this.openModal('login-modal');
      });
    }

    // Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        await this.handleLogin(email, password);
      });
    }

    // Register Form Submit
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('reg-confirm-password').value;
        const role = document.getElementById('reg-career-goal')?.value || 'Data Analyst';

        if (password.length < 10) {
          api.showToast('Use a password with at least 10 characters.', 'error');
          return;
        }

        if (password !== confirmPassword) {
          api.showToast('Passwords do not match', 'error');
          return;
        }

        try {
          const res = await api.post('/auth/register', {
            name,
            email,
            password,
            confirmPassword,
            preferredJobRole: role
          });

          if (res.success) {
            api.setToken(res.token);
            api.setUser(res.user);
            api.showToast('Welcome to SkillSync! Account created.', 'success');
            this.closeAllModals();
            this.updateNavbar();
            window.location.hash = '#dashboard';
            window.dispatchEvent(new CustomEvent('auth:login', { detail: res.user }));
          }
        } catch (err) {
          api.showToast(err.message, 'error');
        }
      });
    }

    // Password visibility toggles
    document.querySelectorAll('[data-toggle-password]').forEach(button => {
      button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;
        const reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        button.textContent = reveal ? 'Hide' : 'Show';
        button.setAttribute('aria-pressed', String(reveal));
      });
    });

    // Logout
    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLogout();
      });
    }

    // User Avatar dropdown toggle
    const avatarBtn = document.getElementById('nav-user-avatar-btn');
    const dropdown = document.getElementById('nav-user-menu-dropdown');
    if (avatarBtn && dropdown) {
      avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
      });
      document.addEventListener('click', () => {
        dropdown.classList.remove('active');
      });
    }
  },

  async handleLogin(email, password) {
    if (!email || !password) {
      api.showToast('Enter your email address and password.', 'error');
      return;
    }
    try {
      const res = await api.post('/auth/login', { email: email.trim(), password });
      if (res.success) {
        api.setToken(res.token);
        api.setUser(res.user);
        api.showToast(`Welcome back, ${res.user.name}!`, 'success');
        this.closeAllModals();
        this.updateNavbar();

        // If user is Admin and logged in as admin, optionally route to admin
        if (res.user.role === 'Admin') {
          window.location.hash = '#admin';
        } else {
          window.location.hash = '#dashboard';
        }

        window.dispatchEvent(new CustomEvent('auth:login', { detail: res.user }));
      }
    } catch (err) {
      api.showToast(err.message || 'Login failed. Please check credentials.', 'error');
    }
  },

  async validateSession() {
    if (!api.getToken()) return;
    try {
      const res = await api.get('/auth/me');
      if (res.success && res.user) {
        api.setUser(res.user);
        this.updateNavbar();
      }
    } catch (error) {
      api.setToken(null);
      api.setUser(null);
      this.updateNavbar();
    }
  },

  handleLogout() {
    api.post('/auth/logout', {}).catch(() => {});
    api.setToken(null);
    api.setUser(null);
    this.updateNavbar();
    api.showToast('You have been logged out.', 'info');
    window.location.hash = '#home';
    window.dispatchEvent(new CustomEvent('auth:logout'));
  },

  openModal(modalId) {
    this.closeAllModals();
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  },

  closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  }
};
