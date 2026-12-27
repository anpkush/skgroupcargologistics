/**
 * SK Group Cargo Logistics — Quotation Form Validation & WhatsApp Message Builder
 */
(function (window, document) {
  'use strict';

  var WHATSAPP_NUMBER = '917470918225';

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
        errorMsg = 'Please enter a valid email address or leave this optional field blank.';
      }
    } else if (name === 'shiftingDate' && value) {
      var today = formatTodayISO();
      if (value < today) {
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
      'Mobile: ' + data.mobile,
      'Email: ' + (data.email || 'Not provided'),
      'Shifting Type: ' + data.shiftingType,
      'Pickup Location: ' + data.pickupLocation,
      'Drop Location: ' + data.dropLocation,
      'Shifting Date: ' + formatDisplayDate(data.shiftingDate),
      'Additional Requirements: ' + (data.requirements || 'None'),
      'Please share the estimated quotation.'
    ];
    return lines.join('\n');
  }

  function initQuotationForm(form) {
    var dateInput = form.querySelector('input[name="shiftingDate"]');
    if (dateInput) {
      dateInput.setAttribute('min', formatTodayISO());
    }

    // Pre-select Shifting Type if ?service=... is supplied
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
        // Ignore malformed URL query parameters
      }
    }

    var trackedStart = false;
    var fields = form.querySelectorAll('input, select, textarea');
    Array.prototype.forEach.call(fields, function (field) {
      field.addEventListener('focus', function () {
        if (!trackedStart && window.SKTracking) {
          trackedStart = true;
          window.SKTracking.track('quotation_form_start', { page: window.location.pathname });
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

      var data = {
        fullName: form.querySelector('[name="fullName"]').value.trim(),
        mobile: form.querySelector('[name="mobile"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        shiftingType: form.querySelector('[name="shiftingType"]').value.trim(),
        pickupLocation: form.querySelector('[name="pickupLocation"]').value.trim(),
        dropLocation: form.querySelector('[name="dropLocation"]').value.trim(),
        shiftingDate: form.querySelector('[name="shiftingDate"]').value.trim(),
        requirements: form.querySelector('[name="requirements"]').value.trim()
      };

      var message = buildWhatsAppMessage(data);
      var waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      var container = form.closest('.quotation-form-pane') || form.parentElement;
      var handoffBox = container.querySelector('.whatsapp-handoff-box');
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

      if (window.SKTracking) {
        window.SKTracking.track('quotation_whatsapp_handoff', {
          shifting_type: data.shiftingType,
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
