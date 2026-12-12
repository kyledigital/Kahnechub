(() => {
  const trigger = document.querySelector('[data-project-film], .founder-film-link');
  const dialog = document.getElementById(trigger?.dataset.projectFilm || 'founder-film-player');
  if (!trigger || !dialog) return;

  if (typeof dialog.showModal !== 'function') return;

  const player = dialog.querySelector('video');
  const error = dialog.querySelector('.founder-film-error');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', dialog.id);

  trigger.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    error.hidden = true;
    dialog.showModal();
    if (!player.hasAttribute('poster')) player.poster = 'assets/video-review/signal-800.webp';
    player.src = trigger.href;
    player.play().catch(() => { /* Native controls also support manual playback. */ });
  });

  player.addEventListener('error', () => {
    if (dialog.open && player.hasAttribute('src')) error.hidden = false;
  });

  window.addEventListener('pagehide', () => { if (dialog.open) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    player.pause();
    player.removeAttribute('src');
    player.load();
    trigger.focus({ preventScroll: true });
  });
})();
