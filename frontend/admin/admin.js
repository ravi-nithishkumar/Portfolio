/**
 * Comprehensive Admin CMS Console Logic
 * Handles Authentication, Navigation, State Management, and Full CRUD Operations
 */
(function () {
  const API_BASE = '/api';
  let authToken = localStorage.getItem('portfolio_cms_token') || sessionStorage.getItem('portfolio_cms_token') || '';
  let currentUser = null;
  let activeView = 'dashboard';
  let cachedData = {};

  // DOM Elements
  const loginView = document.getElementById('login-view');
  const appView = document.getElementById('app-view');
  const loginForm = document.getElementById('login-form');
  const loginDemoBtn = document.getElementById('login-demo-btn');
  const viewsContainer = document.getElementById('views-container');
  const currentViewTitle = document.getElementById('current-view-title');
  const topbarAdminName = document.getElementById('topbar-admin-name');
  const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');
  const topbarLogoutBtn = document.getElementById('topbar-logout-btn');
  const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
  const adminSidebar = document.getElementById('admin-sidebar');
  const crudModal = document.getElementById('crud-modal');
  const crudModalTitle = document.getElementById('crud-modal-title');
  const crudModalBody = document.getElementById('crud-modal-body');
  const confirmModal = document.getElementById('confirm-modal');
  const confirmActionBtn = document.getElementById('confirm-modal-action-btn');

  /* ==========================================================================
     API HELPER WITH AUTOMATIC AUTH HEADER
     ========================================================================== */
  async function api(endpoint, options = {}) {
    const headers = {
      ...(options.headers || {}),
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      if (res.status === 401 && !endpoint.includes('/auth/login')) {
        handleLogout();
        showToast('Session expired. Please log in again.', 'error');
        throw new Error('Unauthorized');
      }

      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    } catch (err) {
      console.error(`API Error on ${endpoint}:`, err);
      throw err;
    }
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS
     ========================================================================== */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'bx-check-circle' : type === 'error' ? 'bx-error' : 'bx-info-circle';
    toast.innerHTML = `<i class='bx ${icon}' style="font-size: 1.25rem;"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(50px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  /* ==========================================================================
     AUTHENTICATION & INITIALIZATION
     ========================================================================== */
  async function checkAuth() {
    if (!authToken) {
      showLogin();
      return;
    }

    try {
      const res = await api('/auth/me');
      if (res.ok && res.data.success) {
        currentUser = res.data.user;
        topbarAdminName.textContent = currentUser.username || currentUser.email || 'Admin';
        showApp();
        loadView(activeView);
        refreshTelemetry();
      } else {
        handleLogout();
      }
    } catch (e) {
      handleLogout();
    }
  }

  function showLogin() {
    loginView.style.display = 'flex';
    appView.style.display = 'none';
  }

  function showApp() {
    loginView.style.display = 'none';
    appView.style.display = 'flex';
  }

  function handleLogout() {
    authToken = '';
    currentUser = null;
    localStorage.removeItem('portfolio_cms_token');
    sessionStorage.removeItem('portfolio_cms_token');
    showLogin();
  }

  // Handle Login Form Submission
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = document.getElementById('login-identifier').value.trim();
      const password = document.getElementById('login-password').value.trim();
      const remember = document.getElementById('login-remember').checked;
      const submitBtn = document.getElementById('login-submit-btn');

      submitBtn.disabled = true;
      submitBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Authenticating...";

      try {
        const res = await api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: identifier, password, rememberMe: remember }),
        });

        if (res.ok && res.data.success) {
          authToken = res.data.token;
          currentUser = res.data.user;

          if (remember) {
            localStorage.setItem('portfolio_cms_token', authToken);
          } else {
            sessionStorage.setItem('portfolio_cms_token', authToken);
          }

          showToast('Welcome back, Administrator!', 'success');
          checkAuth();
        } else {
          showToast(res.data.message || 'Invalid administrative credentials.', 'error');
        }
      } catch (err) {
        showToast('Connection error. Ensure backend is running.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = "<i class='bx bx-log-in'></i> Authenticate & Enter CMS";
      }
    });
  }

  // Demo auto-fill
  if (loginDemoBtn) {
    loginDemoBtn.addEventListener('click', () => {
      document.getElementById('login-identifier').value = 'admin';
      document.getElementById('login-password').value = 'admin123';
      showToast('Demo credentials pre-filled!', 'info');
    });
  }

  // Logout Buttons
  [sidebarLogoutBtn, topbarLogoutBtn].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', async () => {
        try {
          await api('/auth/logout', { method: 'POST' });
        } catch (e) {}
        handleLogout();
        showToast('Logged out of Admin CMS.', 'info');
      });
    }
  });

  // Mobile sidebar toggle
  if (mobileSidebarToggle && adminSidebar) {
    mobileSidebarToggle.addEventListener('click', () => {
      adminSidebar.classList.toggle('open');
    });
  }

  /* ==========================================================================
     VIEW NAVIGATION & ROUTING
     ========================================================================== */
  const VIEW_TITLES = {
    dashboard: 'Dashboard Overview & Telemetry',
    profile: 'Developer Profile Management',
    hero: 'Hero Section Configuration',
    about: 'About Section & Highlights',
    education: 'Education & Academic History',
    skills: 'Technical Skills Matrix',
    projects: 'Featured Projects Management',
    experience: 'Work & Career Experience',
    achievements: 'Achievements & Hackathons',
    certificates: 'Certifications & Licenses',
    resumes: 'Resume / Curriculum Vitae Files',
    social: 'Social Links & Contact Channels',
    messages: 'Contact Form Inquiries',
    seo: 'Search Engine Optimization & Meta',
    settings: 'Site Settings & Section Ordering',
    media: 'Media & File Asset Library',
    logs: 'Activity & Security Audit Logs',
    account: 'Admin Account & Security Settings',
  };

  function switchView(viewName, params = {}) {
    activeView = viewName;
    currentViewTitle.textContent = VIEW_TITLES[viewName] || 'Admin Console';

    document.querySelectorAll('.admin-sidebar .nav-item').forEach(item => {
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    document.querySelectorAll('.cms-view').forEach(view => {
      view.style.display = 'none';
    });

    const targetEl = document.getElementById(`view-${viewName}`);
    if (targetEl) {
      targetEl.style.display = 'block';
    }

    if (adminSidebar.classList.contains('open')) {
      adminSidebar.classList.remove('open');
    }

    loadView(viewName, params);
  }

  document.querySelectorAll('.admin-sidebar .nav-item[data-view]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      switchView(view);
    });
  });

  const topbarInquiriesBtn = document.getElementById('topbar-inquiries-btn');
  if (topbarInquiriesBtn) {
    topbarInquiriesBtn.addEventListener('click', () => switchView('messages'));
  }

  /* ==========================================================================
     VIEW DATA LOADERS
     ========================================================================== */
  async function loadView(viewName, params = {}) {
    switch (viewName) {
      case 'dashboard':
        loadDashboardData();
        break;
      case 'profile':
        loadProfileData();
        break;
      case 'hero':
        loadHeroData();
        break;
      case 'about':
        loadAboutData();
        break;
      case 'education':
        loadEducationData();
        break;
      case 'skills':
        loadSkillsData(params);
        break;
      case 'projects':
        loadProjectsData(params);
        break;
      case 'experience':
        loadExperienceData();
        break;
      case 'achievements':
        loadAchievementsData();
        break;
      case 'certificates':
        loadCertificatesData();
        break;
      case 'resumes':
        loadResumesData();
        break;
      case 'social':
        loadSocialData();
        break;
      case 'messages':
        loadMessagesData();
        break;
      case 'seo':
        loadSEOData();
        break;
      case 'settings':
        loadSettingsData();
        break;
      case 'media':
        loadMediaData();
        break;
      case 'logs':
        loadLogsData();
        break;
      case 'account':
        loadAccountData();
        break;
    }
  }

  /* 1. DASHBOARD */
  async function loadDashboardData() {
    try {
      const res = await api('/admin/dashboard/stats');
      if (res.ok && res.data.success) {
        const stats = res.data.data;
        document.getElementById('stat-total-projects').textContent = stats.totalProjects;
        document.getElementById('stat-total-skills').textContent = stats.totalSkills;
        document.getElementById('stat-unread-messages').textContent = stats.unreadMessages;
        document.getElementById('stat-certificates').textContent = stats.totalCertificates;
        document.getElementById('stat-profile-completion').textContent = stats.profileCompletion;

        updateNotificationBadges(stats.unreadMessages);
      }

      // Recent messages
      const msgsRes = await api('/admin/messages?limit=4');
      if (msgsRes.ok && msgsRes.data.success) {
        const tbody = document.getElementById('dashboard-recent-messages');
        const msgs = msgsRes.data.data || [];
        if (!msgs.length) {
          tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-dim);">No inquiries yet.</td></tr>';
        } else {
          tbody.innerHTML = msgs.map(m => `
            <tr>
              <td>
                <div style="font-weight: 600; color: #fff;">${escapeHtml(m.name)}</div>
                <div style="font-size: 0.75rem; color: var(--accent-cyan);">${escapeHtml(m.email)}</div>
              </td>
              <td style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #cbd5e1; font-size: 0.84rem;">
                ${escapeHtml(m.message)}
              </td>
              <td><span class="badge badge-${m.status || 'new'}">${m.status || 'new'}</span></td>
            </tr>
          `).join('');
        }
      }

      // Recent logs
      const logsRes = await api('/admin/logs');
      if (logsRes.ok && logsRes.data.success) {
        const logsContainer = document.getElementById('dashboard-recent-logs');
        const logs = (logsRes.data.data || []).slice(0, 5);
        if (!logs.length) {
          logsContainer.innerHTML = '<div style="color: var(--text-dim); text-align: center;">No activity recorded yet.</div>';
        } else {
          logsContainer.innerHTML = logs.map(l => `
            <div style="background: rgba(15,23,42,0.5); padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border-glass); display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem;">
              <div>
                <span style="font-weight: 700; color: var(--accent-cyan); font-family: var(--font-code);">${escapeHtml(l.action)}</span>
                <span style="color: #cbd5e1; margin-left: 8px;">${escapeHtml(l.details)}</span>
              </div>
              <div style="color: var(--text-dim); font-size: 0.72rem; font-family: var(--font-code);">${new Date(l.timestamp).toLocaleTimeString()}</div>
            </div>
          `).join('');
        }
      }
    } catch (e) {}
  }

  function updateNotificationBadges(unread) {
    const sidebarBadge = document.getElementById('sidebar-unread-count');
    const topbarBadge = document.getElementById('topbar-unread-badge');
    if (sidebarBadge) {
      sidebarBadge.textContent = unread;
      sidebarBadge.style.display = unread > 0 ? 'inline-block' : 'none';
    }
    if (topbarBadge) {
      topbarBadge.textContent = unread;
    }
  }

  async function refreshTelemetry() {
    try {
      const res = await api('/admin/dashboard/stats');
      if (res.ok && res.data.success) {
        updateNotificationBadges(res.data.data.unreadMessages);
      }
    } catch (e) {}
  }

  /* 2. PROFILE */
  async function loadProfileData() {
    try {
      const res = await api('/admin/profile');
      if (res.ok && res.data.success) {
        const p = res.data.data || {};
        document.getElementById('profile-name').value = p.name || '';
        document.getElementById('profile-title').value = p.title || '';
        document.getElementById('profile-tagline').value = p.tagline || '';
        document.getElementById('profile-bio').value = p.bio || '';
        document.getElementById('profile-location').value = p.location || '';
        document.getElementById('profile-email').value = p.email || '';
        document.getElementById('profile-phone').value = p.phone || '';
        document.getElementById('profile-avatar-url').value = p.avatarUrl || '';
        document.getElementById('profile-avatar-preview').src = p.avatarUrl || '/assets/avatar.jpg';
      }
    } catch (e) {}
  }

  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('profile-name').value.trim(),
        title: document.getElementById('profile-title').value.trim(),
        tagline: document.getElementById('profile-tagline').value.trim(),
        bio: document.getElementById('profile-bio').value.trim(),
        location: document.getElementById('profile-location').value.trim(),
        email: document.getElementById('profile-email').value.trim(),
        phone: document.getElementById('profile-phone').value.trim(),
        avatarUrl: document.getElementById('profile-avatar-url').value.trim(),
      };

      const res = await api('/admin/profile', { method: 'PUT', body: JSON.stringify(payload) });
      if (res.ok && res.data.success) {
        showToast('Profile information successfully updated!', 'success');
      } else {
        showToast('Failed to save profile.', 'error');
      }
    });
  }

  // Profile Photo Upload & Dropzone Handling
  const profileAvatarFile = document.getElementById('profile-avatar-file');
  const profileAvatarDropzone = document.getElementById('profile-avatar-dropzone');
  const profileAvatarResetBtn = document.getElementById('profile-avatar-reset-btn');
  const profileUploadText = document.getElementById('profile-upload-text');
  const profileUploadIcon = document.getElementById('profile-upload-icon');

  async function handleAvatarUpload(file) {
    if (!file) return;

    // Validate size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast(`Image is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max allowed size is 10MB.`, 'error');
      return;
    }

    const prevUrl = document.getElementById('profile-avatar-url').value;
    const previewEl = document.getElementById('profile-avatar-preview');

    // Immediate local preview
    try {
      const localUrl = URL.createObjectURL(file);
      if (previewEl) previewEl.src = localUrl;
    } catch (e) {}

    // Loading indicator
    if (profileUploadText) profileUploadText.textContent = 'Uploading...';
    if (profileUploadIcon) profileUploadIcon.className = 'bx bx-loader-alt bx-spin';

    const fd = new FormData();
    fd.append('files', file);

    try {
      const res = await api('/admin/media/upload', { method: 'POST', body: fd });

      if (res.ok && res.data && res.data.success && res.data.data?.[0]) {
        const uploadedUrl = res.data.data[0].url;
        document.getElementById('profile-avatar-url').value = uploadedUrl;
        if (previewEl) previewEl.src = uploadedUrl;

        // Auto-save to profile backend immediately
        await api('/admin/profile', {
          method: 'PUT',
          body: JSON.stringify({ avatarUrl: uploadedUrl }),
        });

        showToast('Profile photo uploaded and saved successfully!', 'success');
      } else {
        const errMessage = res.data?.message || 'Failed to upload photo. Please check format.';
        showToast(errMessage, 'error');
        if (previewEl) previewEl.src = prevUrl || '/assets/avatar.jpg';
      }
    } catch (err) {
      console.error('Avatar upload error:', err);
      showToast('Network error while uploading photo. Please try again.', 'error');
      if (previewEl) previewEl.src = prevUrl || '/assets/avatar.jpg';
    } finally {
      if (profileUploadText) profileUploadText.textContent = 'Upload New Image';
      if (profileUploadIcon) profileUploadIcon.className = 'bx bx-upload';
      if (profileAvatarFile) profileAvatarFile.value = '';
    }
  }

  if (profileAvatarFile) {
    profileAvatarFile.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleAvatarUpload(file);
    });
  }

  // Click dropzone to open picker
  if (profileAvatarDropzone) {
    profileAvatarDropzone.addEventListener('click', () => {
      if (profileAvatarFile) profileAvatarFile.click();
    });

    // Drag and drop onto avatar
    profileAvatarDropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      profileAvatarDropzone.style.borderColor = 'var(--accent-cyan)';
      profileAvatarDropzone.style.transform = 'scale(1.05)';
    });

    profileAvatarDropzone.addEventListener('dragleave', () => {
      profileAvatarDropzone.style.borderColor = 'var(--accent-primary)';
      profileAvatarDropzone.style.transform = 'scale(1)';
    });

    profileAvatarDropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      profileAvatarDropzone.style.borderColor = 'var(--accent-primary)';
      profileAvatarDropzone.style.transform = 'scale(1)';
      const file = e.dataTransfer?.files?.[0];
      if (file) handleAvatarUpload(file);
    });
  }

  // Reset to default photo
  if (profileAvatarResetBtn) {
    profileAvatarResetBtn.addEventListener('click', async () => {
      const defaultUrl = '/assets/avatar.jpg';
      document.getElementById('profile-avatar-url').value = defaultUrl;
      const previewEl = document.getElementById('profile-avatar-preview');
      if (previewEl) previewEl.src = defaultUrl;

      await api('/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatarUrl: defaultUrl }),
      });
      showToast('Profile photo reset to default.', 'info');
    });
  }

  // Hero Image Upload
  const heroImageFile = document.getElementById('hero-image-file');
  if (heroImageFile) {
    heroImageFile.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const fd = new FormData();
      fd.append('files', file);

      try {
        const res = await api('/admin/media/upload', { method: 'POST', body: fd });
        if (res.ok && res.data && res.data.success && res.data.data?.[0]) {
          const url = res.data.data[0].url;
          document.getElementById('hero-image').value = url;
          showToast('Hero image uploaded successfully!', 'success');
        } else {
          showToast(res.data?.message || 'Failed to upload hero image.', 'error');
        }
      } catch (err) {
        showToast('Network error uploading hero image.', 'error');
      } finally {
        heroImageFile.value = '';
      }
    });
  }

  /* 3. HERO */
  async function loadHeroData() {
    try {
      const res = await api('/admin/hero');
      if (res.ok && res.data.success) {
        const h = res.data.data || {};
        document.getElementById('hero-heading').value = h.heading || '';
        document.getElementById('hero-subtitle').value = h.subtitle || '';
        document.getElementById('hero-description').value = h.description || '';
        document.getElementById('hero-cta-text').value = h.ctaText || '';
        document.getElementById('hero-cta-url').value = h.ctaUrl || '';
        document.getElementById('hero-sec-text').value = h.secondaryText || '';
        document.getElementById('hero-sec-url').value = h.secondaryUrl || '';
        document.getElementById('hero-image').value = h.heroImage || '';
        document.getElementById('hero-visible').checked = h.isVisible !== false;
      }
    } catch (e) {}
  }

  const heroForm = document.getElementById('hero-form');
  if (heroForm) {
    heroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        heading: document.getElementById('hero-heading').value.trim(),
        subtitle: document.getElementById('hero-subtitle').value.trim(),
        description: document.getElementById('hero-description').value.trim(),
        ctaText: document.getElementById('hero-cta-text').value.trim(),
        ctaUrl: document.getElementById('hero-cta-url').value.trim(),
        secondaryText: document.getElementById('hero-sec-text').value.trim(),
        secondaryUrl: document.getElementById('hero-sec-url').value.trim(),
        heroImage: document.getElementById('hero-image').value.trim(),
        isVisible: document.getElementById('hero-visible').checked,
      };

      const res = await api('/admin/hero', { method: 'PUT', body: JSON.stringify(payload) });
      if (res.ok && res.data.success) {
        showToast('Hero section saved!', 'success');
      } else {
        showToast('Failed to save hero section.', 'error');
      }
    });
  }

  /* 4. ABOUT */
  async function loadAboutData() {
    try {
      const res = await api('/admin/about');
      if (res.ok && res.data.success) {
        const a = res.data.data || {};
        document.getElementById('about-heading').value = a.heading || '';
        document.getElementById('about-description').value = a.description || '';
        document.getElementById('about-exploring').value = a.currentlyExploring || '';
        document.getElementById('about-highlights').value = (a.highlights || []).join('\n');
        document.getElementById('about-visible').checked = a.isVisible !== false;
      }
    } catch (e) {}
  }

  const aboutForm = document.getElementById('about-form');
  if (aboutForm) {
    aboutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const highlights = document.getElementById('about-highlights').value
        .split('\n')
        .map(h => h.trim())
        .filter(Boolean);

      const payload = {
        heading: document.getElementById('about-heading').value.trim(),
        description: document.getElementById('about-description').value.trim(),
        currentlyExploring: document.getElementById('about-exploring').value.trim(),
        highlights,
        isVisible: document.getElementById('about-visible').checked,
      };

      const res = await api('/admin/about', { method: 'PUT', body: JSON.stringify(payload) });
      if (res.ok && res.data.success) {
        showToast('About section saved!', 'success');
      } else {
        showToast('Failed to save about section.', 'error');
      }
    });
  }

  /* 5. PROJECTS */
  async function loadProjectsData(params = {}) {
    const tbody = document.getElementById('projects-table-body');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Loading projects...</td></tr>';

    try {
      const res = await api('/admin/projects');
      if (res.ok && res.data.success) {
        cachedData.projects = res.data.data || [];
        renderProjectsTable(cachedData.projects);

        if (params.action === 'new') {
          openProjectModal();
        }
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--accent-rose);">Failed to load projects.</td></tr>';
    }
  }

  function renderProjectsTable(projects) {
    const tbody = document.getElementById('projects-table-body');
    if (!projects.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-dim);">No projects created yet.</td></tr>';
      return;
    }

    tbody.innerHTML = projects.map(p => `
      <tr>
        <td>
          <img src="${p.image || '/assets/avatar.jpg'}" alt="${escapeHtml(p.title)}" style="width: 50px; height: 35px; border-radius: 6px; object-fit: cover; border: 1px solid var(--border-glass);">
        </td>
        <td>
          <div style="font-weight: 700; color: #fff;">${escapeHtml(p.title)}</div>
          <div style="font-size: 0.74rem; font-family: var(--font-code); color: var(--accent-cyan);">${escapeHtml(p.slug || p.id)}</div>
        </td>
        <td><span class="badge badge-read">${escapeHtml(p.category || 'General')}</span></td>
        <td>
          ${p.featured ? "<span class='badge' style='background:rgba(245,158,11,0.2);color:var(--accent-amber);'><i class='bx bxs-star'></i> Yes</span>" : "<span style='color:var(--text-dim);'>No</span>"}
        </td>
        <td>
          <span class="badge ${p.published ? 'badge-published' : 'badge-draft'}">${p.published ? 'Published' : 'Draft'}</span>
        </td>
        <td style="font-family: var(--font-code); font-size: 0.85rem;">${p.displayOrder || p.order || 0}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" title="Edit" onclick="window.cms.openProjectModal('${p.id || p._id}')">
              <i class='bx bx-edit'></i>
            </button>
            <button class="btn btn-secondary btn-sm" title="Duplicate" onclick="window.cms.duplicateProject('${p.id || p._id}')">
              <i class='bx bx-copy'></i>
            </button>
            <button class="btn btn-danger btn-sm" title="Delete" onclick="window.cms.confirmDelete('projects', '${p.id || p._id}', '${escapeHtml(p.title)}')">
              <i class='bx bx-trash'></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openProjectModal(id = null) {
    const isEdit = !!id;
    const project = isEdit ? (cachedData.projects || []).find(p => p.id === id || p._id === id) : {};

    crudModalTitle.textContent = isEdit ? `Edit Project: ${project.title}` : 'Create New Project';
    crudModalBody.innerHTML = `
      <form id="modal-project-form">
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Project Title *</label>
            <input type="text" id="p-title" class="form-control" value="${escapeHtml(project.title || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Slug / ID *</label>
            <input type="text" id="p-slug" class="form-control" value="${escapeHtml(project.slug || project.id || '')}" placeholder="auto-generated-if-empty">
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Category</label>
            <input type="text" id="p-category" class="form-control" value="${escapeHtml(project.category || 'Full Stack')}">
          </div>
          <div class="form-group">
            <label class="form-label">Display Order</label>
            <input type="number" id="p-order" class="form-control" value="${project.displayOrder || project.order || 0}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Short Description *</label>
          <input type="text" id="p-short-desc" class="form-control" value="${escapeHtml(project.shortDescription || project.subtitle || '')}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Detailed Architecture & Summary</label>
          <textarea id="p-detailed-desc" class="form-control" rows="3">${escapeHtml(project.detailedDescription || project.summary || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Technologies (comma-separated)</label>
          <input type="text" id="p-tech" class="form-control" value="${escapeHtml((project.technologies || project.techStack || []).join(', '))}" placeholder="React, Node.js, AI, MongoDB">
        </div>

        <div class="form-group">
          <label class="form-label">Performance Metric Pills (comma-separated)</label>
          <input type="text" id="p-metrics" class="form-control" value="${escapeHtml((project.metrics || []).join(', '))}" placeholder="<45ms latency, 100k events/sec">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">GitHub Repository URL</label>
            <input type="url" id="p-github" class="form-control" value="${escapeHtml(project.githubUrl || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Live Demo URL</label>
            <input type="url" id="p-live" class="form-control" value="${escapeHtml(project.liveUrl || project.demoUrl || '')}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Thumbnail Image URL</label>
          <div style="display: flex; gap: 10px;">
            <input type="text" id="p-image" class="form-control" value="${escapeHtml(project.image || '')}">
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.cms.openMediaPicker('p-image')">Pick Media</button>
          </div>
        </div>

        <div style="display: flex; gap: 24px; margin-top: 16px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="p-featured" ${project.featured ? 'checked' : ''} style="accent-color: var(--accent-amber);"> Featured Project
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="p-published" ${project.published !== false ? 'checked' : ''} style="accent-color: var(--accent-emerald);"> Published (Visible on Public Website)
          </label>
        </div>

        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> ${isEdit ? 'Update Project' : 'Create Project'}</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-project-form').onsubmit = async (e) => {
      e.preventDefault();
      const tech = document.getElementById('p-tech').value.split(',').map(t => t.trim()).filter(Boolean);
      const metrics = document.getElementById('p-metrics').value.split(',').map(m => m.trim()).filter(Boolean);

      const payload = {
        title: document.getElementById('p-title').value.trim(),
        slug: document.getElementById('p-slug').value.trim(),
        category: document.getElementById('p-category').value.trim(),
        displayOrder: parseInt(document.getElementById('p-order').value) || 0,
        shortDescription: document.getElementById('p-short-desc').value.trim(),
        detailedDescription: document.getElementById('p-detailed-desc').value.trim(),
        summary: document.getElementById('p-detailed-desc').value.trim(),
        technologies: tech,
        techStack: tech,
        metrics,
        githubUrl: document.getElementById('p-github').value.trim(),
        liveUrl: document.getElementById('p-live').value.trim(),
        demoUrl: document.getElementById('p-live').value.trim(),
        image: document.getElementById('p-image').value.trim(),
        featured: document.getElementById('p-featured').checked,
        published: document.getElementById('p-published').checked,
      };

      try {
        const endpoint = isEdit ? `/admin/projects/${id}` : '/admin/projects';
        const method = isEdit ? 'PUT' : 'POST';
        const res = await api(endpoint, { method, body: JSON.stringify(payload) });

        if (res.ok && res.data.success) {
          showToast(`Project ${isEdit ? 'updated' : 'created'} successfully!`, 'success');
          closeModal();
          loadProjectsData();
        } else {
          showToast(res.data.message || 'Operation failed.', 'error');
        }
      } catch (err) {
        showToast('Error saving project.', 'error');
      }
    };
  }

  async function duplicateProject(id) {
    try {
      const res = await api(`/admin/projects/${id}/duplicate`, { method: 'POST' });
      if (res.ok && res.data.success) {
        showToast('Project duplicated as draft.', 'success');
        loadProjectsData();
      }
    } catch (e) {
      showToast('Error duplicating project.', 'error');
    }
  }

  /* 6. SKILLS */
  async function loadSkillsData(params = {}) {
    const tbody = document.getElementById('skills-table-body');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Loading skills...</td></tr>';

    try {
      const res = await api('/admin/skills');
      if (res.ok && res.data.success) {
        cachedData.skills = res.data.data || [];
        renderSkillsTable(cachedData.skills);
        if (params.action === 'new') openSkillModal();
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--accent-rose);">Failed to load skills.</td></tr>';
    }
  }

  function renderSkillsTable(skills) {
    const tbody = document.getElementById('skills-table-body');
    if (!skills.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-dim);">No skills added yet.</td></tr>';
      return;
    }

    tbody.innerHTML = skills.map(s => `
      <tr>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class='${(s.icon || '').startsWith('devicon-') ? escapeHtml(s.icon) : `bx ${escapeHtml(s.icon || 'bx-code')}`}' style="font-size: 1.25rem; ${(s.icon || '').includes('colored') ? '' : 'color: var(--accent-cyan);'}"></i>
            <span style="font-weight: 700; color: #fff;">${escapeHtml(s.name)}</span>
          </div>
        </td>
        <td><span class="badge badge-read">${escapeHtml(s.category)}</span></td>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="flex: 1; width: 60px; height: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
              <div style="width: ${s.level || 80}%; height: 100%; background: var(--accent-primary);"></div>
            </div>
            <span style="font-family: var(--font-code); font-size: 0.8rem;">${s.level || 80}%</span>
          </div>
        </td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${s.yearsExperience || 0} yrs</td>
        <td>${s.featured ? "<span class='badge' style='background:rgba(245,158,11,0.2);color:var(--accent-amber);'><i class='bx bxs-star'></i> Yes</span>" : "<span style='color:var(--text-dim);'>No</span>"}</td>
        <td><span class="badge ${s.isEnabled !== false ? 'badge-published' : 'badge-draft'}">${s.isEnabled !== false ? 'Enabled' : 'Disabled'}</span></td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openSkillModal('${s.id || s._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('skills', '${s.id || s._id}', '${escapeHtml(s.name)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openSkillModal(id = null) {
    const isEdit = !!id;
    const skill = isEdit ? (cachedData.skills || []).find(s => s.id === id || s._id === id) : {};

    crudModalTitle.textContent = isEdit ? `Edit Skill: ${skill.name}` : 'Add New Skill';
    crudModalBody.innerHTML = `
      <form id="modal-skill-form">
        <div class="form-group">
          <label class="form-label">Skill Name *</label>
          <input type="text" id="sk-name" class="form-control" value="${escapeHtml(skill.name || '')}" required placeholder="e.g. Node.js">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="sk-category" class="form-control">
              ${['Programming', 'Frontend', 'Backend', 'AI/ML', 'Tools', 'Other'].map(c => `
                <option value="${c}" ${skill.category === c ? 'selected' : ''}>${c}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Boxicons Class</label>
            <input type="text" id="sk-icon" class="form-control" value="${escapeHtml(skill.icon || 'bx-code-alt')}" placeholder="bxl-nodejs">
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Proficiency Level (0-100%)</label>
            <input type="number" id="sk-level" class="form-control" min="0" max="100" value="${skill.level || 85}">
          </div>
          <div class="form-group">
            <label class="form-label">Years of Experience</label>
            <input type="number" id="sk-years" class="form-control" min="0" step="0.5" value="${skill.yearsExperience || 2}">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Short Description</label>
          <input type="text" id="sk-desc" class="form-control" value="${escapeHtml(skill.description || '')}" placeholder="REST APIs, microservices, clustering">
        </div>

        <div style="display: flex; gap: 24px; margin-top: 16px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="sk-featured" ${skill.featured ? 'checked' : ''} style="accent-color: var(--accent-amber);"> Featured Skill
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="sk-enabled" ${skill.isEnabled !== false ? 'checked' : ''} style="accent-color: var(--accent-emerald);"> Enabled (Visible on Website)
          </label>
        </div>

        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Skill</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-skill-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('sk-name').value.trim(),
        category: document.getElementById('sk-category').value,
        icon: document.getElementById('sk-icon').value.trim(),
        level: parseInt(document.getElementById('sk-level').value) || 85,
        yearsExperience: parseFloat(document.getElementById('sk-years').value) || 2,
        description: document.getElementById('sk-desc').value.trim(),
        featured: document.getElementById('sk-featured').checked,
        isEnabled: document.getElementById('sk-enabled').checked,
      };

      const endpoint = isEdit ? `/admin/skills/${id}` : '/admin/skills';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Skill saved successfully!', 'success');
        closeModal();
        loadSkillsData();
      } else {
        showToast('Failed to save skill.', 'error');
      }
    };
  }

  /* 7. EDUCATION */
  async function loadEducationData() {
    const tbody = document.getElementById('education-table-body');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Loading education...</td></tr>';

    try {
      const res = await api('/admin/education');
      if (res.ok && res.data.success) {
        cachedData.education = res.data.data || [];
        renderEducationTable(cachedData.education);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--accent-rose);">Failed to load education.</td></tr>';
    }
  }

  function renderEducationTable(records) {
    const tbody = document.getElementById('education-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-dim);">No education records added.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(edu => `
      <tr>
        <td style="font-weight: 700; color: #fff;">${escapeHtml(edu.degree)}</td>
        <td>${escapeHtml(edu.institution)}</td>
        <td style="font-family: var(--font-code); font-size: 0.82rem;">${escapeHtml(edu.startDate)} - ${escapeHtml(edu.endDate)}</td>
        <td><span class="badge badge-replied">${escapeHtml(edu.status || 'Completed')}</span></td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${escapeHtml(edu.location || '')}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openEducationModal('${edu.id || edu._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('education', '${edu.id || edu._id}', '${escapeHtml(edu.degree)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openEducationModal(id = null) {
    const isEdit = !!id;
    const edu = isEdit ? (cachedData.education || []).find(e => e.id === id || e._id === id) : {};

    crudModalTitle.textContent = isEdit ? 'Edit Education Record' : 'Add Education Record';
    crudModalBody.innerHTML = `
      <form id="modal-edu-form">
        <div class="form-group">
          <label class="form-label">Degree / Certificate *</label>
          <input type="text" id="edu-degree" class="form-control" value="${escapeHtml(edu.degree || '')}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Institution / College *</label>
          <input type="text" id="edu-inst" class="form-control" value="${escapeHtml(edu.institution || '')}" required>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="text" id="edu-start" class="form-control" value="${escapeHtml(edu.startDate || '')}" placeholder="2021">
          </div>
          <div class="form-group">
            <label class="form-label">End Date</label>
            <input type="text" id="edu-end" class="form-control" value="${escapeHtml(edu.endDate || '')}" placeholder="2025">
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="edu-status" class="form-control">
              <option value="Pursuing" ${edu.status === 'Pursuing' ? 'selected' : ''}>Pursuing</option>
              <option value="Completed" ${edu.status === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="Graduated" ${edu.status === 'Graduated' ? 'selected' : ''}>Graduated</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Location</label>
          <input type="text" id="edu-loc" class="form-control" value="${escapeHtml(edu.location || '')}">
        </div>
        <div class="form-group">
          <label class="form-label">Academic Description & Highlights</label>
          <textarea id="edu-desc" class="form-control" rows="3">${escapeHtml(edu.description || '')}</textarea>
        </div>
        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Record</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-edu-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        degree: document.getElementById('edu-degree').value.trim(),
        institution: document.getElementById('edu-inst').value.trim(),
        startDate: document.getElementById('edu-start').value.trim(),
        endDate: document.getElementById('edu-end').value.trim(),
        status: document.getElementById('edu-status').value,
        location: document.getElementById('edu-loc').value.trim(),
        description: document.getElementById('edu-desc').value.trim(),
      };

      const endpoint = isEdit ? `/admin/education/${id}` : '/admin/education';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Education saved!', 'success');
        closeModal();
        loadEducationData();
      } else {
        showToast('Failed to save education.', 'error');
      }
    };
  }

  /* 8. EXPERIENCE */
  async function loadExperienceData() {
    const tbody = document.getElementById('experience-table-body');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Loading experience...</td></tr>';

    try {
      const res = await api('/admin/experience');
      if (res.ok && res.data.success) {
        cachedData.experience = res.data.data || [];
        renderExperienceTable(cachedData.experience);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--accent-rose);">Failed to load experience.</td></tr>';
    }
  }

  function renderExperienceTable(records) {
    const tbody = document.getElementById('experience-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-dim);">No experience records added yet.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(exp => `
      <tr>
        <td style="font-weight: 700; color: #fff;">${escapeHtml(exp.jobTitle)}</td>
        <td>${escapeHtml(exp.company)}</td>
        <td style="font-family: var(--font-code); font-size: 0.82rem;">${escapeHtml(exp.startDate)} - ${exp.currentlyWorking ? 'Present' : escapeHtml(exp.endDate)}</td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${escapeHtml(exp.location || '')}</td>
        <td><span class="badge ${exp.isPublished !== false ? 'badge-published' : 'badge-draft'}">${exp.isPublished !== false ? 'Published' : 'Hidden'}</span></td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openExperienceModal('${exp.id || exp._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('experience', '${exp.id || exp._id}', '${escapeHtml(exp.jobTitle)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openExperienceModal(id = null) {
    const isEdit = !!id;
    const exp = isEdit ? (cachedData.experience || []).find(e => e.id === id || e._id === id) : {};

    crudModalTitle.textContent = isEdit ? 'Edit Experience Record' : 'Add Experience Record';
    crudModalBody.innerHTML = `
      <form id="modal-exp-form">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Job Title *</label>
            <input type="text" id="exp-title" class="form-control" value="${escapeHtml(exp.jobTitle || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Company *</label>
            <input type="text" id="exp-company" class="form-control" value="${escapeHtml(exp.company || '')}" required>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="text" id="exp-start" class="form-control" value="${escapeHtml(exp.startDate || '')}" placeholder="Jan 2024">
          </div>
          <div class="form-group">
            <label class="form-label">End Date</label>
            <input type="text" id="exp-end" class="form-control" value="${escapeHtml(exp.endDate || '')}" placeholder="Present">
          </div>
          <div class="form-group">
            <label class="form-label">Location</label>
            <input type="text" id="exp-loc" class="form-control" value="${escapeHtml(exp.location || '')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description & Key Contributions</label>
          <textarea id="exp-desc" class="form-control" rows="3">${escapeHtml(exp.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Technologies (comma-separated)</label>
          <input type="text" id="exp-tech" class="form-control" value="${escapeHtml((exp.technologies || []).join(', '))}">
        </div>
        <div style="display: flex; gap: 24px; margin-top: 14px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="exp-current" ${exp.currentlyWorking ? 'checked' : ''} style="accent-color: var(--accent-primary);"> Currently Working Here
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="exp-pub" ${exp.isPublished !== false ? 'checked' : ''} style="accent-color: var(--accent-emerald);"> Published (Visible on Website)
          </label>
        </div>
        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Experience</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-exp-form').onsubmit = async (e) => {
      e.preventDefault();
      const tech = document.getElementById('exp-tech').value.split(',').map(t => t.trim()).filter(Boolean);
      const payload = {
        jobTitle: document.getElementById('exp-title').value.trim(),
        company: document.getElementById('exp-company').value.trim(),
        startDate: document.getElementById('exp-start').value.trim(),
        endDate: document.getElementById('exp-end').value.trim(),
        location: document.getElementById('exp-loc').value.trim(),
        description: document.getElementById('exp-desc').value.trim(),
        technologies: tech,
        currentlyWorking: document.getElementById('exp-current').checked,
        isPublished: document.getElementById('exp-pub').checked,
      };

      const endpoint = isEdit ? `/admin/experience/${id}` : '/admin/experience';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Experience saved!', 'success');
        closeModal();
        loadExperienceData();
      } else {
        showToast('Failed to save experience.', 'error');
      }
    };
  }

  /* 9. ACHIEVEMENTS */
  async function loadAchievementsData() {
    const tbody = document.getElementById('achievements-table-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading achievements...</td></tr>';

    try {
      const res = await api('/admin/achievements');
      if (res.ok && res.data.success) {
        cachedData.achievements = res.data.data || [];
        renderAchievementsTable(cachedData.achievements);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-rose);">Failed to load achievements.</td></tr>';
    }
  }

  function renderAchievementsTable(records) {
    const tbody = document.getElementById('achievements-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-dim);">No achievements added.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(ach => `
      <tr>
        <td style="font-weight: 700; color: #fff;">${escapeHtml(ach.title)}</td>
        <td>${escapeHtml(ach.organization || '')}</td>
        <td style="font-family: var(--font-code); font-size: 0.82rem;">${escapeHtml(ach.date || '')}</td>
        <td>${ach.featured ? "<span class='badge' style='background:rgba(245,158,11,0.2);color:var(--accent-amber);'><i class='bx bxs-star'></i> Yes</span>" : "<span style='color:var(--text-dim);'>No</span>"}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openAchievementModal('${ach.id || ach._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('achievements', '${ach.id || ach._id}', '${escapeHtml(ach.title)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openAchievementModal(id = null) {
    const isEdit = !!id;
    const ach = isEdit ? (cachedData.achievements || []).find(a => a.id === id || a._id === id) : {};

    crudModalTitle.textContent = isEdit ? 'Edit Achievement' : 'Add Achievement';
    crudModalBody.innerHTML = `
      <form id="modal-ach-form">
        <div class="form-group">
          <label class="form-label">Title / Honor *</label>
          <input type="text" id="ach-title" class="form-control" value="${escapeHtml(ach.title || '')}" required>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Organization / Issuer</label>
            <input type="text" id="ach-org" class="form-control" value="${escapeHtml(ach.organization || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Date</label>
            <input type="text" id="ach-date" class="form-control" value="${escapeHtml(ach.date || '')}" placeholder="2023">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea id="ach-desc" class="form-control" rows="3">${escapeHtml(ach.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">External Project / Event URL</label>
          <input type="url" id="ach-url" class="form-control" value="${escapeHtml(ach.url || '')}">
        </div>
        <div class="form-group">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
            <input type="checkbox" id="ach-featured" ${ach.featured ? 'checked' : ''} style="accent-color: var(--accent-amber);"> Featured Achievement
          </label>
        </div>
        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Achievement</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-ach-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById('ach-title').value.trim(),
        organization: document.getElementById('ach-org').value.trim(),
        date: document.getElementById('ach-date').value.trim(),
        description: document.getElementById('ach-desc').value.trim(),
        url: document.getElementById('ach-url').value.trim(),
        featured: document.getElementById('ach-featured').checked,
      };

      const endpoint = isEdit ? `/admin/achievements/${id}` : '/admin/achievements';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Achievement saved!', 'success');
        closeModal();
        loadAchievementsData();
      } else {
        showToast('Failed to save achievement.', 'error');
      }
    };
  }

  /* 10. CERTIFICATES */
  async function loadCertificatesData() {
    const tbody = document.getElementById('certificates-table-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading certificates...</td></tr>';

    try {
      const res = await api('/admin/certificates');
      if (res.ok && res.data.success) {
        cachedData.certificates = res.data.data || [];
        renderCertificatesTable(cachedData.certificates);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-rose);">Failed to load certificates.</td></tr>';
    }
  }

  function renderCertificatesTable(records) {
    const tbody = document.getElementById('certificates-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-dim);">No certificates added.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(cert => `
      <tr>
        <td style="font-weight: 700; color: #fff;">${escapeHtml(cert.title)}</td>
        <td>${escapeHtml(cert.issuer)}</td>
        <td style="font-family: var(--font-code); font-size: 0.82rem;">${escapeHtml(cert.issueDate || '')}</td>
        <td style="font-family: var(--font-code); font-size: 0.78rem; color: var(--accent-cyan);">${escapeHtml(cert.credentialId || 'N/A')}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openCertificateModal('${cert.id || cert._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('certificates', '${cert.id || cert._id}', '${escapeHtml(cert.title)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openCertificateModal(id = null) {
    const isEdit = !!id;
    const cert = isEdit ? (cachedData.certificates || []).find(c => c.id === id || c._id === id) : {};

    crudModalTitle.textContent = isEdit ? 'Edit Certificate' : 'Add Certificate';
    crudModalBody.innerHTML = `
      <form id="modal-cert-form">
        <div class="form-group">
          <label class="form-label">Certificate Title *</label>
          <input type="text" id="cert-title" class="form-control" value="${escapeHtml(cert.title || '')}" required>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Issuer *</label>
            <input type="text" id="cert-issuer" class="form-control" value="${escapeHtml(cert.issuer || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Issue Date</label>
            <input type="text" id="cert-date" class="form-control" value="${escapeHtml(cert.issueDate || '')}" placeholder="2023">
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Credential ID</label>
            <input type="text" id="cert-cid" class="form-control" value="${escapeHtml(cert.credentialId || '')}">
          </div>
          <div class="form-group">
            <label class="form-label">Credential / Verification URL</label>
            <input type="url" id="cert-curl" class="form-control" value="${escapeHtml(cert.credentialUrl || '')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea id="cert-desc" class="form-control" rows="3">${escapeHtml(cert.description || '')}</textarea>
        </div>
        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Certificate</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-cert-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById('cert-title').value.trim(),
        issuer: document.getElementById('cert-issuer').value.trim(),
        issueDate: document.getElementById('cert-date').value.trim(),
        credentialId: document.getElementById('cert-cid').value.trim(),
        credentialUrl: document.getElementById('cert-curl').value.trim(),
        description: document.getElementById('cert-desc').value.trim(),
      };

      const endpoint = isEdit ? `/admin/certificates/${id}` : '/admin/certificates';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Certificate saved!', 'success');
        closeModal();
        loadCertificatesData();
      } else {
        showToast('Failed to save certificate.', 'error');
      }
    };
  }

  /* 11. RESUMES */
  async function loadResumesData() {
    const tbody = document.getElementById('resumes-table-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading resumes...</td></tr>';

    try {
      const res = await api('/admin/resumes');
      if (res.ok && res.data.success) {
        cachedData.resumes = res.data.data || [];
        renderResumesTable(cachedData.resumes);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-rose);">Failed to load resumes.</td></tr>';
    }
  }

  function renderResumesTable(records) {
    const tbody = document.getElementById('resumes-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-dim);">No PDF resumes uploaded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(r => `
      <tr>
        <td>
          <div style="font-weight: 700; color: #fff;">${escapeHtml(r.title)}</div>
          <div style="font-size: 0.74rem; font-family: var(--font-code); color: var(--text-dim);">${escapeHtml(r.filename)}</div>
        </td>
        <td style="font-family: var(--font-code); font-size: 0.8rem;">${(r.fileSizeBytes / 1024).toFixed(1)} KB</td>
        <td>
          ${r.isCurrent
            ? "<span class='badge badge-published'><i class='bx bx-check-circle'></i> Active Resume</span>"
            : "<button class='btn btn-secondary btn-sm' onclick=\"window.cms.setActiveResume('" + (r.id || r._id) + "')\">Set as Active</button>"}
        </td>
        <td style="font-family: var(--font-code); font-size: 0.8rem; color: var(--text-muted);">${new Date(r.createdAt || Date.now()).toLocaleDateString()}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <a href="${r.fileUrl}" target="_blank" class="btn btn-secondary btn-sm" title="Preview PDF"><i class='bx bx-show'></i></a>
            <button class="btn btn-danger btn-sm" title="Delete" onclick="window.cms.confirmDelete('resumes', '${r.id || r._id}', '${escapeHtml(r.title)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  const resumeFileInput = document.getElementById('resume-file-input');
  if (resumeFileInput) {
    resumeFileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        showToast('Only PDF format is permitted for resumes.', 'error');
        return;
      }

      const fd = new FormData();
      fd.append('resume', file);
      fd.append('title', file.name);
      fd.append('setAsCurrent', 'true');

      try {
        const res = await api('/admin/resumes', { method: 'POST', body: fd });
        if (res.ok && res.data.success) {
          showToast('Resume PDF uploaded and set as active!', 'success');
          loadResumesData();
        } else {
          showToast(res.data.message || 'Upload failed.', 'error');
        }
      } catch (err) {
        showToast('Network error uploading resume.', 'error');
      }
    });
  }

  async function setActiveResume(id) {
    try {
      const res = await api(`/admin/resumes/${id}/current`, { method: 'PATCH' });
      if (res.ok && res.data.success) {
        showToast('Active resume updated. Public Download CV button now points to this file.', 'success');
        loadResumesData();
      }
    } catch (e) {
      showToast('Error updating active resume.', 'error');
    }
  }

  /* 12. SOCIAL LINKS */
  async function loadSocialData() {
    const tbody = document.getElementById('social-table-body');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Loading social links...</td></tr>';

    try {
      const res = await api('/admin/social-links');
      if (res.ok && res.data.success) {
        cachedData.socialLinks = res.data.data || [];
        renderSocialTable(cachedData.socialLinks);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--accent-rose);">Failed to load social links.</td></tr>';
    }
  }

  function renderSocialTable(records) {
    const tbody = document.getElementById('social-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-dim);">No social links configured.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(soc => `
      <tr>
        <td style="font-weight: 700; color: #fff;">
          <i class='bx ${soc.icon || 'bx-link'}' style="margin-right: 6px; color: var(--accent-cyan);"></i>
          ${escapeHtml(soc.platform)}
        </td>
        <td style="font-family: var(--font-code); font-size: 0.8rem; color: var(--accent-cyan);">
          <a href="${escapeHtml(soc.url)}" target="_blank" style="color: inherit; text-decoration: none;">${escapeHtml(soc.url)}</a>
        </td>
        <td style="font-family: var(--font-code); font-size: 0.78rem;">${escapeHtml(soc.icon || '')}</td>
        <td><span class="badge ${soc.isVisible !== false ? 'badge-published' : 'badge-draft'}">${soc.isVisible !== false ? 'Visible' : 'Hidden'}</span></td>
        <td style="font-family: var(--font-code); font-size: 0.85rem;">${soc.displayOrder || 0}</td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="window.cms.openSocialModal('${soc.id || soc._id}')"><i class='bx bx-edit'></i></button>
            <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('socialLinks', '${soc.id || soc._id}', '${escapeHtml(soc.platform)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openSocialModal(id = null) {
    const isEdit = !!id;
    const soc = isEdit ? (cachedData.socialLinks || []).find(s => s.id === id || s._id === id) : {};

    crudModalTitle.textContent = isEdit ? 'Edit Social Link' : 'Add Social Link';
    crudModalBody.innerHTML = `
      <form id="modal-soc-form">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Platform Name *</label>
            <input type="text" id="soc-plat" class="form-control" value="${escapeHtml(soc.platform || '')}" required placeholder="e.g. GitHub, LinkedIn">
          </div>
          <div class="form-group">
            <label class="form-label">Boxicons Class</label>
            <input type="text" id="soc-icon" class="form-control" value="${escapeHtml(soc.icon || 'bxl-github')}" placeholder="bxl-github">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Full Target URL *</label>
          <input type="url" id="soc-url" class="form-control" value="${escapeHtml(soc.url || '')}" required placeholder="https://github.com/username">
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="form-group">
            <label class="form-label">Display Order</label>
            <input type="number" id="soc-order" class="form-control" value="${soc.displayOrder || 0}">
          </div>
          <div class="form-group" style="display: flex; align-items: center; margin-top: 28px;">
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: #fff;">
              <input type="checkbox" id="soc-vis" ${soc.isVisible !== false ? 'checked' : ''} style="accent-color: var(--accent-emerald);"> Visible on Public Site
            </label>
          </div>
        </div>
        <div class="modal-footer" style="padding: 16px 0 0 0; margin-top: 20px;">
          <button type="button" class="btn btn-secondary" onclick="window.cms.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class='bx bx-save'></i> Save Link</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById('modal-soc-form').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        platform: document.getElementById('soc-plat').value.trim(),
        icon: document.getElementById('soc-icon').value.trim(),
        url: document.getElementById('soc-url').value.trim(),
        displayOrder: parseInt(document.getElementById('soc-order').value) || 0,
        isVisible: document.getElementById('soc-vis').checked,
      };

      const endpoint = isEdit ? `/admin/social-links/${id}` : '/admin/social-links';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await api(endpoint, { method, body: JSON.stringify(payload) });

      if (res.ok && res.data.success) {
        showToast('Social link saved!', 'success');
        closeModal();
        loadSocialData();
      } else {
        showToast('Failed to save social link.', 'error');
      }
    };
  }

  /* 13. MESSAGES */
  let currentMsgFilter = 'all';

  async function loadMessagesData() {
    const tbody = document.getElementById('messages-table-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading inquiries...</td></tr>';

    const search = document.getElementById('messages-search')?.value.trim() || '';
    const query = new URLSearchParams();
    if (currentMsgFilter !== 'all') query.append('status', currentMsgFilter);
    if (search) query.append('search', search);

    try {
      const res = await api(`/admin/messages?${query.toString()}`);
      if (res.ok && res.data.success) {
        cachedData.messages = res.data.data || [];
        renderMessagesTable(cachedData.messages);
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-rose);">Failed to load inquiries.</td></tr>';
    }
  }

  function renderMessagesTable(records) {
    const tbody = document.getElementById('messages-table-body');
    if (!records.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-dim);">No inquiries match the current filter.</td></tr>';
      return;
    }

    tbody.innerHTML = records.map(m => `
      <tr>
        <td>
          <div style="font-weight: 700; color: #fff;">${escapeHtml(m.name)}</div>
          <a href="mailto:${escapeHtml(m.email)}" style="font-size: 0.78rem; color: var(--accent-cyan); text-decoration: none;">${escapeHtml(m.email)}</a>
        </td>
        <td style="max-width: 380px;">
          <div style="color: #cbd5e1; font-size: 0.86rem; max-height: 80px; overflow-y: auto; white-space: pre-wrap;">${escapeHtml(m.message)}</div>
        </td>
        <td><span class="badge badge-${m.status || 'new'}">${m.status || 'new'}</span></td>
        <td style="font-family: var(--font-code); font-size: 0.8rem; color: var(--text-muted);">${new Date(m.createdAt).toLocaleDateString()}</td>
        <td>
          <div style="display: flex; gap: 4px;">
            <button class="btn btn-secondary btn-sm" title="Mark Read" onclick="window.cms.setMessageStatus('${m.id || m._id}', 'read')"><i class='bx bx-check'></i></button>
            <button class="btn btn-secondary btn-sm" title="Mark Replied" onclick="window.cms.setMessageStatus('${m.id || m._id}', 'replied')"><i class='bx bx-reply'></i></button>
            <button class="btn btn-secondary btn-sm" title="Archive" onclick="window.cms.setMessageStatus('${m.id || m._id}', 'archived')"><i class='bx bx-archive'></i></button>
            <button class="btn btn-danger btn-sm" title="Delete" onclick="window.cms.confirmDelete('contactMessages', '${m.id || m._id}', 'Inquiry from ${escapeHtml(m.name)}')"><i class='bx bx-trash'></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  document.querySelectorAll('.msg-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.msg-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMsgFilter = btn.getAttribute('data-status');
      loadMessagesData();
    });
  });

  const messagesSearch = document.getElementById('messages-search');
  if (messagesSearch) {
    messagesSearch.addEventListener('input', debounce(() => loadMessagesData(), 300));
  }

  async function setMessageStatus(id, status) {
    try {
      const res = await api(`/admin/messages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (res.ok && res.data.success) {
        showToast(`Status updated to ${status}!`, 'success');
        loadMessagesData();
        refreshTelemetry();
      }
    } catch (e) {
      showToast('Error updating message status.', 'error');
    }
  }

  async function exportMessages() {
    try {
      const res = await fetch('/api/admin/messages/export', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `portfolio_inquiries_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        showToast('Inquiries exported successfully!', 'success');
      }
    } catch (e) {
      showToast('Export failed.', 'error');
    }
  }

  /* 14. SEO */
  async function loadSEOData() {
    try {
      const res = await api('/admin/seo');
      if (res.ok && res.data.success) {
        const s = res.data.data || {};
        document.getElementById('seo-title').value = s.siteTitle || '';
        document.getElementById('seo-meta-desc').value = s.metaDescription || '';
        document.getElementById('seo-keywords').value = s.keywords || '';
        document.getElementById('seo-author').value = s.author || '';
        document.getElementById('seo-og-title').value = s.ogTitle || '';
        document.getElementById('seo-og-desc').value = s.ogDescription || '';
        document.getElementById('seo-og-image').value = s.ogImage || '';
      }
    } catch (e) {}
  }

  const seoForm = document.getElementById('seo-form');
  if (seoForm) {
    seoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        siteTitle: document.getElementById('seo-title').value.trim(),
        metaDescription: document.getElementById('seo-meta-desc').value.trim(),
        keywords: document.getElementById('seo-keywords').value.trim(),
        author: document.getElementById('seo-author').value.trim(),
        ogTitle: document.getElementById('seo-og-title').value.trim(),
        ogDescription: document.getElementById('seo-og-desc').value.trim(),
        ogImage: document.getElementById('seo-og-image').value.trim(),
      };

      const res = await api('/admin/seo', { method: 'PUT', body: JSON.stringify(payload) });
      if (res.ok && res.data.success) {
        showToast('SEO settings updated!', 'success');
      } else {
        showToast('Failed to save SEO settings.', 'error');
      }
    });
  }

  /* 15. SETTINGS & SECTION REORDERING */
  let currentSectionsOrder = [];

  async function loadSettingsData() {
    try {
      const res = await api('/admin/settings');
      if (res.ok && res.data.success) {
        const s = res.data.data || {};
        document.getElementById('settings-sitename').value = s.siteName || '';
        document.getElementById('settings-logo').value = s.logo || '';
        document.getElementById('settings-primary-color').value = s.primaryColor || '#6366f1';
        document.getElementById('settings-secondary-color').value = s.secondaryColor || '#06b6d4';
        document.getElementById('settings-theme').value = s.theme || 'dark';
        document.getElementById('settings-footer-text').value = s.footerText || '';
        document.getElementById('settings-copyright').value = s.copyrightText || '';

        // Toggles
        const en = s.enabledSections || {};
        ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'achievements', 'certificates', 'contact', 'particles', 'terminal', 'audio'].forEach(sec => {
          const el = document.getElementById(`sec-${sec}`);
          if (el) el.checked = en[sec] !== false;
        });

        // Section order
        currentSectionsOrder = s.sectionsOrder || ['hero', 'about', 'skills', 'projects', 'terminal-section', 'experience', 'education', 'achievements', 'certificates', 'contact'];
        renderSectionsOrderList();
      }
    } catch (e) {}
  }

  function renderSectionsOrderList() {
    const container = document.getElementById('settings-sections-order-list');
    if (!container) return;

    const labels = {
      hero: 'Hero Section',
      about: 'About Philosophy',
      skills: 'Technical Skills Matrix',
      projects: 'Featured Projects',
      'terminal-section': 'Interactive Command Shell (Terminal)',
      terminal: 'Interactive Command Shell (Terminal)',
      experience: 'Work Experience',
      education: 'Academic Education',
      achievements: 'Honors & Achievements',
      certificates: 'Certifications',
      contact: 'Contact & Inquiries',
    };

    container.innerHTML = currentSectionsOrder.map((sec, idx) => `
      <div class="order-item">
        <div class="order-handle">
          <i class='bx bx-grid-vertical' style="color: var(--text-dim); font-size: 1.2rem;"></i>
          <span style="font-family: var(--font-code); color: var(--accent-cyan); font-size: 0.85rem; width: 24px;">#${idx + 1}</span>
          <span style="color: #fff;">${labels[sec] || sec}</span>
        </div>
        <div class="order-buttons">
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.cms.moveSection(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>
            <i class='bx bx-up-arrow-alt'></i>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.cms.moveSection(${idx}, 1)" ${idx === currentSectionsOrder.length - 1 ? 'disabled' : ''}>
            <i class='bx bx-down-arrow-alt'></i>
          </button>
        </div>
      </div>
    `).join('');
  }

  function moveSection(index, direction) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= currentSectionsOrder.length) return;

    const temp = currentSectionsOrder[index];
    currentSectionsOrder[index] = currentSectionsOrder[targetIdx];
    currentSectionsOrder[targetIdx] = temp;
    renderSectionsOrderList();
  }

  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const enabledSections = {};
      ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'achievements', 'certificates', 'contact', 'particles', 'terminal', 'audio'].forEach(sec => {
        const el = document.getElementById(`sec-${sec}`);
        if (el) enabledSections[sec] = el.checked;
      });

      const payload = {
        siteName: document.getElementById('settings-sitename').value.trim(),
        logo: document.getElementById('settings-logo').value.trim(),
        primaryColor: document.getElementById('settings-primary-color').value,
        secondaryColor: document.getElementById('settings-secondary-color').value,
        theme: document.getElementById('settings-theme').value,
        footerText: document.getElementById('settings-footer-text').value.trim(),
        copyrightText: document.getElementById('settings-copyright').value.trim(),
        sectionsOrder: currentSectionsOrder,
        enabledSections,
      };

      const res = await api('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
      if (res.ok && res.data.success) {
        showToast('Site settings & section ordering saved! Public website updated.', 'success');
      } else {
        showToast('Failed to save settings.', 'error');
      }
    });
  }

  /* 16. MEDIA LIBRARY */
  async function loadMediaData() {
    const container = document.getElementById('media-grid-container');
    container.innerHTML = '<div style="color: var(--text-dim); text-align: center; grid-column: 1 / -1;">Loading media assets...</div>';

    try {
      const res = await api('/admin/media');
      if (res.ok && res.data.success) {
        cachedData.media = res.data.data || [];
        renderMediaGrid(cachedData.media);
      }
    } catch (e) {
      container.innerHTML = '<div style="color: var(--accent-rose); text-align: center; grid-column: 1 / -1;">Failed to load media assets.</div>';
    }
  }

  function renderMediaGrid(assets) {
    const container = document.getElementById('media-grid-container');
    if (!assets.length) {
      container.innerHTML = '<div style="color: var(--text-dim); text-align: center; grid-column: 1 / -1;">No media files uploaded yet.</div>';
      return;
    }

    container.innerHTML = assets.map(m => {
      const isImg = m.mimeType?.startsWith('image/') || m.url?.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i);
      return `
        <div class="media-card">
          <div class="media-preview-box">
            ${isImg
              ? `<img src="${m.url}" alt="${escapeHtml(m.filename)}">`
              : `<i class='bx bxs-file-pdf' style="font-size: 3rem; color: var(--accent-rose);"></i>`}
          </div>
          <div class="media-info">
            <div class="media-filename" title="${escapeHtml(m.originalName || m.filename)}">${escapeHtml(m.originalName || m.filename)}</div>
            <div class="media-meta">${(m.sizeBytes / 1024).toFixed(1)} KB</div>
            <div style="display: flex; gap: 6px; margin-top: 8px;">
              <button class="btn btn-secondary btn-sm" style="flex: 1;" onclick="window.cms.copyToClipboard('${m.url}')" title="Copy URL">
                <i class='bx bx-copy'></i> Copy
              </button>
              <button class="btn btn-danger btn-sm" onclick="window.cms.confirmDelete('media', '${m.id || m._id}', '${escapeHtml(m.filename)}')">
                <i class='bx bx-trash'></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  const mediaBulkFile = document.getElementById('media-bulk-file');
  if (mediaBulkFile) {
    mediaBulkFile.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files);
      if (!files.length) return;

      const fd = new FormData();
      files.forEach(f => fd.append('files', f));

      try {
        const res = await api('/admin/media/upload', { method: 'POST', body: fd });
        if (res.ok && res.data.success) {
          showToast(`Uploaded ${files.length} asset(s) to media library!`, 'success');
          loadMediaData();
        } else {
          showToast(res.data.message || 'Upload failed.', 'error');
        }
      } catch (err) {
        showToast('Network error during upload.', 'error');
      }
    });
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    showToast(`URL copied: ${text}`, 'info');
  }

  /* 17. ACTIVITY LOGS */
  async function loadLogsData() {
    const tbody = document.getElementById('logs-table-body');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading audit logs...</td></tr>';

    try {
      const res = await api('/admin/logs');
      if (res.ok && res.data.success) {
        const logs = res.data.data || [];
        if (!logs.length) {
          tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-dim);">No audit logs recorded yet.</td></tr>';
          return;
        }

        tbody.innerHTML = logs.map(l => `
          <tr>
            <td style="font-family: var(--font-code); font-size: 0.8rem; color: var(--text-muted);">${new Date(l.timestamp).toLocaleString()}</td>
            <td><span class="badge badge-read font-code">${escapeHtml(l.action)}</span></td>
            <td style="font-weight: 600; color: #fff;">${escapeHtml(l.admin || 'admin')}</td>
            <td style="color: #cbd5e1; font-size: 0.85rem;">${escapeHtml(l.details || '')}</td>
            <td style="font-family: var(--font-code); font-size: 0.78rem; color: var(--text-dim);">${escapeHtml(l.ipAddress || '')}</td>
          </tr>
        `).join('');
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-rose);">Failed to load audit logs.</td></tr>';
    }
  }

  /* 18. ADMIN ACCOUNT */
  async function loadAccountData() {
    if (currentUser) {
      document.getElementById('account-email').value = currentUser.email || '';
    }
  }

  const accountForm = document.getElementById('account-form');
  if (accountForm) {
    accountForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('account-email').value.trim();
      const currentPassword = document.getElementById('account-current-password').value.trim();
      const newPassword = document.getElementById('account-new-password').value.trim();

      const payload = { email };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      try {
        const res = await api('/auth/account', { method: 'PUT', body: JSON.stringify(payload) });
        if (res.ok && res.data.success) {
          showToast('Account credentials successfully updated!', 'success');
          document.getElementById('account-current-password').value = '';
          document.getElementById('account-new-password').value = '';
          currentUser = res.data.user;
        } else {
          showToast(res.data.message || 'Failed to update credentials.', 'error');
        }
      } catch (err) {
        showToast('Network error updating account.', 'error');
      }
    });
  }

  /* ==========================================================================
     BACKUP & EXPORT
     ========================================================================== */
  async function exportBackup() {
    try {
      const res = await fetch('/api/admin/backup/export', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `portfolio_cms_backup_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        showToast('Complete portfolio backup exported successfully!', 'success');
      }
    } catch (e) {
      showToast('Backup export failed.', 'error');
    }
  }

  /* ==========================================================================
     MODAL CONTROLS & DELETE CONFIRMATION
     ========================================================================== */
  function openModal() {
    crudModal.classList.add('active');
  }

  function closeModal() {
    crudModal.classList.remove('active');
    crudModalBody.innerHTML = '';
  }

  let pendingDelete = null;

  function confirmDelete(collection, id, label) {
    pendingDelete = { collection, id };
    document.getElementById('confirm-modal-message').textContent = `Are you sure you want to permanently delete "${label}"? This action cannot be reversed.`;
    confirmModal.classList.add('active');
  }

  function closeConfirm() {
    confirmModal.classList.remove('active');
    pendingDelete = null;
  }

  if (confirmActionBtn) {
    confirmActionBtn.addEventListener('click', async () => {
      if (!pendingDelete) return;
      const { collection, id } = pendingDelete;
      closeConfirm();

      try {
        let endpoint = `/admin/${collection}/${id}`;
        if (collection === 'contactMessages') endpoint = `/admin/messages/${id}`;
        if (collection === 'socialLinks') endpoint = `/admin/social-links/${id}`;

        const res = await api(endpoint, { method: 'DELETE' });
        if (res.ok && res.data.success) {
          showToast('Record deleted successfully.', 'success');
          loadView(activeView);
        } else {
          showToast(res.data.message || 'Delete operation failed.', 'error');
        }
      } catch (err) {
        showToast('Error deleting item.', 'error');
      }
    });
  }

  // Media Picker Dialog Helper
  function openMediaPicker(targetInputId, previewImgId = null) {
    api('/admin/media').then(res => {
      const media = res.data?.data || [];
      crudModalTitle.textContent = 'Select Asset from Media Library';

      if (!media.length) {
        crudModalBody.innerHTML = `
          <div style="text-align: center; padding: 32px 16px;">
            <i class='bx bx-images' style="font-size: 3rem; color: var(--text-dim); margin-bottom: 12px; display: block;"></i>
            <h4 style="color: #fff; margin-bottom: 6px;">No Media Assets Found</h4>
            <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 16px;">You haven't uploaded any media assets to the library yet.</p>
            <label for="profile-avatar-file" class="btn btn-primary btn-sm" onclick="window.cms.closeModal()" style="cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
              <i class='bx bx-upload'></i> Upload New Image Directly
            </label>
          </div>
        `;
        openModal();
        return;
      }

      crudModalBody.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; max-height: 400px; overflow-y: auto;">
          ${media.map(m => `
            <div style="cursor: pointer; border: 1px solid var(--border-glass); border-radius: 8px; overflow: hidden; background: #040711; transition: var(--transition);"
                 onmouseenter="this.style.borderColor='var(--accent-primary)'" onmouseleave="this.style.borderColor='var(--border-glass)'"
                 onclick="window.cms.selectMediaUrl('${m.url}', '${targetInputId}', '${previewImgId || ''}')">
              <img src="${m.url}" alt="${escapeHtml(m.filename)}" style="width: 100%; height: 90px; object-fit: cover;">
              <div style="padding: 6px; font-size: 0.72rem; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(m.originalName || m.filename)}</div>
            </div>
          `).join('')}
        </div>
      `;
      openModal();
    });
  }

  function selectMediaUrl(url, targetInputId, previewImgId) {
    const input = document.getElementById(targetInputId);
    if (input) input.value = url;
    if (previewImgId) {
      const img = document.getElementById(previewImgId);
      if (img) img.src = url;
    }

    if (targetInputId === 'profile-avatar-url') {
      api('/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatarUrl: url }),
      }).then(() => {
        showToast('Profile photo updated and saved!', 'success');
      });
    } else {
      showToast('Asset selected!', 'info');
    }

    closeModal();
  }

  // Utilities
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // Export to window for inline onclick handlers
  window.cms = {
    switchView,
    openProjectModal,
    duplicateProject,
    openSkillModal,
    openEducationModal,
    openExperienceModal,
    openAchievementModal,
    openCertificateModal,
    openSocialModal,
    setActiveResume,
    setMessageStatus,
    exportMessages,
    moveSection,
    exportBackup,
    confirmDelete,
    closeConfirm,
    closeModal,
    copyToClipboard,
    openMediaPicker,
    selectMediaUrl,
  };

  // Run on startup
  checkAuth();
})();
