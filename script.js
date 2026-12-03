document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. Sticky Navbar & Mobile Menu
     ========================================================= */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    };

    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('menu-open', isOpen);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /* Active Nav Link Scrollspy */
  const sectionLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  if (sectionLinks.length && 'IntersectionObserver' in window) {
    const sections = sectionLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            sectionLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* =========================================================
     2. Hero Fade Slider
     ========================================================= */
  const heroSlider = document.getElementById('hero-slider');
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.dot'));
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');

  let currentSlide = 0;
  let autoSlideTimer = null;
  const SLIDE_INTERVAL = 5000;

  function goToSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const isActive = i === currentSlide;
      slide.classList.toggle('active', isActive);
      const video = slide.querySelector('video');
      if (video) {
        if (isActive) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      }
    });

    if (heroSlider) {
      const activeSlide = slides[currentSlide];
      heroSlider.classList.toggle('is-video-slide', Boolean(activeSlide && activeSlide.querySelector('video')));
    }

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentSlide);
    });
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = window.setInterval(() => {
      goToSlide(currentSlide + 1);
    }, SLIDE_INTERVAL);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      window.clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
      startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
      startAutoSlide();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.index || 0);
      goToSlide(idx);
      startAutoSlide();
    });
  });

  if (heroSlider) {
    heroSlider.addEventListener('mouseenter', stopAutoSlide);
    heroSlider.addEventListener('mouseleave', startAutoSlide);

    // Touch swipe support for mobile
    let touchStartX = 0;
    heroSlider.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    heroSlider.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 45) {
          goToSlide(diff > 0 ? currentSlide - 1 : currentSlide + 1);
          startAutoSlide();
        }
      },
      { passive: true }
    );
  }

  startAutoSlide();

  /* =========================================================
     3. Our Works Tabs + Navbar Tab Jumps
     ========================================================= */
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  function activateTab(tabId) {
    tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabId}`);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.dataset.tab);
    });
  });

  document.querySelectorAll('[data-tab-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      activateTab(link.dataset.tabJump);
    });
  });

  /* =========================================================
     4. Trailer & Gallery Lightbox Modals
     ========================================================= */
  const trailerModal = document.getElementById('trailer-modal');
  const youtubeModal = document.getElementById('youtube-modal');
  const youtubeIframe = document.getElementById('youtube-iframe');
  const youtubeModalTitle = document.getElementById('youtube-modal-title');
  const youtubeExternalLink = document.getElementById('youtube-external-link');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal.open').forEach((m) => m.classList.remove('open'));
    if (youtubeIframe) {
      youtubeIframe.src = '';
    }
    document.body.style.overflow = '';
  }

  function openYouTubeVideo(card) {
    if (!youtubeModal || !youtubeIframe) return;
    const videoId = card.dataset.youtubeId;
    const title = card.dataset.youtubeTitle || 'Video Player';
    const url = card.dataset.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`;
    if (!videoId) return;

    youtubeIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    if (youtubeModalTitle) youtubeModalTitle.textContent = title;
    if (youtubeExternalLink) youtubeExternalLink.href = url;
    openModal(youtubeModal);
  }

  document.querySelectorAll('.video-card').forEach((card) => {
    card.addEventListener('click', () => openYouTubeVideo(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openYouTubeVideo(card);
      }
    });
  });

  document.querySelectorAll('.open-trailer-btn').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trailerModal));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(trailerModal);
      }
    });
  });

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightboxImg || !lightboxCaption) return;
      lightboxImg.src = item.dataset.src || '';
      lightboxCaption.textContent = item.dataset.caption || '';
      openModal(lightboxModal);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((closer) => {
    closer.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  /* =========================================================
     5. Scroll Reveal Animations
     ========================================================= */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* =========================================================
     6. Contact Form Handler
     ========================================================= */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.elements.name.value.trim();
      formStatus.textContent = `Thank you, ${name || 'friend'}! Your collaboration inquiry has been received by BNSK CINEMA'S.`;
      contactForm.reset();
    });
  }
});

