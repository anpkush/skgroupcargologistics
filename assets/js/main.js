/**
 * SK Group Cargo Logistics — Core Navigation, Accordion Fallback, Gallery & UI
 */
(function (window, document) {
  'use strict';

  function initStickyHeader() {
    var header = document.querySelector('.site-header');
    if (!header) {
      return;
    }
    var onScroll = function () {
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    var toggleBtn = document.querySelector('.js-nav-toggle');
    var navPanel = document.querySelector('.js-mobile-nav');
    if (!toggleBtn || !navPanel) {
      return;
    }

    function setOpen(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navPanel.classList.toggle('is-open', open);
    }

    toggleBtn.addEventListener('click', function () {
      var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navPanel.classList.contains('is-open')) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    navPanel.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (!link || link.classList.contains('dropdown-toggle')) {
        return;
      }
      if (window.innerWidth < 992) {
        setOpen(false);
      }
    });
  }

  function initServiceDropdownFallback() {
    var dropdownToggles = document.querySelectorAll('.navbar-sk .dropdown-toggle');
    Array.prototype.forEach.call(dropdownToggles, function (toggle) {
      toggle.addEventListener('click', function (event) {
        if (window.bootstrap && window.bootstrap.Dropdown) {
          return;
        }
        event.preventDefault();
        var menu = toggle.nextElementSibling;
        if (!menu) {
          return;
        }
        var isShown = menu.classList.contains('show');
        menu.classList.toggle('show', !isShown);
        toggle.setAttribute('aria-expanded', !isShown ? 'true' : 'false');
      });
    });
  }

  function initAccordionFallback() {
    // Provides smooth accordion toggling even if Bootstrap JS CDN is blocked/offline
    document.addEventListener('click', function (event) {
      if (window.bootstrap && window.bootstrap.Collapse) {
        return;
      }
      var btn = event.target.closest('.sk-accordion .accordion-button');
      if (!btn) {
        return;
      }
      var targetSel = btn.getAttribute('data-bs-target');
      if (!targetSel) {
        return;
      }
      var target = document.querySelector(targetSel);
      if (!target) {
        return;
      }
      var parentSel = target.getAttribute('data-bs-parent');
      var willOpen = !target.classList.contains('show');
      if (willOpen && parentSel) {
        var parent = document.querySelector(parentSel);
        if (parent) {
          parent.querySelectorAll('.accordion-collapse.show').forEach(function (openEl) {
            openEl.classList.remove('show');
          });
          parent.querySelectorAll('.accordion-button').forEach(function (otherBtn) {
            otherBtn.classList.add('collapsed');
            otherBtn.setAttribute('aria-expanded', 'false');
          });
        }
      }
      target.classList.toggle('show', willOpen);
      btn.classList.toggle('collapsed', !willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  }

  function initGalleryFilters() {
    var filterBtns = document.querySelectorAll('.js-gallery-filter');
    var items = document.querySelectorAll('.js-gallery-item');
    if (!filterBtns.length || !items.length) {
      return;
    }

    Array.prototype.forEach.call(filterBtns, function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        Array.prototype.forEach.call(filterBtns, function (b) {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        Array.prototype.forEach.call(items, function (item) {
          var itemCat = item.getAttribute('data-category');
          var show = cat === 'all' || itemCat === cat;
          item.classList.toggle('d-none', !show);
        });
      });
    });
  }

  function initGalleryLightbox() {
    var lightbox = document.getElementById('skLightbox');
    if (!lightbox) {
      return;
    }
    var lbImg = lightbox.querySelector('.js-lightbox-img');
    var lbTitle = lightbox.querySelector('.js-lightbox-title');
    var lbCaption = lightbox.querySelector('.js-lightbox-caption');
    var closeBtn = lightbox.querySelector('.js-lightbox-close');
    var lastFocused = null;

    function openLightbox(trigger) {
      lastFocused = trigger;
      lbImg.setAttribute('src', trigger.getAttribute('data-full-src') || '');
      lbImg.setAttribute('alt', trigger.getAttribute('data-alt') || '');
      lbTitle.textContent = trigger.getAttribute('data-title') || 'SK Group Cargo Logistics';
      lbCaption.textContent = trigger.getAttribute('data-caption') || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      lbImg.setAttribute('src', 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
      if (lastFocused) {
        lastFocused.focus();
      }
    }

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('.js-lightbox-trigger');
      if (trigger) {
        openLightbox(trigger);
        return;
      }
      if (event.target === lightbox || event.target.closest('.js-lightbox-close')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  function setDynamicYear() {
    var yearNodes = document.querySelectorAll('.js-current-year');
    var year = String(new Date().getFullYear());
    Array.prototype.forEach.call(yearNodes, function (node) {
      node.textContent = year;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initStickyHeader();
    initMobileNav();
    initServiceDropdownFallback();
    initAccordionFallback();
    initGalleryFilters();
    initGalleryLightbox();
    setDynamicYear();
  });
})(window, document);
