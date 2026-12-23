(function () {
// Demo de restaurante (RestauranteDemo.astro): pestañas, menú del día según el día de la semana,
// categorías y un pedido de ejemplo que muestra cómo llegaría el mensaje a WhatsApp.
// Archivo aparte (no módulo de Astro): Astro mete en línea los scripts pequeños y la CSP los bloquea.
var root = document.querySelector('[data-rd]');
if (root) {
  const tabs = [...root.querySelectorAll('[data-rd-tab]')];
  const show = (id, focus = false) => {
    tabs.forEach((t) => {
      const on = t.dataset.rdTab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = root.querySelector('#' + t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
      if (on && focus) t.focus();
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.rdTab));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      show(next.dataset.rdTab, true);
    });
  });
  root.querySelectorAll('[data-rd-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.rdGo, true); }));

  // Menú del día: abre en el día de hoy en Colombia (domingo → lunes).
  const days = [...root.querySelectorAll('[data-rd-day]')];
  const pickDay = (id) => {
    days.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rdDay) === id)));
    root.querySelectorAll('[data-rd-today]').forEach((d) => { d.hidden = Number(d.dataset.rdToday) !== id; });
  };
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short' }).format(new Date());
  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
  pickDay(today >= 1 ? today : 1);
  days.forEach((b) => b.addEventListener('click', () => pickDay(Number(b.dataset.rdDay))));

  // Categorías
  const cats = [...root.querySelectorAll('[data-rd-cat]')];
  cats.forEach((b) => b.addEventListener('click', () => {
    cats.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    root.querySelectorAll('[data-rd-item]').forEach((it) => { it.hidden = it.dataset.rdItem !== b.dataset.rdCat; });
  }));

  // Pedido de ejemplo
  const cart = new Map();
  const cop = (n) => '$' + n.toLocaleString('es-CO');
  const btn = root.querySelector('[data-rd-cart]');
  const count = root.querySelector('[data-rd-count]');
  const total = root.querySelector('[data-rd-total]');
  const wa = root.querySelector('[data-rd-wa]');
  const msg = root.querySelector('[data-rd-msg]');
  const sum = () => [...cart.values()].reduce((s, x) => s + x.price * x.qty, 0);
  const refresh = () => {
    const n = [...cart.values()].reduce((s, x) => s + x.qty, 0);
    count.textContent = String(n);
    total.textContent = cop(sum());
    btn.disabled = n === 0;
  };
  root.querySelectorAll('[data-rd-add]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.rdAdd;
    const cur = cart.get(id) ?? { name: b.dataset.name, price: Number(b.dataset.price), qty: 0 };
    cur.qty += 1; cart.set(id, cur); refresh();
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }));
  btn.addEventListener('click', () => {
    const lines = [...cart.values()].map((x) => `• ${x.qty} × ${x.name} — ${cop(x.price * x.qty)}`);
    msg.textContent = `Hola Casa Tamarindo, quiero pedir:\n${lines.join('\n')}\n\nTotal: ${cop(sum())}\nPara recoger a las 12:30.`;
    wa.hidden = false;
  });
  root.querySelector('[data-rd-back]').addEventListener('click', () => { wa.hidden = true; });

  // Antes y después: la barra mueve el corte entre el post de antes y el de JCraft.
  root.querySelectorAll('.ba-range').forEach(function (r) {
    var fig = r.closest('.pz');
    var set = function () { fig.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  });
}
})();
