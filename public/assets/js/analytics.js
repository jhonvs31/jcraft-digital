// Google Analytics 4 y etiqueta de Google Ads con aviso de cookies (JCraft Digital).
// - Analytics solo se carga si la persona acepta (se recuerda la elección en el navegador).
// - Mide clics a WhatsApp (whatsapp_click) y intención de contacto (contacto_whatsapp_inicio).
// - No se incluye en el portal de clientes ni en las propuestas privadas (ver Base.astro).
// Va como archivo aparte porque la CSP de vercel.json no permite scripts en línea.
(function () {
  var me = document.currentScript;
  var ID = me && me.getAttribute('data-ga');
  var AW = me && me.getAttribute('data-aw'); // etiqueta de Google Ads (conversiones y remarketing)
  var PRIV = me && me.getAttribute('data-privacy'); // enlace a la política de privacidad (opcional)
  if (!ID) return;
  // v2: el aviso ahora incluye publicidad (Google Ads), así que se vuelve a preguntar a todos.
  var KEY = 'jc-cookies-v2'; // 'si' | 'no'
  var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* sin almacenamiento */ } };
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = function () { if (loaded) gtag.apply(null, arguments); };

  function load() {
    if (loaded) return; loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, { anonymize_ip: true });
    if (AW) gtag('config', AW);
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }
  // También se envía a Vercel Web Analytics (no usa cookies, así que no depende del aviso).
  var va = function (name, params) { try { if (window.va) window.va('event', { name: name, data: params || {} }); } catch (e) { /* sin Vercel */ } };
  var track = function (name, params) { va(name, params); if (loaded) gtag('event', name, params || {}); };
  // Abrir WhatsApp no confirma el envío. La conversión se registra en diag.ts tras la respuesta del servidor.
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    var a = e.target.closest('a[href]');
    if (e.target.closest('[data-diag-open]')) track('diagnostico_inicio', { page_path: location.pathname });
    if (!a) return;
    if (a.closest('[data-lg]')) track('bio_click', { destino: a.hasAttribute('data-diag-open') ? 'diagnostico' : (a.hostname === location.hostname ? a.pathname : a.hostname), page_path: location.pathname });
    var href = a.getAttribute('href') || '';
    if (/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(href)) {
      track('whatsapp_click', { link_url: href.split('?')[0], link_text: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 80), page_path: location.pathname });
    }
  }, true);
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'contactForm') { track('contacto_whatsapp_inicio', { form: 'contacto', servicio: e.target.elements.servicio.value, page_path: location.pathname }); }
  }, true);

  // Aviso de cookies
  function banner(inline) {
    // El aviso ya no va dentro del encabezado: siempre es una barra pequeña fija abajo (plan 2027).
    var slot = null;
    var existing = document.getElementById('jc-cookies');
    if (existing) {
      if (!slot) document.body.appendChild(existing);
      return;
    }
    var box = document.createElement('div');
    box.id = 'jc-cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:90;max-width:520px;margin:0 auto;border-radius:16px;background:#fff;color:#0B1730;border:1px solid #E3E8EF;box-shadow:0 18px 40px -18px rgba(11,23,48,.35);padding:12px 14px;font:13.5px/1.45 "Plus Jakarta Sans Variable","Plus Jakarta Sans",system-ui,sans-serif;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;transform:translateY(24px);opacity:0;transition:transform .5s cubic-bezier(.16,1,.3,1),opacity .5s';
    box.innerHTML =
      '<p style="margin:0;flex:1 1 260px">Usamos cookies de Google Analytics y Google Ads para medir la web y nuestros anuncios. ' + (PRIV ? '<a href="' + PRIV + '" style="color:#0D47A1;text-decoration:underline">Más información</a>' : '') + '</p>' +
      '<div style="display:flex;gap:8px;margin-left:auto">' +
      '<button type="button" data-c="no" style="border-radius:9999px;border:1px solid #D5DCE6;background:#fff;color:#0B1730;padding:7px 14px;font-weight:700;cursor:pointer;font-size:13px">Solo necesarias</button>' +
      '<button type="button" data-c="si" style="border-radius:9999px;border:0;background:#0D47A1;color:#fff;padding:7px 16px;font-weight:800;cursor:pointer;font-size:13px">Aceptar</button></div>';
    (slot || document.body).appendChild(box);
    if (slot) box.setAttribute('role', 'region');
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.style.transform = 'none'; box.style.opacity = '1'; }); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      var v = b.getAttribute('data-c'); set(v);
      if (v === 'si') load();
      box.style.opacity = '0'; box.style.transform = 'translateY(24px)';
      setTimeout(function () { box.remove(); }, 450);
    });
  }
  // Enlace «Preferencias de cookies» del pie de página
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (!t) return; e.preventDefault();
    try { localStorage.removeItem(KEY); } catch (err) { /* sin almacenamiento */ }
    if (loaded) { location.reload(); return; } // para retirar el permiso se recarga sin Analytics
    banner();
  });

  var choice = get();
  if (choice === 'si') load();
  else if (choice !== 'no') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(banner, 900); });
    else setTimeout(banner, 900);
  }
})();
