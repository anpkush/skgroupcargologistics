/**
 * SK Group Cargo Logistics — Analytics & Conversion Integration Hook
 * All external tags remain disabled until real IDs are configured AND consent is granted.
 */
(function (window, document) {
  'use strict';

  var CONSENT_STORAGE_KEY = 'sk_analytics_consent_v1';

  window.SK_TRACKING_CONFIG = window.SK_TRACKING_CONFIG || {
    enabled: false,
    requireConsent: true,
    googleSiteVerification: '',
    ga4MeasurementId: '',
    googleAdsId: '',
    googleAdsQuoteConversionLabel: '',
    metaPixelId: ''
  };

  var loadedProviders = { gtag: false, meta: false };

  function hasConsent() {
    if (!window.SK_TRACKING_CONFIG.requireConsent) {
      return true;
    }
    try {
      return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted';
    } catch (e) {
      return false;
    }
  }

  function loadGoogleTagsIfReady() {
    var cfg = window.SK_TRACKING_CONFIG;
    if (!cfg.enabled || !hasConsent() || loadedProviders.gtag) {
      return;
    }
    var primaryId = cfg.ga4MeasurementId || cfg.googleAdsId;
    if (!primaryId) {
      return;
    }
    loadedProviders.gtag = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    if (cfg.ga4MeasurementId) {
      window.gtag('config', cfg.ga4MeasurementId);
    }
    if (cfg.googleAdsId) {
      window.gtag('config', cfg.googleAdsId);
    }
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(primaryId);
    document.head.appendChild(script);
  }

  function loadMetaPixelIfReady() {
    var cfg = window.SK_TRACKING_CONFIG;
    if (!cfg.enabled || !hasConsent() || loadedProviders.meta || !cfg.metaPixelId) {
      return;
    }
    loadedProviders.meta = true;
    if (!window.fbq) {
      var n = (window.fbq = function () {
        if (n.callMethod) {
          n.callMethod.apply(n, arguments);
        } else {
          n.queue.push(arguments);
        }
      });
      if (!window._fbq) {
        window._fbq = n;
      }
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
    }
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
    window.fbq('init', cfg.metaPixelId);
    window.fbq('track', 'PageView');
  }

  function dispatchEvent(eventName, detail) {
    var payload = detail || {};
    document.dispatchEvent(new CustomEvent('sk:track', {
      detail: { eventName: eventName, params: payload }
    }));

    var cfg = window.SK_TRACKING_CONFIG;
    if (!cfg.enabled || !hasConsent()) {
      return;
    }
    loadGoogleTagsIfReady();
    loadMetaPixelIfReady();

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
      if (
        (eventName === 'quotation_whatsapp_handoff' ||
          eventName === 'hero_quote_whatsapp_handoff' ||
          eventName === 'popup_quote_whatsapp_handoff') &&
        cfg.googleAdsId &&
        cfg.googleAdsQuoteConversionLabel
      ) {
        window.gtag('event', 'conversion', {
          send_to: cfg.googleAdsId + '/' + cfg.googleAdsQuoteConversionLabel
        });
      }
    }

    if (typeof window.fbq === 'function') {
      if (eventName.indexOf('whatsapp_handoff') !== -1) {
        window.fbq('track', 'Lead', payload);
      } else if (eventName.indexOf('phone') !== -1 || eventName.indexOf('call') !== -1 || eventName.indexOf('whatsapp') !== -1) {
        window.fbq('track', 'Contact', payload);
      } else {
        window.fbq('trackCustom', eventName, payload);
      }
    }
  }

  function setConsent(granted) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, granted ? 'granted' : 'denied');
    } catch (e) {
      // Ignore storage access errors
    }
    if (granted) {
      loadGoogleTagsIfReady();
      loadMetaPixelIfReady();
    }
  }

  function bindGlobalTrackingClicks() {
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-track-event], a[href^="tel:"], a[href*="wa.me/"]');
      if (!target) {
        return;
      }
      var explicitEvent = target.getAttribute('data-track-event');
      if (explicitEvent) {
        dispatchEvent(explicitEvent, {
          label: target.getAttribute('data-track-label') || target.textContent.trim().slice(0, 80),
          page: window.location.pathname
        });
        return;
      }
      var href = target.getAttribute('href') || '';
      if (href.indexOf('tel:') === 0) {
        dispatchEvent('phone_click', { page: window.location.pathname });
      } else if (href.indexOf('wa.me/') !== -1) {
        dispatchEvent('whatsapp_click', { page: window.location.pathname });
      }
    });
  }

  window.SKTracking = {
    hasConsent: hasConsent,
    setConsent: setConsent,
    track: dispatchEvent
  };

  document.addEventListener('DOMContentLoaded', function () {
    bindGlobalTrackingClicks();
    if (window.SK_TRACKING_CONFIG.enabled && hasConsent()) {
      loadGoogleTagsIfReady();
      loadMetaPixelIfReady();
    }
  });
})(window, document);
