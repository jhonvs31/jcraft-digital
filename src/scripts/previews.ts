// Un solo clip a la vez. El enlace al caso sigue funcionando si falla el video.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(hover: none)');
const saveData = (navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData;
let playing: HTMLVideoElement | undefined;
function stop() {
  playing?.pause();
  playing?.classList.remove('playing');
  playing = undefined;
}
function preview(video: HTMLVideoElement) {
  if (reduced.matches || saveData || playing === video || document.hidden) return;
  stop();
  playing = video;
  video.muted = true;
  if (!video.src) video.src = video.dataset.src!;
  video.currentTime = 0;
  video.play().then(() => {
    if (playing === video) video.classList.add('playing');
  }).catch(() => { if (playing === video) stop(); });
}
const watch = new IntersectionObserver(entries => {
  for (const {target,intersectionRatio} of entries) {
    const video = target as HTMLVideoElement;
    if (intersectionRatio < 0.35 && playing === video) stop();
    if (touch.matches && intersectionRatio >= 0.85) preview(video);
  }
},{threshold:[0,0.35,0.85]});
document.querySelectorAll<HTMLVideoElement>('video[data-src]').forEach(video => {
  const card = video.closest<HTMLElement>('a, [data-case-card]')!;
  card.addEventListener('pointerenter',e => { if (e.pointerType==='mouse') preview(video); });
  card.addEventListener('focusin',e => { if ((e.target as Element).matches(':focus-visible')) preview(video); });
  const leave = () => { if (playing === video) stop(); };
  card.addEventListener('pointerleave',e => { if (e.pointerType==='mouse') leave(); });
  card.addEventListener('focusout',leave);
  video.addEventListener('ended',leave);
  watch.observe(video);
});
document.addEventListener('visibilitychange',stop);
reduced.addEventListener('change',stop);
window.addEventListener('case:open', stop);
