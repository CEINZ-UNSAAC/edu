/**
 * Demo auth (solo frontend). NO es autenticación real.
 * Credenciales públicas de demostración para mostrar la UI.
 */
(function () {
  'use strict';
  var USER = 'demo';
  var PASS = 'ceinz-demo';
  var KEY = 'ceinz_demo_auth';

  function isAuthed() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function setAuthed(v) {
    try {
      if (v) sessionStorage.setItem(KEY, '1');
      else sessionStorage.removeItem(KEY);
    } catch (e) { /* ignore */ }
  }

  // Expose minimal API
  window.CEINZDemoAuth = {
    isAuthed: isAuthed,
    logout: function () { setAuthed(false); window.location.href = 'index.html'; },
    requireAuth: function () {
      if (!isAuthed()) {
        window.location.replace('index.html');
        return false;
      }
      return true;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('demoLoginForm');
    var err = document.getElementById('demoLoginError');
    if (!form) return;

    // If already "logged in", go straight to panel
    if (isAuthed()) {
      window.location.replace('panel.html');
      return;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var u = (document.getElementById('demoUser').value || '').trim();
      var p = (document.getElementById('demoPass').value || '');
      if (u === USER && p === PASS) {
        setAuthed(true);
        window.location.href = 'panel.html';
        return;
      }
      if (err) {
        err.textContent = 'Credenciales de demo incorrectas. Usa usuario "demo" y contraseña "ceinz-demo".';
        err.classList.remove('oculto');
      }
    });
  });
})();
