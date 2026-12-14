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
