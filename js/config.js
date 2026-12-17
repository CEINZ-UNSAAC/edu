/**
 * Configuración del frontend CEINZ Educación (público).
 * - Si la app corre dentro de Apps Script (HtmlService), suele usarse google.script.run (no requiere apiUrl).
 * - Si se sirve por separado y existe una Web App, se puede definir apiUrl (POST JSON texto/plano al estilo del contrato api(request)).
 * Nunca poner secretos aquí.
 */
window.CEINZ_CONFIG = Object.assign(
  {
    // Ejemplo: 'https://script.google.com/macros/s/AKfy.../exec'
    apiUrl: 'https://script.google.com/macros/s/AKfycbyk_VGpNYBjvNd7rp1l_4Rx04hQIEYHQEJdgfrLWk32iEf5kSPm5nqJnIPbK47BMZmU3w/exec',
    // 'mock' = datos simulados (UI). 'real' = intenta llamar backend (requiere google.script.run o apiUrl configurado).
    materialesDataMode: 'mock'
  },
  window.CEINZ_CONFIG || {}
);
