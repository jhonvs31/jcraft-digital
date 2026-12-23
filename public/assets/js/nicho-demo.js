// Ejemplos por nicho (NichoShowcase.astro): pestañas, barra de antes y después
// y la herramienta que arma el mensaje de WhatsApp a partir de las opciones elegidas.
// Archivo aparte porque la CSP de vercel.json no permite scripts en línea.
(function () {
  document.querySelectorAll('[data-nd]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-nd-tab]'));
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        show(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
      });
    });
    root.querySelectorAll('[data-nd-go]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); show(tabs[tabs.length - 1], true); });
    });

    root.querySelectorAll('.ba-range').forEach(function (r) {
      var fig = r.closest('.nd-pz');
      var set = function () { fig.style.setProperty('--pos', r.value + '%'); };
      r.addEventListener('input', set); set();
    });

    var tool = root.querySelector('[data-nd-tool]');
    if (!tool) return;
    var msg = tool.querySelector('[data-nd-msg]');
    function render() {
      var text = tool.getAttribute('data-template');
      tool.querySelectorAll('.t-step').forEach(function (st) {
        var on = st.querySelector('[aria-pressed="true"]');
        text = text.split('{' + st.getAttribute('data-key') + '}').join(on ? on.getAttribute('data-v') : '');
      });
      msg.textContent = text;
    }
    tool.querySelectorAll('.t-opts').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render();
      });
    });
    render();
  });
})();
