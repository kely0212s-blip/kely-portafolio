(() => {
  'use strict';

  document.documentElement.classList.add('has-reveal');

  // Año dinámico en el footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Menú móvil
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  // Enlace activo según sección visible
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link:not(.nav-cta)'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // Animaciones suaves al hacer scroll
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Lightbox global para imágenes y videos
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxVideo = document.getElementById('lightbox-video');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxSoundBtn = document.getElementById('lightbox-sound-toggle');
  const lightboxCloseBtn = document.getElementById('lightbox-close');
  const lightboxPrevBtn = document.getElementById('lightbox-prev');
  const lightboxNextBtn = document.getElementById('lightbox-next');

  let activeList = [];
  let activeIndex = 0;
  let lastFocusedEl = null;

  function updateSoundButton() {
    if (!lightboxVideo || !lightboxSoundBtn) return;
    const isMuted = lightboxVideo.muted;
    lightboxSoundBtn.textContent = isMuted ? 'Activar sonido' : 'Silenciar sonido';
    lightboxSoundBtn.setAttribute('aria-pressed', String(!isMuted));
  }

  function renderLightboxItem() {
    const item = activeList[activeIndex];
    if (!item || !lightbox) return;

    lightboxTitle.textContent = item.title || 'Vista ampliada';
    lightboxCategory.textContent = item.category || 'Galería';

    const showNav = activeList.length > 1;
    lightboxPrevBtn.hidden = !showNav;
    lightboxNextBtn.hidden = !showNav;

    if (item.type === 'video') {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute('src');
      lightboxImg.alt = '';

      lightboxVideo.hidden = false;
      lightboxVideo.src = item.src;
      lightboxVideo.muted = true;
      lightboxVideo.currentTime = 0;
      lightboxSoundBtn.hidden = false;
      updateSoundButton();

      const playPromise = lightboxVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } else {
      lightboxVideo.pause();
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
      lightboxSoundBtn.hidden = true;

      lightboxImg.hidden = false;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.title || 'Imagen ampliada';
    }
  }

  function openLightbox(items, startIndex = 0) {
    if (!lightbox || !items.length) return;
    lastFocusedEl = document.activeElement;
    activeList = items;
    activeIndex = (startIndex + items.length) % items.length;

    renderLightboxItem();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';

    if (lightboxVideo) {
      lightboxVideo.pause();
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
    }
    if (lightboxImg) {
      lightboxImg.removeAttribute('src');
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(delta) {
    if (activeList.length <= 1) return;
    activeIndex = (activeIndex + delta + activeList.length) % activeList.length;
    renderLightboxItem();
  }

  if (lightboxSoundBtn && lightboxVideo) {
    lightboxSoundBtn.addEventListener('click', () => {
      lightboxVideo.muted = !lightboxVideo.muted;
      if (!lightboxVideo.muted && lightboxVideo.paused) {
        lightboxVideo.play().catch(() => {});
      }
      updateSoundButton();
    });

    lightboxVideo.addEventListener('volumechange', updateSoundButton);
  }

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', () => stepLightbox(1));
  }

  document.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  });

  // Carrusel interactivo: Proyecto Milo J PWA
  const thumbBtns = Array.from(document.querySelectorAll('#milo-carousel .thumb-btn'));
  const miloMainImg = document.getElementById('milo-main-img');
  const miloCaption = document.getElementById('milo-caption');
  const miloBadge = document.getElementById('milo-badge');
  const miloCounter = document.getElementById('milo-counter');
  const miloPrevBtn = document.getElementById('milo-prev');
  const miloNextBtn = document.getElementById('milo-next');
  const miloOpenLightboxBtn = document.getElementById('milo-open-lightbox');

  let miloIndex = 0;

  const miloSlides = thumbBtns.map((btn) => ({
    type: 'image',
    src: btn.dataset.src,
    title: `Milo J PWA — ${btn.dataset.caption}`,
    caption: btn.dataset.caption,
    badge: btn.dataset.badge,
    category: `Milo J PWA · ${btn.dataset.badge}`,
  }));

  function setMiloSlide(index) {
    if (!miloSlides.length) return;
    miloIndex = (index + miloSlides.length) % miloSlides.length;
    const current = miloSlides[miloIndex];

    miloMainImg.src = current.src;
    miloMainImg.alt = current.title;
    miloCaption.textContent = current.caption;
    miloBadge.textContent = current.badge;
    miloCounter.textContent = `${miloIndex + 1} / ${miloSlides.length}`;

    thumbBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === miloIndex);
    });
  }

  thumbBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setMiloSlide(idx));
  });

  if (miloPrevBtn) {
    miloPrevBtn.addEventListener('click', () => setMiloSlide(miloIndex - 1));
  }

  if (miloNextBtn) {
    miloNextBtn.addEventListener('click', () => setMiloSlide(miloIndex + 1));
  }

  if (miloOpenLightboxBtn) {
    miloOpenLightboxBtn.addEventListener('click', () => {
      openLightbox(miloSlides, miloIndex);
    });
  }

  // Triggers generales de Lightbox (Hero, Sistema POS, Galería Arte 2D)
  const lightboxTriggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
  lightboxTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const group = trigger.dataset.group || 'default';

      // Si pertenece a la galería filtrable, navegar solo entre tarjetas visibles
      const groupTriggers = lightboxTriggers.filter((el) => {
        if ((el.dataset.group || 'default') !== group) return false;
        const parentCard = el.closest('.art-card');
        return !parentCard || !parentCard.classList.contains('is-hidden');
      });

      const items = groupTriggers.map((el) => ({
        type: el.dataset.type || 'image',
        src: el.dataset.src,
        title: el.dataset.title,
        category: el.dataset.category,
      }));

      const clickedIndex = groupTriggers.indexOf(trigger);
      openLightbox(items, clickedIndex >= 0 ? clickedIndex : 0);
    });
  });

  // Filtros de la galería de Arte Digital y Animación 2D
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const artCards = Array.from(document.querySelectorAll('#art-grid .art-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });

      artCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);

        const video = card.querySelector('video');
        if (video) {
          if (match) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      });
    });
  });

  // Evita salto de página al hacer clic en el botón placeholder de Vercel (#)
  const vercelPlaceholder = document.querySelector('[data-vercel-link="placeholder"]');
  if (vercelPlaceholder) {
    vercelPlaceholder.addEventListener('click', (event) => {
      if (vercelPlaceholder.getAttribute('href') === '#') {
        event.preventDefault();
      }
    });
  }
})();
