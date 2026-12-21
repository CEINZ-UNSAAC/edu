/**
 * Auth de sesión (token) contra API Apps Script.
 * Guarda token en sessionStorage. (Sin backend real de sesión en front-apps-script.)
 */
(function () {
  'use strict';

  var KEY_TOKEN = 'ceinz_token';
  var KEY_USER = 'ceinz_user';
  var KEY_CRED = 'ceinz_credencial';

  function getToken() { try { return sessionStorage.getItem(KEY_TOKEN) || ''; } catch (e) { return ''; } }
  function getUser() { try { return JSON.parse(sessionStorage.getItem(KEY_USER) || 'null'); } catch (e) { return null; } }
  function getCredencial() { try { return JSON.parse(sessionStorage.getItem(KEY_CRED) || 'null'); } catch (e) { return null; } }
  function setSession(token, user, credencial) {
    try {
      sessionStorage.setItem(KEY_TOKEN, token || '');
      sessionStorage.setItem(KEY_USER, JSON.stringify(user || null));
      sessionStorage.setItem(KEY_CRED, JSON.stringify(credencial || null));
    } catch (e) {}
  }
  function clearSession() {
    try { sessionStorage.removeItem(KEY_TOKEN); sessionStorage.removeItem(KEY_USER); sessionStorage.removeItem(KEY_CRED); } catch (e) {}
  }

  async function login(username, password) {
    var resp = await window.CEINZApi.llamar('auth.login', { username: username, password: password });
    if (!resp || !resp.ok) {
      var msg = (resp && resp.error && resp.error.message) || 'No se pudo iniciar sesión';
      throw new Error(msg);
    }
    var data = resp.data || {};
    setSession(data.token, data.user, data.credencial || null);
    return { user: data.user, credencial: data.credencial || null };
  }

  async function me() {
    var token = getToken();
    if (!token) return null;
    var resp = await window.CEINZApi.llamar('auth.me', {}, { token: token });
    if (resp && resp.ok && resp.data && resp.data.user) {
      setSession(token, resp.data.user, resp.data.credencial || getCredencial());
      return resp.data.user;
    }
    clearSession();
    return null;
  }

  async function logout() {
    var token = getToken();
    try { if (token) await window.CEINZApi.llamar('auth.logout', {}, { token: token }); } catch (e) {}
    clearSession();
  }

  function goPanel() { window.location.href = 'panel.html'; }
  function goLogin() { window.location.href = 'index.html'; }

  async function requireSession(opts) {
    opts = opts || {};
    var token = getToken();
    if (!token) { if (opts.redirect !== false) goLogin(); return null; }
    var resp = await window.CEINZApi.llamar('auth.me', {}, { token: token }).catch(function (e) { return { _netErr: e }; });
    if (resp && resp.ok && resp.data && resp.data.user) {
      setSession(token, resp.data.user, resp.data.credencial || getCredencial());
      return resp.data.user;
    }
    // Solo cerrar sesión si el backend confirmó que no es válida.
    var code = resp && resp.error && resp.error.code;
    if (code === 'UNAUTHENTICATED') {
      clearSession();
      if (opts.redirect !== false) goLogin();
      return null;
    }
    // Error de red/transitorio: no expulsar; usar usuario local si existe.
    var local = getUser();
    if (local) return local;
    if (opts.redirect !== false) goLogin();
    return null;
  }

  window.CEINZAuth = {
    getToken: getToken, getUser: getUser, getCredencial: getCredencial, login: login, logout: logout, me: me,
    clearSession: clearSession, goPanel: goPanel, goLogin: goLogin, requireSession: requireSession
  };
})();
