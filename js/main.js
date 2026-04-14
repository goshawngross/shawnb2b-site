/* ==============================
   Main JavaScript - shawnb2b.com
   ============================== */

(function () {
  'use strict';

  // --- Mobile Nav Toggle ---
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const header = document.getElementById('header');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('nav-open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('nav-open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // --- Smooth Scroll with Header Offset ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerHeight = header.offsetHeight;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    });
  });

  // --- Sticky Nav Background on Scroll ---
  const heroSection = document.getElementById('hero');

  const headerObserver = new IntersectionObserver(
    ([entry]) => {
      header.classList.toggle('header-scrolled', !entry.isIntersecting);
    },
    { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
  );
  headerObserver.observe(heroSection);

  // --- Scroll Animations (Fade In) ---
  const animateElements = document.querySelectorAll('.animate-on-scroll');

  const scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          scrollObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  animateElements.forEach(el => scrollObserver.observe(el));

  // --- Stats Counter Animation ---
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  const statsObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !statsAnimated) {
        statsAnimated = true;
        statNumbers.forEach(num => animateCounter(num));
        statsObserver.disconnect();
      }
    },
    { threshold: 0.3 }
  );

  const statsSection = document.querySelector('.section-stats');
  if (statsSection) statsObserver.observe(statsSection);

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  // --- Active Nav Link Highlight ---
  const sections = document.querySelectorAll('section[id]');
  const navLinksList = document.querySelectorAll('.nav-link');

  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinksList.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    },
    { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' }
  );

  sections.forEach(section => activeObserver.observe(section));

  // --- FAQ Accordion: Close Others ---
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        accordionItems.forEach(other => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  // --- Contact Form AJAX Submit ---
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn-submit');
      const originalText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;

      fetch('https://formspree.io/f/xwvakvzd', {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      })
        .then(response => {
          if (response.ok) {
            contactForm.style.display = 'none';
            formSuccess.style.display = 'block';
          } else {
            btn.textContent = originalText;
            btn.disabled = false;
            alert('Something went wrong. Please try again.');
          }
        })
        .catch(() => {
          btn.textContent = originalText;
          btn.disabled = false;
          alert('Something went wrong. Please try again.');
        });
    });
  }

  // --- Lightbox ---
  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightbox-content');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxPrev = document.querySelector('.lightbox-prev');
  const lightboxNext = document.querySelector('.lightbox-next');

  let currentSlides = [];
  let currentIndex = 0;

  // Build slides from data
  function getProjectSlides(projectId) {
    const projectData = document.querySelector('[data-project="' + projectId + '"]');
    if (!projectData) return [];
    const items = projectData.querySelectorAll('[data-type]');
    return Array.from(items).map(item => ({
      type: item.dataset.type,
      src: item.dataset.src
    }));
  }

  function showSlide(index) {
    if (!currentSlides.length) return;
    currentIndex = index;
    const slide = currentSlides[currentIndex];

    if (slide.type === 'youtube') {
      lightboxContent.innerHTML = '<iframe class="lightbox-video" src="' + slide.src + '?autoplay=1&rel=0" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>';
    } else {
      lightboxContent.innerHTML = '<img class="lightbox-image" src="' + slide.src + '" alt="">';
    }

    lightboxCounter.textContent = (currentIndex + 1) + ' / ' + currentSlides.length;

    // Show/hide nav arrows
    const showNav = currentSlides.length > 1;
    lightboxPrev.style.display = showNav ? 'flex' : 'none';
    lightboxNext.style.display = showNav ? 'flex' : 'none';
    lightboxCounter.style.display = showNav ? 'block' : 'none';
  }

  function openLightbox(projectId) {
    currentSlides = getProjectSlides(projectId);
    if (!currentSlides.length) return;
    showSlide(0);
    lightbox.classList.add('lightbox-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('lightbox-open');
    document.body.style.overflow = '';
    // Stop any playing videos
    lightboxContent.innerHTML = '';
  }

  // Portfolio card clicks
  document.querySelectorAll('[data-lightbox]').forEach(card => {
    card.addEventListener('click', () => {
      openLightbox(card.dataset.lightbox);
    });
  });

  // Lightbox controls
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => {
    showSlide((currentIndex - 1 + currentSlides.length) % currentSlides.length);
  });
  lightboxNext.addEventListener('click', () => {
    showSlide((currentIndex + 1) % currentSlides.length);
  });

  // Close on backdrop click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('lightbox-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showSlide((currentIndex - 1 + currentSlides.length) % currentSlides.length);
    if (e.key === 'ArrowRight') showSlide((currentIndex + 1) % currentSlides.length);
  });

})();
