// Movimiento del sitio: scroll suave (Lenis) + animaciones al hacer scroll (GSAP ScrollTrigger).
// Si el usuario prefiere menos movimiento, todo queda visible y estático.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { WA_NUMBER } from '../lib/url';

gsap.registerPlugin(ScrollTrigger);
const main = document.querySelector('main');
if (main) new ResizeObserver(() => ScrollTrigger.refresh()).observe(main);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Cabecera: al bajar se vuelve una cápsula flotante de vidrio con barra de progreso (siempre visible).
const header = document.querySelector<HTMLElement>('[data-header]');
const progress = header?.querySelector<HTMLElement>('[data-hdr-progress]');
const onScroll = () => {
  const y = window.scrollY;
  header?.classList.toggle('is-scrolled', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
};
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Píldora que sigue al enlace bajo el cursor y vuelve a la página actual
const hdrNav = header?.querySelector<HTMLElement>('[data-hdr-nav]');
const pill = hdrNav?.querySelector<HTMLElement>('[data-hdr-pill]');
const pillTo = (el: HTMLElement | null) => {
  if (!pill) return;
  if (!el) { pill.style.opacity = '0'; return; }
  pill.style.opacity = '1'; pill.style.width = `${el.offsetWidth}px`; pill.style.transform = `translateX(${el.offsetLeft}px)`;
  pill.classList.toggle('is-current', el.getAttribute('aria-current') === 'page');
};
const currentLink = () => hdrNav?.querySelector<HTMLElement>('[aria-current="page"]') ?? null;
hdrNav?.querySelectorAll<HTMLElement>('.hdr-link').forEach((a) => { a.addEventListener('mouseenter', () => pillTo(a)); a.addEventListener('focus', () => pillTo(a)); });
hdrNav?.addEventListener('mouseleave', () => pillTo(currentLink()));
if (pill) { pillTo(currentLink()); document.fonts?.ready.then(() => pillTo(currentLink())); window.addEventListener('resize', () => pillTo(currentLink())); }

// ── Menú móvil: círculo que se expande desde el botón + enlaces escalonados (y al revés al cerrar)
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-menu]');
const menuLinks = menu ? [...menu.querySelectorAll<HTMLElement>('[data-menu-link]')] : [];
const [barA, barB] = toggle ? [...toggle.querySelectorAll<HTMLElement>('[data-bar]')] : [];
let menuTl: gsap.core.Timeline | null = null;
const setMenu = (open: boolean) => {
  if (!toggle || !menu) return;
  toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  document.body.classList.toggle('overflow-hidden', open);
  // Las dos barras se cruzan en una X
  barA?.classList.toggle('-translate-y-1', !open); barA?.classList.toggle('rotate-45', open);
  barB?.classList.toggle('translate-y-1', !open); barB?.classList.toggle('-rotate-45', open);
  menuTl?.kill();
  if (reduce) { menu.hidden = !open; menu.style.clipPath = open ? 'none' : ''; return; }
  const r = toggle.getBoundingClientRect(); const at = `at ${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  const full = `circle(${Math.hypot(window.innerWidth, window.innerHeight) * 1.1}px ${at})`; const zero = `circle(0px ${at})`;
  if (open) {
    menu.hidden = false;
    menuTl = gsap.timeline()
      .fromTo(menu, { clipPath: zero }, { clipPath: full, duration: 0.75, ease: 'expo.inOut' })
      .fromTo(menuLinks, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, '-=0.35');
  } else {
    menuTl = gsap.timeline({ onComplete: () => { menu.hidden = true; } })
      .to([...menuLinks].reverse(), { y: -40, opacity: 0, duration: 0.3, ease: 'power2.in', stagger: 0.035 })
      .to(menu, { clipPath: zero, duration: 0.55, ease: 'expo.inOut' }, '-=0.1');
  }
};
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });

// ── Filtros (portafolio y blog)
document.querySelectorAll<HTMLElement>('[data-filters]').forEach((group) => {
  const scope = document.querySelector(group.dataset.filters!);
  group.querySelectorAll<HTMLButtonElement>('button[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter;
    const shown: HTMLElement[] = [];
    scope?.querySelectorAll<HTMLElement>('[data-cat]').forEach((el) => {
      el.hidden = !(f === 'all' || (el.dataset.cat ?? '').split(' ').includes(f!));
      if (!el.hidden) shown.push(el);
    });
    moveInd();
    const count = document.querySelector('[data-pf-count]'); if (count) count.textContent = String(shown.length);
    ScrollTrigger.refresh();
    if (!reduce) gsap.fromTo(shown.filter(el => el.getBoundingClientRect().top < innerHeight),
      { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out', stagger: 0.045, overwrite: 'auto' });
    ScrollTrigger.refresh();
  }));
  // Indicador que se desliza bajo el botón activo (control segmentado del portafolio)
  const ind = group.querySelector<HTMLElement>('.seg-ind');
  function moveInd() {
    const on = group.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (!ind || !on) return;
    ind.style.width = `${on.offsetWidth}px`; ind.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  if (ind) { moveInd(); window.addEventListener('resize', moveInd); document.fonts?.ready.then(moveInd); }
});

// ── Enlaces (bio de Instagram): vidrio líquido que sigue el dedo / el mouse
if (document.querySelector('[data-lg]')) import('./liquid-glass').then((m) => m.initLiquidGlass(reduce));

// ── Test «¿Qué necesita tu negocio?»
// ── Diagnóstico digital gratis (aviso flotante + formulario)
if (document.querySelector('[data-dg-dialog]')) import('./diag').then((m) => m.initDiag(gsap, reduce));

const quizPage = document.querySelector<HTMLElement>('[data-quiz]');
if (quizPage) import('./quiz').then((m) => m.initQuiz(gsap, reduce, quizPage));
// Botones y enlaces con data-quiz-open abren el test en una ventana emergente (el código se carga solo al tocarlos)
document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest('[data-quiz-open]');
  if (!t || !document.querySelector('[data-quiz-dialog]')) return;
  e.preventDefault();
  import('./quiz').then((m) => m.openQuizModal(gsap, reduce));
});

// ── Portafolio: pop-up de cada caso (solo en la página de portafolio)
if (document.querySelector('[data-case-open]')) import('./portfolio').then((m) => m.initPortfolio(gsap, reduce));

// ── Formulario de contacto → WhatsApp con el mensaje ya escrito (sitio estático, sin servidor)
const form = document.querySelector<HTMLFormElement>('#contactForm');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const d = new FormData(form);
  const line = (k: string, v: FormDataEntryValue | null) => (v ? `${k}: ${v}\n` : '');
  const msg = `Hola JCraft, quiero una consulta gratuita.\n\n${line('Nombre', d.get('nombre'))}${line('Negocio', d.get('empresa'))}${line('Correo', d.get('correo'))}${line('Teléfono', d.get('telefono'))}${line('Servicio', d.get('servicio'))}${line('Presupuesto', d.get('presupuesto'))}\n${d.get('mensaje') ?? ''}`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  const ok = document.querySelector<HTMLElement>('[data-form-ok]');
  if (ok) ok.hidden = false;
});

// ── Contadores
const runCounter = (el: HTMLElement) => {
  const to = Number(el.dataset.count); const suf = el.dataset.suffix ?? '';
  if (reduce) { el.textContent = to + suf; return; }
  const o = { v: 0 };
  gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } });
};

if (reduce) {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach(runCounter);
} else {
  // Scroll suave sincronizado con ScrollTrigger
  // Suavizado ligero: responde rápido a la rueda y deja el táctil nativo.
  const lenis = new Lenis({ lerp: 0.18, wheelMultiplier: 1.15, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([href="#"])').forEach((a) => a.addEventListener('click', (e) => {
    const t = document.getElementById(a.hash.slice(1)); if (t) { e.preventDefault(); lenis.scrollTo(t as HTMLElement, { offset: -90 }); }
  }));

  // Titulares: palabras que suben desde una máscara
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    gsap.fromTo(el.querySelectorAll('.w > span'), { y: 0, yPercent: 105 }, { yPercent: 0, duration: 0.58, ease: 'expo.out',
      stagger: { amount: el.closest('.home-contact') ? 0.36 : 0.18 },
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // Cada tarjeta se anima al entrar, incluso en listas largas de una columna.
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const group = el.closest('[data-stagger]');
    const delay = group && matchMedia('(min-width: 1024px)').matches
      ? (Array.from(group.children).indexOf(el) % 3) * 0.065 : 0;
    gsap.to(el, { opacity: 1, y: 0, delay, duration: 0.44, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 98%', once: true } });
  });
  const art = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('draw');
      art.unobserve(entry.target);
    }
  }, {threshold: 0.35});
  document.querySelectorAll('.home-art:not(.scene *, .process *)').forEach(icon => art.observe(icon));
  document.querySelectorAll<HTMLElement>('.home-contact section > div').forEach(panel => {
    gsap.fromTo(panel,{'--light':'0%'},{'--light':'78%',
      scrollTrigger:{trigger:panel,start:'top 95%',end:'center 55%',scrub:0.4}});
  });
  document.querySelectorAll<HTMLElement>('.prose-jc h2, .prose-jc h3').forEach(h => {
    ScrollTrigger.create({ trigger:h, start:'top 88%', once:true, onEnter:()=>h.classList.add('reading') });
  });
  document.querySelectorAll<HTMLElement>('[data-journey]').forEach(row => {
    gsap.fromTo(row,{'--progress':0},{'--progress':1,ease:'none',
      scrollTrigger:{trigger:row,start:'top 85%',end:()=>matchMedia('(min-width:1024px)').matches?'top 42%':'bottom 60%',scrub:0.2}});
  });

  // Parallax suave de luces y fotos
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    if (matchMedia('(max-width: 767px)').matches) return;
    gsap.to(el, { y: Number(el.dataset.parallax), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Foto del hero: se abre como una cortina
  document.querySelectorAll<HTMLElement>('[data-curtain]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(18% 12% 18% 12% round 32px)', scale: 1.08 }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', scale: 1, duration: 0.85, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 93%', once: true } });
  });

  // Contadores al entrar en pantalla
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => runCounter(el) }));

  // Proceso: la línea se dibuja con el scroll
  document.querySelectorAll<HTMLElement>('[data-line]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: 'none', transformOrigin: 'left center', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 40%', scrub: true } });
  });

  // Botones magnéticos (solo con ratón)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.21, ease: 'power3' }); const yTo = gsap.quickTo(el, 'y', { duration: 0.21, ease: 'power3' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.08); yTo((e.clientY - r.top - r.height / 2) * 0.16); });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    // Tarjetas con inclinación 3D sutil
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - 0.5; const py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(el, { rotateY: px * 8, rotateX: -py * 8, transformPerspective: 900, overwrite: 'auto', duration: 0.5, ease: 'power2.out' }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'expo.out' }));
    });
  }
}
