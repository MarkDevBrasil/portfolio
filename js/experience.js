const checkpoints = { poster: 20, module: 35, frame: 45 };

function createIntro() {
  const root = document.documentElement;
  if (root.dataset.intro !== 'loading') return { complete() {}, skip() {} };

  const overlay = document.querySelector('.preloader');
  const label = overlay.querySelector('.preloader-value');
  const bar = overlay.querySelector('.preloader-track > span');
  const events = new AbortController();
  const completed = new Set();
  let target = 0;
  let progress = 0;
  let frame;
  let lastTime = performance.now();

  function skip() {
    events.abort();
    cancelAnimationFrame(frame);
    delete root.dataset.intro;
  }

  function tick(time) {
    if (root.dataset.intro !== 'loading') {
      skip();
      return;
    }
    const elapsed = Math.max(0, time - lastTime);
    lastTime = time;
    progress += (target - progress) * (1 - Math.exp(-elapsed / 68));
    const value = target === 100 && progress >= 99.5 ? 100 : Math.floor(progress);
    label.textContent = String(value).padStart(2, '0') + '%';
    bar.style.transform = `scaleX(${value / 100})`;

    if (value === 100) {
      root.dataset.intro = 'leaving';
      overlay.addEventListener('transitionend', skip, { once: true, signal: events.signal });
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  for (const type of ['pointerdown', 'keydown', 'scroll', 'visibilitychange']) {
    window.addEventListener(type, skip, { capture: true, passive: true, signal: events.signal });
  }
  frame = requestAnimationFrame(tick);

  return {
    complete(name) {
      if (completed.has(name)) return;
      completed.add(name);
      target += checkpoints[name];
    },
    skip,
  };
}

export function initExperience() {
  const host = document.querySelector('#portfolio-scene-3d');
  const panel = host.closest('.schematic');
  const poster = panel.querySelector('.schematic-poster');
  const intro = createIntro();
  let run;

  poster.decode().catch(() => {}).then(() => intro.complete('poster'));

  function sync() {
    const enabled = document.documentElement.dataset.effects === 'on' && !navigator.connection?.saveData;
    if (!enabled) {
      run?.abort();
      run = undefined;
      intro.skip();
      return;
    }
    if (run) return;

    run = new AbortController();
    const { signal } = run;
    let scene;
    let scrollProgress = 0;

    const nearViewport = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      nearViewport.disconnect();

      import('./scene-3d.jsx').then(module => {
        if (signal.aborted) return;
        intro.complete('module');
        return module.mountScene({
          host,
          panel,
          signal,
          scrollProgress,
          onSettled: () => intro.complete('frame'),
        }).then(handle => {
          scene = handle;
          scene?.setScroll(scrollProgress);
        });
      }).catch(() => {
        if (signal.aborted) return;
        intro.complete('module');
        intro.complete('frame');
      });
    }, { rootMargin: '160px 0px' });

    signal.addEventListener('abort', () => nearViewport.disconnect(), { once: true });
    nearViewport.observe(panel);

    import('./motion.js').then(({ startMotion }) => {
      if (signal.aborted) return;
      startMotion(signal, progress => {
        scrollProgress = progress;
        scene?.setScroll(progress);
      });
    }).catch(() => {});
  }

  document.addEventListener('portfolio:effects', sync);
  navigator.connection?.addEventListener('change', sync);
  sync();
}
