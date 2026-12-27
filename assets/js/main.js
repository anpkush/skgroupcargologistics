/**
 * SK Group Cargo Logistics — Navigation, 60s Quote Popup, Gallery & Interactive UI
 */
(function (window, document) {
  'use strict';

  var POPUP_SHOWN_KEY = 'sk_popup_shown_v1';
  var QUOTE_COMPLETED_KEY = 'sk_quote_completed_v1';

  function initStickyHeader() {
    var header = document.querySelector('.site-header');
    if (!header) {
      return;
    }
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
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

  function initSixtySecondQuotePopup() {
    var modal = document.getElementById('skQuotePopup');
    if (!modal) {
      return;
    }
    var closeBtns = modal.querySelectorAll('.js-popup-close');
    var firstInput = modal.querySelector('input[name="fullName"]');
    var lastFocused = null;
    var lastOtherFormActivity = 0;

    function safeGetSession(key) {
      try {
        return window.sessionStorage.getItem(key);
      } catch (e) {
        return null;
      }
    }

    function safeSetSession(key, val) {
      try {
        window.sessionStorage.setItem(key, val);
      } catch (e) {
        // Ignore storage restrictions
      }
    }

    function isUserInteractingWithOtherForm() {
      var active = document.activeElement;
      if (active && !modal.contains(active) && active.closest('form, input, select, textarea')) {
        return true;
      }
      if (Date.now() - lastOtherFormActivity < 20000) {
        return true;
      }
      var otherForms = document.querySelectorAll('form:not(#popup-quote-form)');
      for (var i = 0; i < otherForms.length; i++) {
        var fields = otherForms[i].querySelectorAll('input, textarea');
        for (var j = 0; j < fields.length; j++) {
          if ((fields[j].value || '').trim().length > 0) {
            return true;
          }
        }
      }
      return false;
    }

    function openPopup() {
      if (safeGetSession(POPUP_SHOWN_KEY) === '1' || safeGetSession(QUOTE_COMPLETED_KEY) === '1') {
        return;
      }
      if (isUserInteractingWithOtherForm()) {
        return;
      }
      var lightbox = document.getElementById('skLightbox');
      if (lightbox && lightbox.classList.contains('is-open')) {
        return;
      }
      safeSetSession(POPUP_SHOWN_KEY, '1');
      lastFocused = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (window.SKTracking) {
        window.SKTracking.track('popup_shown', { page: window.location.pathname });
      }
      if (firstInput) {
        window.setTimeout(function () {
          firstInput.focus();
        }, 60);
      }
    }

    function closePopup(reason) {
      if (!modal.classList.contains('is-open')) {
        return;
      }
      safeSetSession(POPUP_SHOWN_KEY, '1');
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (window.SKTracking) {
        window.SKTracking.track('popup_closed', { reason: reason || 'dismiss', page: window.location.pathname });
      }
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.addEventListener('input', function (event) {
      if (event.target.closest('form') && !modal.contains(event.target)) {
        lastOtherFormActivity = Date.now();
      }
    });

    document.addEventListener('focusin', function (event) {
      if (event.target.closest('form') && !modal.contains(event.target)) {
        lastOtherFormActivity = Date.now();
      }
    });

    document.addEventListener('sk:quote-completed', function () {
      safeSetSession(POPUP_SHOWN_KEY, '1');
    });

    Array.prototype.forEach.call(closeBtns, function (btn) {
      btn.addEventListener('click', function () {
        closePopup('close_button');
      });
    });

    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closePopup('backdrop');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closePopup('escape_key');
      }
    });

    if (safeGetSession(POPUP_SHOWN_KEY) !== '1' && safeGetSession(QUOTE_COMPLETED_KEY) !== '1') {
      var scheduleTimer = function () {
        window.setTimeout(openPopup, 60000);
      };
      if (document.readyState === 'complete') {
        scheduleTimer();
      } else {
        window.addEventListener('load', scheduleTimer, { once: true });
      }
    }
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
    initSixtySecondQuotePopup();
    setDynamicYear();
  });
})(window, document);
