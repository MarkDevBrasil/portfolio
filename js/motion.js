import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

function addProjectParallax(signal) {
  const grid = document.querySelector('.project-grid');
  let activeArt;

  function reset() {
    activeArt?.style.removeProperty('--art-x');
    activeArt?.style.removeProperty('--art-y');
    activeArt = undefined;
  }

  grid.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target.closest('.project');
    const art = card?.querySelector('.project-art');
    if (activeArt !== art) reset();
    if (!art) return;

    activeArt = art;
    const { left, top, width, height } = card.getBoundingClientRect();
    art.style.setProperty('--art-x', `${((event.clientX - left) / width - .5) * 18}px`);
    art.style.setProperty('--art-y', `${((event.clientY - top) / height - .5) * 12}px`);
  }, { passive: true, signal });
  grid.addEventListener('pointerleave', reset, { signal });
  signal.addEventListener('abort', reset, { once: true });
}

export function startMotion(signal, onProgress) {
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer) {
    const lenis = new Lenis({ autoRaf: true, lerp: .13 });
    lenis.on('scroll', ScrollTrigger.update);
    document.addEventListener('click', event => {
      if (event.target.closest('a[href^="#"]')) lenis.reset();
    }, { capture: true, signal });
    signal.addEventListener('abort', () => lenis.destroy(), { once: true });
    addProjectParallax(signal);
  }

  const motion = gsap.context(() => {
    const update = ({ progress }) => onProgress(progress);
    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      onUpdate: update,
      onRefresh: update,
    });

    for (const heading of document.querySelectorAll('.section-heading, .about-grid, .contact-grid')) {
      gsap.fromTo(heading, { y: 14 }, {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: heading,
          start: 'clamp(top 99%)',
          end: 'clamp(top 78%)',
          scrub: .35,
        },
      });
    }
  });

  let refreshFrame;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  observer.observe(document.querySelector('#main'));
  observer.observe(document.querySelector('.header'));

  signal.addEventListener('abort', () => {
    observer.disconnect();
    cancelAnimationFrame(refreshFrame);
    motion.revert();
  }, { once: true });
}
