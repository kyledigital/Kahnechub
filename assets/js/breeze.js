(() => {
  'use strict';
  if (!window.IntersectionObserver || !CSS.supports('container-type: size')) return;

  // The Work page shares the studio's pause setting even though it has no
  // canvas field of its own. Re-read the setting on a Back navigation.
  if (!document.querySelector('[data-background-toggle]')) {
    const restoreMotion = () => {
      try {
        document.documentElement.dataset.backgroundMotion =
          sessionStorage.getItem('kahnecField') === 'paused' ? 'paused' : 'running';
      } catch { /* Optional preference. CSS still respects reduced motion. */ }
    };
    restoreMotion();
    window.addEventListener('pageshow', restoreMotion);
  }

  // Crop a small window into the original image, with the pin at its centre.
  // An SVG viewport keeps the crop in source coordinates at all pixel ratios.
  const wheels = new Set();
  const sync = () => {
    for (const wheel of wheels) {
      wheel.classList.toggle('is-visible', !document.hidden && wheel.hasAttribute('data-in-view'));
    }
  };
  const watch = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) target.toggleAttribute('data-in-view', isIntersecting);
    sync();
  });
  function mount(parent, source, x, y) {
    const frame = document.createElement('span');
    frame.setAttribute('aria-hidden', 'true');
    frame.className = 'breeze';
    const wheel = document.createElement('span');
    wheel.className = 'breeze-wheel';
    wheel.style.setProperty('--x', x);
    wheel.style.setProperty('--y', y);
    const ns = 'http://www.w3.org/2000/svg';
    const crop = document.createElementNS(ns, 'svg');
    crop.setAttribute('viewBox', [x, y, 184, 184].join(' '));
    const photo = document.createElementNS(ns, 'image');
    photo.setAttribute('width', '1672');
    photo.setAttribute('height', '941');
    photo.setAttribute('href', source);
    crop.append(photo);
    wheel.append(crop);
    frame.append(wheel);
    parent.append(frame);
    wheels.add(wheel);
    watch.observe(wheel);
  }
  document.querySelectorAll('.camp-open .camp-cover').forEach(cover => {
    const ready = () => mount(cover.parentElement, cover.src, 1484, 218);
    if (cover.complete && cover.naturalWidth) ready();
    else cover.addEventListener('load', ready, { once: true });
  });
  // The reader is built on first open. Stop observing once the table exists.
  const observeReader = new MutationObserver(() => {
    const reader = document.getElementById('trail-reader');
    if (!reader) return;
    observeReader.disconnect();
    mount(reader, 'assets/images/trail/table.webp', 1422, 714);
  });
  observeReader.observe(document.body, { childList: true });
  document.addEventListener('visibilitychange', sync);
})();
