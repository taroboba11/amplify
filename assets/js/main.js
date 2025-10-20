// Amplify - Shared JS
(function() {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Highlight active nav link
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === 'index.html' && href === './')) {
      a.classList.add('active');
    }
  });

  // Simple client-side validation for forms with [data-validate]
  document.querySelectorAll('form[data-validate]')
    .forEach(form => {
      form.addEventListener('submit', (e) => {
        let valid = true;
        form.querySelectorAll('[required]').forEach(field => {
          const errorEl = field.nextElementSibling && field.nextElementSibling.classList.contains('error')
            ? field.nextElementSibling : null;
          if (!field.value.trim()) {
            valid = false;
            if (errorEl) errorEl.textContent = 'This field is required.';
          } else if (errorEl) {
            errorEl.textContent = '';
          }
        });
        if (!valid) e.preventDefault();
      });
    });

  // Footer year
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  // Observe cards and sections for scroll animations
  document.querySelectorAll('.card, section h2, section p.lead').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });

  // Removed parallax effect to fix stats scrolling issue

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Add loading animation
  window.addEventListener('load', () => {
    document.body.classList.add('loaded');
  });

  // Copy donation email helper
  const copyBtn = document.getElementById('copy-donation');
  const donationEmailEl = document.getElementById('donation-email');
  if (copyBtn && donationEmailEl) {
    copyBtn.addEventListener('click', async (e) => {
      const text = donationEmailEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        // show small feedback
        const msg = document.createElement('div');
        msg.textContent = 'Email copied to clipboard';
        msg.style.position = 'fixed';
        msg.style.bottom = '24px';
        msg.style.left = '50%';
        msg.style.transform = 'translateX(-50%)';
        msg.style.background = 'rgba(11,31,58,0.9)';
        msg.style.color = 'white';
        msg.style.padding = '10px 16px';
        msg.style.borderRadius = '12px';
        msg.style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)';
        msg.style.zIndex = '9999';
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 2200);
      } catch (err) {
        // fallback: select text
        const range = document.createRange();
        range.selectNodeContents(donationEmailEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }

  // Create an aria-live region for accessible feedback if not present
  let liveRegion = document.getElementById('aria-live');
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.id = 'aria-live';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.style.position = 'absolute';
    liveRegion.style.left = '-9999px';
    liveRegion.style.width = '1px';
    liveRegion.style.height = '1px';
    liveRegion.style.overflow = 'hidden';
    document.body.appendChild(liveRegion);
  }

  // announce copy success for screen readers
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (liveRegion) liveRegion.textContent = 'Donation email copied to clipboard';
      setTimeout(() => { if (liveRegion) liveRegion.textContent = ''; }, 2000);
    });
  }

  // Card tilt interaction (lightweight)
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Card tilt interaction (lightweight) - disabled if user prefers reduced motion
  const cards = document.querySelectorAll('.card');
  if (!prefersReduced) {
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width/2;
        const y = e.clientY - rect.top - rect.height/2;
        const rx = ( -y / rect.height ) * 6; // rotateX
        const ry = ( x / rect.width ) * 6; // rotateY
        card.style.setProperty('--rx', rx + 'deg');
        card.style.setProperty('--ry', ry + 'deg');
        card.classList.add('tilt');
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('tilt');
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  // Staggered reveal for elements with .reveal class (skip staggering for reduced motion)
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReduced) {
    reveals.forEach(el => el.classList.add('revealed'));
  } else {
    reveals.forEach((el, idx) => {
      setTimeout(() => el.classList.add('revealed'), idx * 120);
    });
  }

  // Hero mousemove parallax (lightweight) - updates CSS vars for background offset
  (function heroParallax() {
    const hero = document.querySelector('.hero');
    if (!hero || prefersReduced) return;
    let raf = null;
    hero.addEventListener('mousemove', (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const max = 18; // px offset
        const x = Math.round(px * max);
        const y = Math.round(py * max);
        hero.style.setProperty('--hero-x', x + 'px');
        hero.style.setProperty('--hero-y', y + 'px');
      });
    });
    hero.addEventListener('mouseleave', () => {
      if (raf) cancelAnimationFrame(raf);
      hero.style.setProperty('--hero-x', '0px');
      hero.style.setProperty('--hero-y', '0px');
    });
  })();

  // Force-remove a legacy hero sentence in case a cached or deployed copy still shows it
  document.addEventListener('DOMContentLoaded', () => {
    const legacyText = 'Amplify empowers students to speak with clarity, listen with empathy, and lead with confidence through debate, public speaking, and leadership programs.';
    // Remove exact matches
    document.querySelectorAll('p').forEach(p => {
      if (p.textContent && p.textContent.trim() === legacyText) p.remove();
    });
    // Also remove partial matches that start with 'Amplify empowers students to'
    document.querySelectorAll('p').forEach(p => {
      if (p.textContent && p.textContent.trim().startsWith('Amplify empowers students to')) p.remove();
    });

    // Fix images that use blob: URLs (these are runtime-only and won't load from static pages)
    // Replace with a neutral placeholder and add onerror fallback for any broken images.
    document.querySelectorAll('img').forEach(img => {
      try {
        const src = img.getAttribute('src') || '';
        if (src.startsWith('blob:')) {
          img.src = 'https://placehold.co/360x360?text=Headshot';
          img.alt = img.alt || 'Headshot';
        }
        img.addEventListener('error', () => {
          if (!img.dataset._fallback) {
            img.dataset._fallback = '1';
            img.src = 'https://placehold.co/360x360?text=Headshot';
            img.alt = img.alt || 'Headshot';
          }
        });
      } catch (e) {
        // Ignore any unexpected errors when fixing images
      }
    });

    // Note: mailto fallback removed because the form now uses a direct mailto action.
  });
})();


