/* ==========================================================================
   REVAMP FITNESS & WELLNESS - GLOBAL WEB OPERATIONS SCRIPT
   ========================================================================== */

import { initializeFirebase } from './firebase-config.js';
import { db } from './db.js';

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize Firebase connection
  await initializeFirebase();

  // 2. Remove loading screen
  const loader = document.getElementById('loading-screen');
  if (loader) {
    // Small timeout for smooth experience
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => loader.remove(), 500);
    }, 400);
  }

  // 3. Hydrate settings across the website
  await hydrateGlobalSettings();

  // 4. Navbar Sticky and Scroll Indicators
  setupNavbarScroll();

  // 5. Mobile Navbar Menu Toggle
  setupMobileMenu();

  // 6. Setup Active Link Tracker
  setupActiveLinks();

  // 7. Inject Floating WhatsApp Button
  injectWhatsAppFloatingButton();

  // 8. Start Stats Counter Animations (If visible)
  setupStatsCounters();
});

// Hydrate elements with values from Firestore / Fallback LocalStorage
async function hydrateGlobalSettings() {
  try {
    const settings = await db.getSettings();
    if (!settings) return;

    // Title and Meta Tags
    if (document.title && document.title.includes('REVAMP')) {
      document.title = settings.seoTitle || settings.gymName;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings.seoDescription) {
      metaDesc.setAttribute('content', settings.seoDescription);
    }

    // Text Content Hydrations
    document.querySelectorAll('.js-gym-name').forEach(el => el.textContent = settings.gymName);
    document.querySelectorAll('.js-tamil-name').forEach(el => el.textContent = settings.tamilName);
    document.querySelectorAll('.js-gym-tagline').forEach(el => el.textContent = settings.tagline);
    document.querySelectorAll('.js-phone-number').forEach(el => {
      el.textContent = settings.phone;
      if (el.tagName === 'A') el.href = `tel:${settings.phone.replace(/\s+/g, '')}`;
    });
    document.querySelectorAll('.js-address').forEach(el => el.textContent = settings.address);
    document.querySelectorAll('.js-working-hours').forEach(el => el.textContent = settings.workingHours);
    document.querySelectorAll('.js-ladies-hours').forEach(el => el.textContent = settings.ladiesHours);

    // Social Links
    document.querySelectorAll('.js-whatsapp-link').forEach(el => {
      el.href = `https://wa.me/${settings.whatsapp}?text=Hi%20Revamp%20Fitness,%20I'm%20interested%20in%20joining!`;
      el.setAttribute('target', '_blank');
    });
    document.querySelectorAll('.js-instagram-link').forEach(el => {
      el.href = settings.instagram;
      el.setAttribute('target', '_blank');
    });
    document.querySelectorAll('.js-facebook-link').forEach(el => {
      el.href = settings.facebook;
      el.setAttribute('target', '_blank');
    });
    document.querySelectorAll('.js-youtube-link').forEach(el => {
      el.href = settings.youtube;
      el.setAttribute('target', '_blank');
    });

    // Map Embed Frame
    document.querySelectorAll('.js-map-iframe').forEach(el => {
      el.src = settings.googleMapsEmbed;
    });

    // Update Hero specifically (Home page only)
    const heroTitle = document.querySelector('.js-hero-heading');
    const heroSubtitle = document.querySelector('.js-hero-subheading');
    const heroVideo = document.querySelector('.js-hero-video');

    if (heroTitle && settings.heroHeading) heroTitle.textContent = settings.heroHeading;
    if (heroSubtitle && settings.heroSubheading) heroSubtitle.textContent = settings.heroSubheading;
    if (heroVideo && settings.heroVideoUrl) {
      const source = heroVideo.querySelector('source');
      if (source) {
        source.src = settings.heroVideoUrl;
        heroVideo.load();
      }
    }
  } catch (e) {
    console.error("Hydration Error:", e);
  }
}

// Navbar Scroll Effect
function setupNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Trigger once on mount
}

// Mobile Menu Drawer Handler
function setupMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('active');
    // Rotate toggle icon
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-times');
    }
  });

  // Close menu on link click
  links.querySelectorAll('a').forEach(lnk => {
    lnk.addEventListener('click', () => {
      links.classList.remove('active');
      const icon = toggle.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    });
  });
}

// Set Active states on current page links
function setupActiveLinks() {
  const navLinks = document.querySelectorAll('.nav-links a');
  const currentPath = window.location.pathname;
  const page = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === page || (page === 'index.html' && href === '#') || (page === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Inject Floating WhatsApp Button dynamically
function injectWhatsAppFloatingButton() {
  // If button already exists, skip
  if (document.querySelector('.whatsapp-float')) return;

  const floatBtn = document.createElement('a');
  floatBtn.className = 'whatsapp-float js-whatsapp-link';
  floatBtn.href = '#';
  floatBtn.innerHTML = '<i class="fab fa-whatsapp"></i>';
  floatBtn.setAttribute('aria-label', 'Chat on WhatsApp');
  document.body.appendChild(floatBtn);
}

// Counter Up Animation logic
function setupStatsCounters() {
  const counters = document.querySelectorAll('.js-counter');
  if (counters.length === 0) return;

  const speed = 200; // lower means faster count

  const animate = (counter) => {
    const target = parseInt(counter.getAttribute('data-target'));
    const count = parseInt(counter.innerText);
    const increment = Math.ceil(target / speed);

    if (count < target) {
      counter.innerText = count + increment;
      setTimeout(() => animate(counter), 20);
    } else {
      counter.innerText = target + (counter.getAttribute('data-target').includes('+') || target === 500 ? '+' : '');
    }
  };

  // Intersection Observer to start counting when visible
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}
