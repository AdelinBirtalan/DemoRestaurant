/* =========================================================
   LA VATRA MOLDOVEI — script.js
   Mobile menu, smooth scroll, navbar scroll state, active nav
   highlighting, scroll-reveal animations, gallery lightbox,
   back-to-top button.
   ========================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    setFooterYear();
    initNavbarScrollState();
    initMobileMenu();
    initSmoothScroll();
    initActiveNavHighlight();
    initScrollReveal();
    initGalleryLightbox();
    initBackToTop();
  }

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  function setFooterYear() {
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     Navbar background / size on scroll
  --------------------------------------------------------- */
  function initNavbarScrollState() {
    var header = document.getElementById('siteHeader');
    if (!header) return;

    function update() {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    update();
    window.addEventListener('scroll', throttle(update, 60), { passive: true });
  }

  /* ---------------------------------------------------------
     Mobile hamburger menu
  --------------------------------------------------------- */
  function initMobileMenu() {
    var hamburger = document.getElementById('hamburger');
    var nav = document.getElementById('mainNav');
    if (!hamburger || !nav) return;

    function closeMenu() {
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    }

    function toggleMenu() {
      var isOpen = nav.classList.toggle('open');
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    hamburger.addEventListener('click', toggleMenu);

    // Close menu when a link is tapped
    nav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    // Close if window is resized back to desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------------------------------------------------------
     Smooth scrolling for in-page anchor links
  --------------------------------------------------------- */
  function initSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') return;

        var target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        var headerOffset = document.getElementById('siteHeader').offsetHeight;
        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset + 1;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      });
    });
  }

  /* ---------------------------------------------------------
     Active navigation link highlighting on scroll
  --------------------------------------------------------- */
  function initActiveNavHighlight() {
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');
    if (!sections.length || !navLinks.length) return;

    function setActive(id) {
      navLinks.forEach(function (link) {
        var match = link.getAttribute('href') === '#' + id;
        link.classList.toggle('active', match);
      });
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-45% 0px -50% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ---------------------------------------------------------
     Scroll-reveal animations
  --------------------------------------------------------- */
  function initScrollReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -10% 0px' }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------
     Gallery lightbox modal
  --------------------------------------------------------- */
  function initGalleryLightbox() {
    var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    var lightbox = document.getElementById('lightbox');
    if (!galleryItems.length || !lightbox) return;

    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxCaption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');
    var prevBtn = document.getElementById('lightboxPrev');
    var nextBtn = document.getElementById('lightboxNext');

    var currentIndex = 0;
    var lastFocused = null;

    function showImage(index) {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[currentIndex];
      var fullSrc = item.getAttribute('data-full');
      var caption = item.getAttribute('data-caption') || '';
      var altText = item.querySelector('img') ? item.querySelector('img').alt : '';

      lightboxImg.src = fullSrc;
      lightboxImg.alt = altText;
      lightboxCaption.textContent = caption;
    }

    function openLightbox(index) {
      lastFocused = document.activeElement;
      showImage(index);
      lightbox.hidden = false;
      requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
      });
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(function () {
        lightbox.hidden = true;
        if (lastFocused) lastFocused.focus();
      }, 250);
    }

    galleryItems.forEach(function (item, index) {
      item.addEventListener('click', function () {
        openLightbox(index);
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', function () { showImage(currentIndex - 1); });
    nextBtn.addEventListener('click', function () { showImage(currentIndex + 1); });

    // Click outside the figure closes the lightbox
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    // Keyboard controls
    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showImage(currentIndex + 1);
      if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
    });
  }

  /* ---------------------------------------------------------
     Back-to-top button
  --------------------------------------------------------- */
  function initBackToTop() {
    var btn = document.getElementById('backToTop');
    if (!btn) return;

    function update() {
      if (window.scrollY > 600) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    update();
    window.addEventListener('scroll', throttle(update, 100), { passive: true });
  }

  /* ---------------------------------------------------------
     Utility: throttle
  --------------------------------------------------------- */
  function throttle(fn, wait) {
    var lastCall = 0;
    var timeout = null;
    return function () {
      var now = Date.now();
      var remaining = wait - (now - lastCall);
      var args = arguments;
      if (remaining <= 0) {
        lastCall = now;
        fn.apply(null, args);
      } else if (!timeout) {
        timeout = setTimeout(function () {
          lastCall = Date.now();
          timeout = null;
          fn.apply(null, args);
        }, remaining);
      }
    };
  }
})();