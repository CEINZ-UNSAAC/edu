/**
 * Auth de sesión (token + usuario) para CEINZ.
 * - Guarda token en sessionStorage (no en repo, no en URL).
 * - Usa CEINZApi.llamar('auth.login'|'auth.me'|'auth.logout').
 */
(function () {
  'use strict';
  var TOKEN_KEY = 'ceinz_token';
  var USER_KEY = 'ceinz_user';

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setSession(token, user) {
    try {
      sessionStorage.setItem(TOKEN_KEY, token || '');
      sessionStorage.setItem(USER_KEY, JSON.stringify(user || null));
    } catch (e) {}
  }
  function clearSession() {
    try { sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(USER_KEY); } catch (e) {}
  }
  function getUser() {
    try { return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
  }

  async function login(username, password) {
    var resp = await window.CEINZApi.llamar('auth.login', { username: username, password: password });
    if (!resp || !resp.ok) {
      var msg = (resp && resp.error && resp.error.message) || 'No se pudo iniciar sesión';
      throw new Error(msg);
    }
    var data = resp.data || {};
    setSession(data.token, data.user);
    return data.user;
  }

  async function logout() {
    var token = getToken();
    try {
      if (token) await window.CEINZApi.llamar('auth.logout', {}, { token: token });
    } catch (e) { /* best-effort */ }
    clearSession();
  }

  function isAppsScript() {
    return typeof google !== 'undefined' && google.script && google.script.run;
  }
  function goLogin() {
    if (isAppsScript()) { window.location.search = '?page=login'; return; }
    location.replace('index.html');
  }
  function goPanel() {
    if (isAppsScript()) { window.location.search = '?page=panel'; return; }
    location.replace('panel.html');
  }

  async function requireSession(opts) {
    opts = opts || {};
    var token = getToken();
    if (!token) {
      if (opts.redirectToLogin !== false) goLogin();
      return null;
    }
    var user = getUser();
    if (user) return user;
    try {
      var resp = await window.CEINZApi.llamar('auth.me', {}, { token: token });
      if (resp && resp.ok && resp.data && resp.data.user) {
        setSession(token, resp.data.user);
        return resp.data.user;
      }
    } catch (e) {}
    clearSession();
    if (opts.redirectToLogin !== false) goLogin();
    return null;
  }

  window.CEINZAuth = { getToken: getToken, getUser: getUser, login: login, logout: logout, requireSession: requireSession, clearSession: clearSession, goLogin: goLogin, goPanel: goPanel, isAppsScript: isAppsScript };
})();
