import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const home = document.querySelector<HTMLElement>('[data-home]')!;
const stage = home.querySelector<HTMLElement>('.jc-hero')!;
const motion = gsap.matchMedia();

// El botón flotante se reserva para el resto de la página.
new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('inside-hero', entry.isIntersecting);
}).observe(stage);
new ResizeObserver(() => ScrollTrigger.refresh()).observe(home);

motion.add('(prefers-reduced-motion: no-preference)', () => {
  ScrollTrigger.create({trigger:'.portraits',start:'top 94%',once:true,
    onEnter: () => stage.querySelector('.portraits')?.classList.add('entered')});
  const steps = gsap.utils.toArray<HTMLElement>('.step', home);
  const scenes = gsap.utils.toArray<HTMLElement>('.scene', home);
  const cards = gsap.utils.toArray<HTMLElement>('.story-list li', home);
  const select = (index: number) => {
    scenes.forEach((scene, i) => scene.classList.toggle('current', i === index));
    cards.forEach((card, i) => card.classList.toggle('current', i === index));
  };
  select(0);
  cards.forEach((card, i) => {
    ScrollTrigger.create({trigger: card, start: 'top 58%', onEnter: () => select(i),
      onLeaveBack: () => select(Math.max(0,i-1))});
  });

  const art = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('draw');
      art.unobserve(entry.target);
    }
  }, {threshold: 0.4});
  home.querySelectorAll('article .home-art, .story-list .home-art').forEach(icon => art.observe(icon));

  // Cada tramo termina en el siguiente nodo, incluso con textos de distinta altura.
  const path = gsap.timeline({scrollTrigger: {
    trigger: '.process', start: 'top 80%', scrub: 0.2,
    end: () => matchMedia('(min-width: 1024px)').matches ? 'top 38%' : 'bottom 65%',
  }});
  steps.forEach((step,i) => {
    path.fromTo(step.querySelector('.node'), {backgroundColor:'#e1eff6',scale:0.91},
      {backgroundColor:'#29dcf0',scale:1,duration:0.24},i);
    path.fromTo(step.querySelector('.home-art'),{opacity:0,y:6},{opacity:1,y:0,duration:0.36},i);
    if (i < steps.length-1) path.fromTo(step,{'--progress':0},{'--progress':1,duration:1,ease:'none'},i);
  });
  gsap.fromTo('.home-contact section > div',{'--light':'0%'},{'--light':'78%',
    scrollTrigger:{trigger:'.home-contact',start:'top 90%',end:'center 55%',scrub:0.4}});
  return () => art.disconnect();
});

motion.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
  const move = gsap.utils.toArray<HTMLElement>('.bubble-ring',stage).map((el,i) => {
    const x = gsap.quickTo(el,'x',{duration:0.6,ease:'power3.out'});
    const y = gsap.quickTo(el,'y',{duration:0.6,ease:'power3.out'});
    return (dx:number,dy:number) => {
      x(dx*(i ? -11 : 15)); y(dy*(i ? -10 : 12));
      el.style.setProperty('--reflection', (30+dx*20)+'%');
    };
  });
  const track = (e:PointerEvent) => {
    const box=stage.getBoundingClientRect();
    move.forEach(fn=>fn((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5));
  };
  const reset = () => move.forEach(fn=>fn(0,0));
  stage.addEventListener('pointermove',track);
  stage.addEventListener('pointerleave',reset);
  return () => {
    stage.removeEventListener('pointermove',track);
    stage.removeEventListener('pointerleave',reset);
  };
});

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
home.querySelectorAll<HTMLVideoElement>('video[data-src]').forEach(video => {
  const card = video.closest('a')!;
  card.addEventListener('pointerenter',e => { if (e.pointerType==='mouse') preview(video); });
  card.addEventListener('focus',() => { if (card.matches(':focus-visible')) preview(video); });
  const leave = () => { if (playing === video) stop(); };
  card.addEventListener('pointerleave',e => { if (e.pointerType==='mouse') leave(); });
  card.addEventListener('blur',leave);
  video.addEventListener('ended',leave);
  watch.observe(video);
});
document.addEventListener('visibilitychange',stop);
reduced.addEventListener('change',stop);
