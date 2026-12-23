// Clips de vista previa de los casos (CasePreview.astro). Un solo clip a la vez; el enlace al caso sigue funcionando si falla el video.
// Archivo aparte: Astro metía en línea src/scripts/previews.ts y la CSP de vercel.json lo bloqueaba.
(function () {
  if (window.__jcPreviews) return; window.__jcPreviews = true; // CasePreview se repite: correr una sola vez
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var touch = matchMedia('(hover: none)');
  var saveData = navigator.connection && navigator.connection.saveData;
  var playing;
  function stop() { if (playing) { playing.pause(); playing.classList.remove('playing'); } playing = undefined; }
  function preview(video) {
    if (reduced.matches || saveData || playing === video || document.hidden) return;
    stop(); playing = video; video.muted = true;
    if (!video.src) video.src = video.dataset.src;
    video.currentTime = 0;
    video.play().then(function () { if (playing === video) video.classList.add('playing'); }).catch(function () { if (playing === video) stop(); });
  }
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var video = en.target;
      if (en.intersectionRatio < 0.35 && playing === video) stop();
      if (touch.matches && en.intersectionRatio >= 0.85) preview(video);
    });
  }, { threshold: [0, 0.35, 0.85] });
  function init() {
    document.querySelectorAll('video[data-src]').forEach(function (video) {
      var card = video.closest('a, [data-case-card]'); if (!card) return;
      card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') preview(video); });
      card.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) preview(video); });
      var leave = function () { if (playing === video) stop(); };
      card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') leave(); });
      card.addEventListener('focusout', leave);
      video.addEventListener('ended', leave);
      watch.observe(video);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('visibilitychange', stop);
  reduced.addEventListener('change', stop);
  window.addEventListener('case:open', stop);
})();
