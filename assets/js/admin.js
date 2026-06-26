/* ==========================================================================
   REVAMP FITNESS & WELLNESS - ADMINISTRATIVE CMS OPERATIONS SCRIPT
   ========================================================================== */

import { initializeFirebase, getFirebaseAuth } from './firebase-config.js';
import { db } from './db.js';

let auth = null;
let charts = {};

// Global Admin State Cache
const state = {
  settings: {},
  trainers: [],
  programs: [],
  memberships: [],
  gallery: [],
  transformations: [],
  blogs: [],
  testimonials: [],
  enquiries: []
};

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Firebase First
  await initializeFirebase();
  auth = getFirebaseAuth();

  // Watch Auth State
  auth.onAuthStateChanged((user) => {
    if (user) {
      document.getElementById('admin-login-portal').style.display = 'none';
      document.getElementById('admin-dashboard-container').style.display = 'flex';
      initAdminPanel();
    } else {
      document.getElementById('admin-login-portal').style.display = 'flex';
      document.getElementById('admin-dashboard-container').style.display = 'none';
    }
  });

  // Setup Login Form
  setupLoginForm();
});

// Authentication Handling
function setupLoginForm() {
  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      errorEl.style.display = 'none';
      await auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await auth.signOut();
      window.location.reload();
    });
  }
}

// Panel Initialization
async function initAdminPanel() {
  // Setup sidebar navigation toggles
  setupNavigation();

  // Load all databases into state
  await reloadState();

  // Draw Default View: Dashboard
  renderDashboard();

  // Setup Save actions for sections
  setupForms();
}

// Pull all records from data layer
async function reloadState() {
  try {
    state.settings = await db.getSettings();
    state.trainers = await db.getTrainers();
    state.programs = await db.getPrograms();
    state.memberships = await db.getMemberships();
    state.gallery = await db.getGallery();
    state.transformations = await db.getTransformations();
    state.blogs = await db.getBlogs();
    state.testimonials = await db.getTestimonials();
    state.enquiries = await db.getEnquiries();
  } catch (err) {
    console.error("Error loading admin state:", err);
  }
}

// Tab Swapper UI Logic
function setupNavigation() {
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const panels = document.querySelectorAll('.admin-panel');

  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      const panelId = link.getAttribute('data-panel');

      sidebarLinks.forEach(l => l.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      link.classList.add('active');
      const targetPanel = document.getElementById(`panel-${panelId}`);
      if (targetPanel) {
        targetPanel.classList.add('active');
        // Trigger specific panel drawers
        triggerPanelAction(panelId);
      }
    });
  });
}

function triggerPanelAction(panelId) {
  switch (panelId) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'hero':
      renderHeroPanel();
      break;
    case 'trainers':
      renderTrainersList();
      break;
    case 'programs':
      renderProgramsList();
      break;
    case 'membership':
      renderMembershipsList();
      break;
    case 'gallery':
      renderGalleryList();
      break;
    case 'transformations':
      renderTransformationsList();
      break;
    case 'blogs':
      renderBlogsList();
      break;
    case 'testimonials':
      renderTestimonialsList();
      break;
    case 'enquiries':
      renderEnquiriesList();
      break;
    case 'settings':
      renderSettingsPanel();
      break;
  }
}

// -------------------------------------------------------------
// PANEL RENDERING ENGINE
// -------------------------------------------------------------

// Dashboard statistics & charts
function renderDashboard() {
  // 1. Counter updates
  document.getElementById('dash-count-trainers').textContent = state.trainers.length;
  document.getElementById('dash-count-enquiries').textContent = state.enquiries.length;
  document.getElementById('dash-count-gallery').textContent = state.gallery.length;
  document.getElementById('dash-count-blogs').textContent = state.blogs.length;

  // 2. Recent Enquiries List
  const recentList = document.getElementById('dash-recent-enquiries');
  if (recentList) {
    recentList.innerHTML = '';
    // Sort descending by date, limit to 4
    const sorted = [...state.enquiries].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
    if (sorted.length === 0) {
      recentList.innerHTML = '<tr><td colspan="4" style="text-align:center;">No recent enquiries</td></tr>';
    } else {
      sorted.forEach(enq => {
        const tr = document.createElement('tr');
        const formattedDate = new Date(enq.date).toLocaleDateString();
        const badgeClass = enq.status === 'completed' ? 'badge-completed' : 'badge-pending';
        tr.innerHTML = `
          <td><strong>${escapeHTML(enq.name)}</strong></td>
          <td>${escapeHTML(enq.goal)}</td>
          <td>${formattedDate}</td>
          <td><span class="badge ${badgeClass}">${enq.status}</span></td>
        `;
        recentList.appendChild(tr);
      });
    }
  }

  // 3. Render Chart.js
  renderCharts();
}

function renderCharts() {
  const ctxTrend = document.getElementById('chart-trend');
  const ctxGoal = document.getElementById('chart-goal');

  if (!ctxTrend || !ctxGoal) return;

  // Destroy old charts to prevent duplicate drawing
  if (charts.trend) charts.trend.destroy();
  if (charts.goal) charts.goal.destroy();

  // Math metrics for charts
  const monthlyCounts = { Jan: 0, Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0 };
  const goalCounts = { "Weight Loss": 0, "Muscle Gain": 0, "Personal Training": 0, "Ladies Fitness": 0, "Other": 0 };

  state.enquiries.forEach(e => {
    // Trend
    const month = new Date(e.date).toLocaleString('default', { month: 'short' });
    if (monthlyCounts.hasOwnProperty(month)) monthlyCounts[month]++;

    // Goal
    const goal = e.goal || "Other";
    if (goalCounts.hasOwnProperty(goal)) {
      goalCounts[goal]++;
    } else {
      goalCounts["Other"]++;
    }
  });

  // Chart 1: Enquiries Trend
  charts.trend = new Chart(ctxTrend, {
    type: 'bar',
    data: {
      labels: Object.keys(monthlyCounts),
      datasets: [{
        label: 'Enquiries Received',
        data: Object.values(monthlyCounts),
        backgroundColor: '#FFD700',
        borderColor: '#ccac00',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
        x: { grid: { display: false } }
      },
      plugins: { legend: { display: false } }
    }
  });

  // Chart 2: Goal Distribution
  charts.goal = new Chart(ctxGoal, {
    type: 'doughnut',
    data: {
      labels: Object.keys(goalCounts),
      datasets: [{
        data: Object.values(goalCounts),
        backgroundColor: ['#FFD700', '#00C853', '#3498db', '#9b59b6', '#7f8c8d'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#a0a0a0', font: { family: 'Outfit' } }
        }
      }
    }
  });
}

// Hero Management Render
function renderHeroPanel() {
  const headingIn = document.getElementById('hero-heading-input');
  const subheadingIn = document.getElementById('hero-subheading-input');
  const videoUrlIn = document.getElementById('hero-video-url-input');

  if (headingIn) headingIn.value = state.settings.heroHeading || '';
  if (subheadingIn) subheadingIn.value = state.settings.heroSubheading || '';
  if (videoUrlIn) videoUrlIn.value = state.settings.heroVideoUrl || '';
}

// Trainer Panel CRUD Render
function renderTrainersList() {
  const tbody = document.getElementById('trainers-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.trainers.forEach(trainer => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${trainer.photoUrl}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover;"></td>
      <td><strong>${escapeHTML(trainer.name)}</strong></td>
      <td>${escapeHTML(trainer.certification)}</td>
      <td>${escapeHTML(trainer.specialization)}</td>
      <td>${escapeHTML(trainer.experience)}</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-trainer" data-id="${trainer.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-trainer" data-id="${trainer.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Attach CRUD Listeners
  tbody.querySelectorAll('.js-edit-trainer').forEach(btn => {
    btn.addEventListener('click', () => openTrainerModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-trainer').forEach(btn => {
    btn.addEventListener('click', () => deleteTrainer(btn.getAttribute('data-id')));
  });
}

// Program Panel CRUD Render
function renderProgramsList() {
  const tbody = document.getElementById('programs-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.programs.forEach(prog => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${prog.image}" style="width: 60px; height: 40px; border-radius: 4px; object-fit: cover;"></td>
      <td><strong>${escapeHTML(prog.name)}</strong></td>
      <td>${escapeHTML(prog.duration)}</td>
      <td>${escapeHTML(prog.description.substring(0, 50))}...</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-prog" data-id="${prog.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-prog" data-id="${prog.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-edit-prog').forEach(btn => {
    btn.addEventListener('click', () => openProgramModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-prog').forEach(btn => {
    btn.addEventListener('click', () => deleteProgram(btn.getAttribute('data-id')));
  });
}

// Membership Panel CRUD Render
function renderMembershipsList() {
  const tbody = document.getElementById('memberships-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.memberships.forEach(mem => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHTML(mem.name)}</strong></td>
      <td>₹${escapeHTML(mem.price)}</td>
      <td>${escapeHTML(mem.billingCycle)}</td>
      <td>${escapeHTML(mem.features.join(', '))}</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-mem" data-id="${mem.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-mem" data-id="${mem.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-edit-mem').forEach(btn => {
    btn.addEventListener('click', () => openMembershipModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-mem').forEach(btn => {
    btn.addEventListener('click', () => deleteMembership(btn.getAttribute('data-id')));
  });
}

// Gallery Media Panel Render
function renderGalleryList() {
  const grid = document.getElementById('gallery-manager-grid');
  if (!grid) return;
  grid.innerHTML = '';

  state.gallery.forEach(item => {
    const card = document.createElement('div');
    card.className = 'admin-gallery-card';
    const mediaTag = item.type === 'video' 
      ? `<video src="${item.url}" class="admin-gallery-media" muted></video>`
      : `<img src="${item.url}" class="admin-gallery-media">`;

    card.innerHTML = `
      ${mediaTag}
      <div class="admin-gallery-footer">
        <span>${escapeHTML(item.category)}</span>
        <button class="action-btn btn-delete js-delete-gallery" data-id="${item.id}"><i class="fas fa-trash"></i></button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('.js-delete-gallery').forEach(btn => {
    btn.addEventListener('click', () => deleteGalleryItem(btn.getAttribute('data-id')));
  });
}

// Before & After Transformation Render
function renderTransformationsList() {
  const tbody = document.getElementById('transformations-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.transformations.forEach(trans => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div style="display: flex; gap: 5px;">
          <img src="${trans.beforeUrl}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
          <img src="${trans.afterUrl}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
        </div>
      </td>
      <td><strong>${escapeHTML(trans.name)}</strong></td>
      <td>${escapeHTML(trans.weightLost)}</td>
      <td>${escapeHTML(trans.duration)}</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-trans" data-id="${trans.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-trans" data-id="${trans.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-edit-trans').forEach(btn => {
    btn.addEventListener('click', () => openTransformationModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-trans').forEach(btn => {
    btn.addEventListener('click', () => deleteTransformation(btn.getAttribute('data-id')));
  });
}

// Blog Panel CRUD Render
function renderBlogsList() {
  const tbody = document.getElementById('blogs-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.blogs.forEach(blog => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${blog.thumbnailUrl}" style="width: 60px; height: 45px; object-fit: cover; border-radius: 4px;"></td>
      <td><strong>${escapeHTML(blog.title)}</strong></td>
      <td>${escapeHTML(blog.category)}</td>
      <td>${escapeHTML(blog.date)}</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-blog" data-id="${blog.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-blog" data-id="${blog.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-edit-blog').forEach(btn => {
    btn.addEventListener('click', () => openBlogModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-blog').forEach(btn => {
    btn.addEventListener('click', () => deleteBlog(btn.getAttribute('data-id')));
  });
}

// Testimonials Panel CRUD Render
function renderTestimonialsList() {
  const tbody = document.getElementById('testimonials-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.testimonials.forEach(test => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${test.photoUrl}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;"></td>
      <td><strong>${escapeHTML(test.name)}</strong></td>
      <td>${'★'.repeat(test.rating)}</td>
      <td>${escapeHTML(test.review.substring(0, 50))}...</td>
      <td>
        <div class="action-btns">
          <div class="action-btn btn-edit js-edit-test" data-id="${test.id}"><i class="fas fa-edit"></i></div>
          <div class="action-btn btn-delete js-delete-test" data-id="${test.id}"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-edit-test').forEach(btn => {
    btn.addEventListener('click', () => openTestimonialModal(btn.getAttribute('data-id')));
  });
  tbody.querySelectorAll('.js-delete-test').forEach(btn => {
    btn.addEventListener('click', () => deleteTestimonial(btn.getAttribute('data-id')));
  });
}

// Enquiries Panel Render
function renderEnquiriesList() {
  const tbody = document.getElementById('enquiries-table-body');
  const searchInput = document.getElementById('enquiries-search');
  const filterSelect = document.getElementById('enquiries-filter');
  
  if (!tbody) return;
  
  const query = searchInput ? searchInput.value.toLowerCase() : '';
  const filter = filterSelect ? filterSelect.value : 'all';

  tbody.innerHTML = '';

  const filteredEnquiries = state.enquiries.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(query) || 
                          e.phone.toLowerCase().includes(query) || 
                          (e.goal && e.goal.toLowerCase().includes(query));
    
    const matchesFilter = filter === 'all' || e.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  // Sort descending by date
  filteredEnquiries.sort((a, b) => new Date(b.date) - new Date(a.date));

  filteredEnquiries.forEach(enq => {
    const tr = document.createElement('tr');
    const badgeClass = enq.status === 'completed' ? 'badge-completed' : 'badge-pending';
    const statusBtn = enq.status === 'pending'
      ? `<div class="action-btn btn-complete js-complete-enq" data-id="${enq.id}" title="Mark Completed"><i class="fas fa-check"></i></div>`
      : `<div class="action-btn btn-edit js-pending-enq" data-id="${enq.id}" title="Mark Pending"><i class="fas fa-history"></i></div>`;
    
    tr.innerHTML = `
      <td><strong>${escapeHTML(enq.name)}</strong></td>
      <td><a href="tel:${enq.phone.replace(/\s+/g, '')}">${escapeHTML(enq.phone)}</a></td>
      <td>${escapeHTML(enq.goal)}</td>
      <td>${escapeHTML(enq.message)}</td>
      <td><span class="badge ${badgeClass}">${enq.status}</span></td>
      <td>
        <div class="action-btns">
          ${statusBtn}
          <div class="action-btn btn-delete js-delete-enq" data-id="${enq.id}" title="Delete Enquiry"><i class="fas fa-trash"></i></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.js-complete-enq').forEach(btn => {
    btn.addEventListener('click', () => updateEnquiryStatus(btn.getAttribute('data-id'), 'completed'));
  });
  tbody.querySelectorAll('.js-pending-enq').forEach(btn => {
    btn.addEventListener('click', () => updateEnquiryStatus(btn.getAttribute('data-id'), 'pending'));
  });
  tbody.querySelectorAll('.js-delete-enq').forEach(btn => {
    btn.addEventListener('click', () => deleteEnquiry(btn.getAttribute('data-id')));
  });
}

// Settings Panel Render
function renderSettingsPanel() {
  const gName = document.getElementById('set-gym-name');
  const tName = document.getElementById('set-tamil-name');
  const tagline = document.getElementById('set-tagline');
  const phone = document.getElementById('set-phone');
  const whatsapp = document.getElementById('set-whatsapp');
  const instagram = document.getElementById('set-instagram');
  const facebook = document.getElementById('set-facebook');
  const youtube = document.getElementById('set-youtube');
  const address = document.getElementById('set-address');
  const workHours = document.getElementById('set-working-hours');
  const ladiesHours = document.getElementById('set-ladies-hours');
  const mapEmbed = document.getElementById('set-map-embed');
  const seoTitle = document.getElementById('set-seo-title');
  const seoDesc = document.getElementById('set-seo-description');

  if (gName) gName.value = state.settings.gymName || '';
  if (tName) tName.value = state.settings.tamilName || '';
  if (tagline) tagline.value = state.settings.tagline || '';
  if (phone) phone.value = state.settings.phone || '';
  if (whatsapp) whatsapp.value = state.settings.whatsapp || '';
  if (instagram) instagram.value = state.settings.instagram || '';
  if (facebook) facebook.value = state.settings.facebook || '';
  if (youtube) youtube.value = state.settings.youtube || '';
  if (address) address.value = state.settings.address || '';
  if (workHours) workHours.value = state.settings.workingHours || '';
  if (ladiesHours) ladiesHours.value = state.settings.ladiesHours || '';
  if (mapEmbed) mapEmbed.value = state.settings.googleMapsEmbed || '';
  if (seoTitle) seoTitle.value = state.settings.seoTitle || '';
  if (seoDesc) seoDesc.value = state.settings.seoDescription || '';
}

// -------------------------------------------------------------
// CRUD ACTION AND MUTATIONS HANDLERS
// -------------------------------------------------------------

function setupForms() {
  // Search and Filter Enquiries listeners
  const enqSearch = document.getElementById('enquiries-search');
  const enqFilter = document.getElementById('enquiries-filter');
  if (enqSearch) enqSearch.addEventListener('input', renderEnquiriesList);
  if (enqFilter) enqFilter.addEventListener('change', renderEnquiriesList);

  // Settings Save Form
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const updated = {
        ...state.settings,
        gymName: document.getElementById('set-gym-name').value,
        tamilName: document.getElementById('set-tamil-name').value,
        tagline: document.getElementById('set-tagline').value,
        phone: document.getElementById('set-phone').value,
        whatsapp: document.getElementById('set-whatsapp').value,
        instagram: document.getElementById('set-instagram').value,
        facebook: document.getElementById('set-facebook').value,
        youtube: document.getElementById('set-youtube').value,
        address: document.getElementById('set-address').value,
        workingHours: document.getElementById('set-working-hours').value,
        ladiesHours: document.getElementById('set-ladies-hours').value,
        googleMapsEmbed: document.getElementById('set-map-embed').value,
        seoTitle: document.getElementById('set-seo-title').value,
        seoDescription: document.getElementById('set-seo-description').value,
      };

      try {
        await db.saveSettings(updated);
        alert("Global Gym Settings saved successfully!");
        await reloadState();
      } catch (err) {
        alert("Failed to save settings: " + err.message);
      }
    });
  }

  // Hero Section Save
  const heroForm = document.getElementById('hero-form');
  if (heroForm) {
    heroForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const updated = {
        ...state.settings,
        heroHeading: document.getElementById('hero-heading-input').value,
        heroSubheading: document.getElementById('hero-subheading-input').value,
        heroVideoUrl: document.getElementById('hero-video-url-input').value,
      };

      try {
        await db.saveSettings(updated);
        alert("Hero Banner configurations saved!");
        await reloadState();
      } catch (err) {
        alert("Failed: " + err.message);
      }
    });
  }

  // Setup modal close hooks
  document.querySelectorAll('.js-close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.admin-modal').style.display = 'none';
    });
  });

  // CRUD Forms Submission hooks
  setupCrudForms();
}

function setupCrudForms() {
  // 1. Trainer Form
  const trainerForm = document.getElementById('trainer-form');
  const trainerAddBtn = document.getElementById('btn-add-trainer');
  if (trainerAddBtn) trainerAddBtn.addEventListener('click', () => openTrainerModal());

  if (trainerForm) {
    trainerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('trainer-id-input').value;
      const file = document.getElementById('trainer-photo-input').files[0];
      let photoUrl = document.getElementById('trainer-photo-url').value;

      if (file) {
        photoUrl = await db.uploadFile('trainers', file);
      }

      if (!photoUrl) {
        alert("Please upload a photo or provide a photo URL.");
        return;
      }

      const trainerData = {
        name: document.getElementById('trainer-name-input').value,
        photoUrl,
        certification: document.getElementById('trainer-cert-input').value,
        specialization: document.getElementById('trainer-spec-input').value,
        experience: document.getElementById('trainer-exp-input').value,
        socials: { facebook: '#', instagram: '#' }
      };

      try {
        if (id) {
          await db.updateTrainer(id, trainerData);
        } else {
          await db.addTrainer(trainerData);
        }
        document.getElementById('modal-trainer').style.display = 'none';
        await reloadState();
        renderTrainersList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 2. Program Form
  const programForm = document.getElementById('program-form');
  const programAddBtn = document.getElementById('btn-add-program');
  if (programAddBtn) programAddBtn.addEventListener('click', () => openProgramModal());

  if (programForm) {
    programForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('program-id-input').value;
      const file = document.getElementById('program-image-input').files[0];
      let imageUrl = document.getElementById('program-image-url').value;

      if (file) imageUrl = await db.uploadFile('programs', file);
      if (!imageUrl) {
        alert("Please provide an image.");
        return;
      }

      const benefitsText = document.getElementById('program-benefits-input').value;
      const benefits = benefitsText.split(',').map(b => b.trim()).filter(b => b);

      const progData = {
        name: document.getElementById('program-name-input').value,
        image: imageUrl,
        description: document.getElementById('program-desc-input').value,
        benefits,
        duration: document.getElementById('program-duration-input').value
      };

      try {
        if (id) {
          await db.updateProgram(id, progData);
        } else {
          await db.addProgram(progData);
        }
        document.getElementById('modal-program').style.display = 'none';
        await reloadState();
        renderProgramsList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 3. Membership Form
  const memForm = document.getElementById('membership-form');
  const memAddBtn = document.getElementById('btn-add-membership');
  if (memAddBtn) memAddBtn.addEventListener('click', () => openMembershipModal());

  if (memForm) {
    memForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('membership-id-input').value;
      const featuresText = document.getElementById('membership-features-input').value;
      const features = featuresText.split(',').map(f => f.trim()).filter(f => f);

      const memData = {
        name: document.getElementById('membership-name-input').value,
        price: document.getElementById('membership-price-input').value,
        billingCycle: document.getElementById('membership-cycle-input').value,
        features,
        popular: document.getElementById('membership-popular-input').checked,
        offerText: document.getElementById('membership-offer-input').value
      };

      try {
        if (id) {
          await db.updateMembership(id, memData);
        } else {
          await db.addMembership(memData);
        }
        document.getElementById('modal-membership').style.display = 'none';
        await reloadState();
        renderMembershipsList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 4. Gallery Add
  const galleryForm = document.getElementById('gallery-form');
  if (galleryForm) {
    galleryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('gallery-file-input').files[0];
      const category = document.getElementById('gallery-category-input').value;
      
      if (!file) {
        alert("Select a file to upload.");
        return;
      }

      const type = file.type.startsWith('video') ? 'video' : 'image';

      try {
        const url = await db.uploadFile('gallery', file);
        await db.addGalleryItem({ url, type, category });
        galleryForm.reset();
        await reloadState();
        renderGalleryList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 5. Transformation Form
  const transForm = document.getElementById('transformation-form');
  const transAddBtn = document.getElementById('btn-add-transformation');
  if (transAddBtn) transAddBtn.addEventListener('click', () => openTransformationModal());

  if (transForm) {
    transForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('trans-id-input').value;
      
      const beforeFile = document.getElementById('trans-before-input').files[0];
      const afterFile = document.getElementById('trans-after-input').files[0];
      
      let beforeUrl = document.getElementById('trans-before-url').value;
      let afterUrl = document.getElementById('trans-after-url').value;

      if (beforeFile) beforeUrl = await db.uploadFile('transformations', beforeFile);
      if (afterFile) afterUrl = await db.uploadFile('transformations', afterFile);

      if (!beforeUrl || !afterUrl) {
        alert("Before and After media are both required.");
        return;
      }

      const transData = {
        name: document.getElementById('trans-name-input').value,
        age: document.getElementById('trans-age-input').value,
        weightLost: document.getElementById('trans-lost-input').value,
        duration: document.getElementById('trans-duration-input').value,
        beforeUrl,
        afterUrl,
        story: document.getElementById('trans-story-input').value
      };

      try {
        if (id) {
          await db.updateTransformation(id, transData);
        } else {
          await db.addTransformation(transData);
        }
        document.getElementById('modal-transformation').style.display = 'none';
        await reloadState();
        renderTransformationsList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 6. Testimonial Form
  const testForm = document.getElementById('testimonial-form');
  const testAddBtn = document.getElementById('btn-add-testimonial');
  if (testAddBtn) testAddBtn.addEventListener('click', () => openTestimonialModal());

  if (testForm) {
    testForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('testimonial-id-input').value;
      const file = document.getElementById('testimonial-photo-input').files[0];
      let photoUrl = document.getElementById('testimonial-photo-url').value;

      if (file) photoUrl = await db.uploadFile('testimonials', file);

      const testData = {
        name: document.getElementById('testimonial-name-input').value,
        rating: parseInt(document.getElementById('testimonial-rating-input').value),
        review: document.getElementById('testimonial-review-input').value,
        photoUrl: photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'
      };

      try {
        if (id) {
          await db.updateTestimonial(id, testData);
        } else {
          await db.addTestimonial(testData);
        }
        document.getElementById('modal-testimonial').style.display = 'none';
        await reloadState();
        renderTestimonialsList();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  // 7. Blog Editor Form
  const blogForm = document.getElementById('blog-form');
  const blogAddBtn = document.getElementById('btn-add-blog');
  if (blogAddBtn) blogAddBtn.addEventListener('click', () => openBlogModal());

  if (blogForm) {
    blogForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('blog-id-input').value;
      const file = document.getElementById('blog-thumb-input').files[0];
      let thumbnailUrl = document.getElementById('blog-thumb-url').value;

      if (file) thumbnailUrl = await db.uploadFile('blogs', file);
      if (!thumbnailUrl) {
        alert("Please provide a cover thumbnail.");
        return;
      }

      const blogData = {
        title: document.getElementById('blog-title-input').value,
        category: document.getElementById('blog-cat-input').value,
        summary: document.getElementById('blog-summary-input').value,
        content: document.getElementById('blog-content-input').value,
        thumbnailUrl,
        author: document.getElementById('blog-author-input').value || 'Revamp Admin',
        date: id ? document.getElementById('blog-date-hidden').value : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        seoKeywords: document.getElementById('blog-seo-input').value
      };

      try {
        if (id) {
          await db.updateBlog(id, blogData);
        } else {
          await db.addBlog(blogData);
        }
        document.getElementById('modal-blog').style.display = 'none';
        await reloadState();
        renderBlogsList();
      } catch (err) {
        alert(err.message);
      }
    });
  }
}

// -------------------------------------------------------------
// MODALS TRIGGER AND EDIT DATA POPULATORS
// -------------------------------------------------------------

function openTrainerModal(id = null) {
  const modal = document.getElementById('modal-trainer');
  const form = document.getElementById('trainer-form');
  form.reset();
  document.getElementById('trainer-id-input').value = '';
  document.getElementById('trainer-photo-url').value = '';

  if (id) {
    const trainer = state.trainers.find(t => t.id === id);
    if (trainer) {
      document.getElementById('trainer-id-input').value = trainer.id;
      document.getElementById('trainer-name-input').value = trainer.name;
      document.getElementById('trainer-photo-url').value = trainer.photoUrl;
      document.getElementById('trainer-cert-input').value = trainer.certification;
      document.getElementById('trainer-spec-input').value = trainer.specialization;
      document.getElementById('trainer-exp-input').value = trainer.experience;
    }
  }

  modal.style.display = 'flex';
}

function openProgramModal(id = null) {
  const modal = document.getElementById('modal-program');
  const form = document.getElementById('program-form');
  form.reset();
  document.getElementById('program-id-input').value = '';
  document.getElementById('program-image-url').value = '';

  if (id) {
    const prog = state.programs.find(p => p.id === id);
    if (prog) {
      document.getElementById('program-id-input').value = prog.id;
      document.getElementById('program-name-input').value = prog.name;
      document.getElementById('program-image-url').value = prog.image;
      document.getElementById('program-desc-input').value = prog.description;
      document.getElementById('program-benefits-input').value = prog.benefits.join(', ');
      document.getElementById('program-duration-input').value = prog.duration;
    }
  }

  modal.style.display = 'flex';
}

function openMembershipModal(id = null) {
  const modal = document.getElementById('modal-membership');
  const form = document.getElementById('membership-form');
  form.reset();
  document.getElementById('membership-id-input').value = '';

  if (id) {
    const mem = state.memberships.find(m => m.id === id);
    if (mem) {
      document.getElementById('membership-id-input').value = mem.id;
      document.getElementById('membership-name-input').value = mem.name;
      document.getElementById('membership-price-input').value = mem.price;
      document.getElementById('membership-cycle-input').value = mem.billingCycle;
      document.getElementById('membership-features-input').value = mem.features.join(', ');
      document.getElementById('membership-popular-input').checked = mem.popular;
      document.getElementById('membership-offer-input').value = mem.offerText || '';
    }
  }

  modal.style.display = 'flex';
}

function openTransformationModal(id = null) {
  const modal = document.getElementById('modal-transformation');
  const form = document.getElementById('transformation-form');
  form.reset();
  document.getElementById('trans-id-input').value = '';
  document.getElementById('trans-before-url').value = '';
  document.getElementById('trans-after-url').value = '';

  if (id) {
    const trans = state.transformations.find(t => t.id === id);
    if (trans) {
      document.getElementById('trans-id-input').value = trans.id;
      document.getElementById('trans-name-input').value = trans.name;
      document.getElementById('trans-age-input').value = trans.age;
      document.getElementById('trans-lost-input').value = trans.weightLost;
      document.getElementById('trans-duration-input').value = trans.duration;
      document.getElementById('trans-before-url').value = trans.beforeUrl;
      document.getElementById('trans-after-url').value = trans.afterUrl;
      document.getElementById('trans-story-input').value = trans.story;
    }
  }

  modal.style.display = 'flex';
}

function openTestimonialModal(id = null) {
  const modal = document.getElementById('modal-testimonial');
  const form = document.getElementById('testimonial-form');
  form.reset();
  document.getElementById('testimonial-id-input').value = '';
  document.getElementById('testimonial-photo-url').value = '';

  if (id) {
    const test = state.testimonials.find(t => t.id === id);
    if (test) {
      document.getElementById('testimonial-id-input').value = test.id;
      document.getElementById('testimonial-name-input').value = test.name;
      document.getElementById('testimonial-rating-input').value = test.rating;
      document.getElementById('testimonial-review-input').value = test.review;
      document.getElementById('testimonial-photo-url').value = test.photoUrl;
    }
  }

  modal.style.display = 'flex';
}

function openBlogModal(id = null) {
  const modal = document.getElementById('modal-blog');
  const form = document.getElementById('blog-form');
  form.reset();
  document.getElementById('blog-id-input').value = '';
  document.getElementById('blog-thumb-url').value = '';
  document.getElementById('blog-date-hidden').value = '';

  if (id) {
    const blog = state.blogs.find(b => b.id === id);
    if (blog) {
      document.getElementById('blog-id-input').value = blog.id;
      document.getElementById('blog-title-input').value = blog.title;
      document.getElementById('blog-cat-input').value = blog.category;
      document.getElementById('blog-summary-input').value = blog.summary;
      document.getElementById('blog-content-input').value = blog.content;
      document.getElementById('blog-thumb-url').value = blog.thumbnailUrl;
      document.getElementById('blog-author-input').value = blog.author;
      document.getElementById('blog-date-hidden').value = blog.date;
      document.getElementById('blog-seo-input').value = blog.seoKeywords;
    }
  }

  modal.style.display = 'flex';
}

// -------------------------------------------------------------
// DELETE HANDLERS
// -------------------------------------------------------------

async function deleteTrainer(id) {
  if (confirm("Are you sure you want to delete this Trainer?")) {
    await db.deleteTrainer(id);
    await reloadState();
    renderTrainersList();
  }
}

async function deleteProgram(id) {
  if (confirm("Are you sure you want to delete this Program?")) {
    await db.deleteProgram(id);
    await reloadState();
    renderProgramsList();
  }
}

async function deleteMembership(id) {
  if (confirm("Are you sure you want to delete this Membership tier?")) {
    await db.deleteMembership(id);
    await reloadState();
    renderMembershipsList();
  }
}

async function deleteGalleryItem(id) {
  if (confirm("Are you sure you want to remove this media file?")) {
    await db.deleteGalleryItem(id);
    await reloadState();
    renderGalleryList();
  }
}

async function deleteTransformation(id) {
  if (confirm("Delete this transformation record?")) {
    await db.deleteTransformation(id);
    await reloadState();
    renderTransformationsList();
  }
}

async function deleteTestimonial(id) {
  if (confirm("Remove this review card?")) {
    await db.deleteTestimonial(id);
    await reloadState();
    renderTestimonialsList();
  }
}

async function deleteBlog(id) {
  if (confirm("Are you sure you want to delete this blog post?")) {
    await db.deleteBlog(id);
    await reloadState();
    renderBlogsList();
  }
}

// Enquiries operations
async function updateEnquiryStatus(id, status) {
  await db.updateEnquiryStatus(id, status);
  await reloadState();
  renderEnquiriesList();
  renderDashboard(); // Update stats & recent list
}

async function deleteEnquiry(id) {
  if (confirm("Are you sure you want to delete this enquiry entry?")) {
    await db.deleteEnquiry(id);
    await reloadState();
    renderEnquiriesList();
    renderDashboard();
  }
}

// Helper to escape HTML tags to prevent XSS
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
