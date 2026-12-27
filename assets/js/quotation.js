/**
 * SK Group Cargo Logistics — Quotation Validation & WhatsApp Message Builder
 * Supports Hero 6-field form, 60-second Popup 4-field form, and Full 8-field form.
 */
(function (window, document) {
  'use strict';

  var WHATSAPP_NUMBER = '917470918225';
  var COMPLETED_KEY = 'sk_quote_completed_v1';

  function formatTodayISO() {
    var now = new Date();
    var year = now.getFullYear();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) {
      return '';
    }
    var parts = isoDate.split('-');
    if (parts.length !== 3) {
      return isoDate;
    }
    return parts[2] + '-' + parts[1] + '-' + parts[0];
  }

  function markQuoteCompleted() {
    try {
      window.sessionStorage.setItem(COMPLETED_KEY, '1');
    } catch (e) {
      // Ignore storage access errors
    }
    document.dispatchEvent(new CustomEvent('sk:quote-completed'));
  }

  function validateField(field) {
    var value = (field.value || '').trim();
    var name = field.getAttribute('name');
    var errorEl = field.parentElement ? field.parentElement.querySelector('.sk-field-error') : null;
    var errorMsg = '';

    if (field.hasAttribute('required') && !value) {
      errorMsg = field.getAttribute('data-error-required') || 'This field is required.';
    } else if (name === 'mobile' && value) {
      var digits = value.replace(/[\s\-()+]/g, '');
      if (!/^\d{10,13}$/.test(digits)) {
        errorMsg = 'Please enter a valid 10-digit mobile number.';
      }
    } else if (name === 'email' && value) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        errorMsg = 'Please enter a valid email address or leave this blank.';
      }
    } else if ((name === 'shiftingDate' || name === 'preferredDate') && value) {
      if (value < formatTodayISO()) {
        errorMsg = 'Please select today or a future shifting date.';
      }
    }

    if (errorMsg) {
      field.classList.add('is-invalid');
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = errorMsg;
        errorEl.classList.add('is-visible');
      }
      return false;
    }

    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }
    return true;
  }

  function buildWhatsAppMessage(data) {
    var lines = [
      'Hello SK Group Cargo Logistics,',
      'I would like to request a free quotation.',
      'Name: ' + data.fullName,
      'Mobile: ' + data.mobile
    ];

    if (data.hasEmailField) {
      lines.push('Email: ' + (data.email || 'Not provided'));
    }
    if (data.shiftingType) {
      lines.push('Shifting Type: ' + data.shiftingType);
    }

    lines.push('Pickup Location: ' + data.pickupLocation);
    lines.push('Drop Location: ' + data.dropLocation);

    if (data.shiftingDate) {
      lines.push('Shifting Date: ' + formatDisplayDate(data.shiftingDate));
    }
    if (data.hasRequirementsField) {
      lines.push('Additional Requirements: ' + (data.requirements || 'None'));
    }

    lines.push('Please share the estimated quotation.');
    return lines.join('\n');
  }

  function initQuotationForm(form) {
    var formSource = form.getAttribute('data-form-source') || 'page';
    var dateInput = form.querySelector('input[name="shiftingDate"], input[name="preferredDate"]');
    if (dateInput) {
      dateInput.setAttribute('min', formatTodayISO());
    }

    var selectEl = form.querySelector('select[name="shiftingType"]');
    if (selectEl) {
      try {
        var params = new URLSearchParams(window.location.search);
        var preselect = params.get('service');
        if (preselect) {
          Array.prototype.forEach.call(selectEl.options, function (opt) {
            if (opt.value.toLowerCase() === preselect.toLowerCase()) {
              selectEl.value = opt.value;
            }
          });
        }
      } catch (e) {
        // Ignore query parameter errors
      }
    }

    var trackedStart = false;
    var fields = form.querySelectorAll('input, select, textarea');
    Array.prototype.forEach.call(fields, function (field) {
      field.addEventListener('focus', function () {
        if (!trackedStart && window.SKTracking) {
          trackedStart = true;
          window.SKTracking.track(formSource + '_quote_start', {
            source: formSource,
            page: window.location.pathname
          });
        }
      });
      field.addEventListener('blur', function () {
        if (field.value.trim() || field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var allValid = true;
      var firstInvalid = null;

      Array.prototype.forEach.call(fields, function (field) {
        var ok = validateField(field);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) {
            firstInvalid = field;
          }
        }
      });

      if (!allValid) {
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      var emailEl = form.querySelector('[name="email"]');
      var typeEl = form.querySelector('[name="shiftingType"]');
      var dateEl = form.querySelector('[name="shiftingDate"], [name="preferredDate"]');
      var reqEl = form.querySelector('[name="requirements"]');

      var data = {
        fullName: form.querySelector('[name="fullName"]').value.trim(),
        mobile: form.querySelector('[name="mobile"]').value.trim(),
        hasEmailField: Boolean(emailEl),
        email: emailEl ? emailEl.value.trim() : '',
        shiftingType: typeEl ? typeEl.value.trim() : '',
        pickupLocation: form.querySelector('[name="pickupLocation"]').value.trim(),
        dropLocation: form.querySelector('[name="dropLocation"]').value.trim(),
        shiftingDate: dateEl ? dateEl.value.trim() : '',
        hasRequirementsField: Boolean(reqEl),
        requirements: reqEl ? reqEl.value.trim() : ''
      };

      var message = buildWhatsAppMessage(data);
      var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      var container = form.closest('.sk-quote-container, .quotation-form-pane, .sk-popup-card') || form.parentElement;
      var handoffBox = container ? container.querySelector('.whatsapp-handoff-box') : null;
      if (handoffBox) {
        var previewEl = handoffBox.querySelector('.whatsapp-preview-msg');
        var directLink = handoffBox.querySelector('.whatsapp-direct-link');
        if (previewEl) {
          previewEl.textContent = message;
        }
        if (directLink) {
          directLink.setAttribute('href', waUrl);
        }
        handoffBox.classList.add('is-visible');
      }

      markQuoteCompleted();

      if (window.SKTracking) {
        var eventName = formSource === 'hero'
          ? 'hero_quote_whatsapp_handoff'
          : (formSource === 'popup' ? 'popup_quote_whatsapp_handoff' : 'quotation_whatsapp_handoff');
        window.SKTracking.track(eventName, {
          source: formSource,
          shifting_type: data.shiftingType || 'General Quote',
          page: window.location.pathname
        });
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var forms = document.querySelectorAll('.js-quotation-form');
    Array.prototype.forEach.call(forms, initQuotationForm);
  });
})(window, document);
