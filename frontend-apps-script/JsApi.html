/**
 * Adaptador de API CEINZ (contrato: { v:1, action, token?, payload? }).
 * Respuesta esperada: { ok, data?, error?, meta? } (alineado a Core).
 *
 * Modos:
 * - En HtmlService de Apps Script: si existe google.script.run, se usa run.api(request) con Promesa.
 * - Si no, y hay window.CEINZ_CONFIG.apiUrl, se hace POST JSON (text/plain) como en EXPOBIO.
 * - Si no hay ninguno, las llamadas rechazan con error claro (la UI puede usar modo mock).
 */
(function () {
  'use strict';

  function cfg() {
    return window.CEINZ_CONFIG || {};
  }

  function obtenerToken() {
    try {
      return sessionStorage.getItem('ceinz_token') || '';
    } catch (e) {
      return '';
    }
  }

  function normalizarRespuesta(resp) {
    if (resp && typeof resp === 'object') return resp;
    return { ok: false, error: { code: 'INTERNAL', message: 'Respuesta no válida del servidor' } };
  }

  /**
   * @param {string} action ej. 'core.ping' (módulo Materiales aún no definido en backend)
   * @param {object} [payload]
   * @param {{ token?: string }} [opts]
   * @returns {Promise<object>}
   */
  function llamarApi(action, payload, opts) {
    var token = (opts && typeof opts.token === 'string') ? opts.token : obtenerToken();
    var request = { v: 1, action: action };
    if (token) request.token = token;
    if (payload !== undefined && payload !== null) request.payload = payload;

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      return new Promise(function (resolve, reject) {
        try {
          google.script.run
            .withSuccessHandler(function (r) { resolve(normalizarRespuesta(r)); })
            .withFailureHandler(function (err) {
              reject(new Error((err && err.message) ? err.message : 'Error en google.script.run'));
            })
            .api(request);
        } catch (e) {
          reject(e);
        }
      });
    }

    var url = cfg().apiUrl;
    if (!url) {
      return Promise.reject(new Error('No hay backend configurado: define google.script.run (HtmlService) o CEINZ_CONFIG.apiUrl.'));
    }

    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(request)
    }).then(function (res) {
      if (!res.ok) throw new Error('Error de red: ' + res.status);
      return res.json();
    }).then(normalizarRespuesta);
  }

  window.CEINZApi = {
    llamar: llamarApi
  };
})();
