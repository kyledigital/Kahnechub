(() => {
  'use strict';

  const grid = document.getElementById('video-grid');
  const dialog = document.getElementById('video-dialog');
  if (!grid || !dialog) return;

  // Let a visitor bookmark a particular programme without adding a history
  // entry for each press. A saved Back entry always wins over the query.
  const filters=[...document.querySelectorAll('#films [data-filter]')];
  const category=new URL(location.href).searchParams.get('films');
  if (!history.state?.kahnecView && category) {
    filters.find(button => button.dataset.filter===category)?.click();
  }
  for(const button of filters) button.addEventListener('click',event=>{
    if (!event.isTrusted) return;
    const url=new URL(location.href);
    if(button.dataset.filter==='all')url.searchParams.delete('films');
    else url.searchParams.set('films',button.dataset.filter);
    url.hash='films';
    history.replaceState(history.state,'',url);
  });

  // The feed link can sit on its own line. Retire the trailing separator.
  const credit = grid.querySelector('#watch-feed')?.previousSibling;
  if (credit?.nodeType === Node.TEXT_NODE) credit.data = credit.data.replace(/\s*·\s*$/, ' ');

  const next = document.createElement('button');
  next.type = 'button';
  next.id = 'next-film';
  next.textContent = 'Play next';
  next.hidden = true;
  dialog.querySelector('.film-foot').prepend(next);
  dialog.querySelector('#video-title').setAttribute('aria-live', 'polite');

  let origin, current, upcoming;
  document.querySelector('#selected-work .project-2')?.addEventListener('click', () => {
    if (dialog.open) dialog.dataset.cut = 'portrait';
  });
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-video]');
    if (!button || !dialog.open) return;
    dialog.dataset.cut = button.id === 'watch-feed' ? 'feed'
      : button.querySelector('.portrait') ? 'portrait' : 'wide';
    origin ||= button;
    current = button;
    // In the pack the visitor can sample another category without losing
    // their place or changing the active filter in the gallery behind it.
    const programme = dialog.dataset.programme;
    const posters = [...grid.querySelectorAll('.film-item')]
      .filter(item => programme ? item.dataset.category === programme : !item.hidden)
      .map(item => item.querySelector('.film'));
    const poster = button.closest('.film-item').querySelector('.film');
    upcoming = posters[(posters.indexOf(poster) + 1) % posters.length];
    next.hidden = posters.length < 2;
    if (!next.hidden) {
      const title = upcoming.closest('article').querySelector('h3').textContent;
      next.title = title;
      next.setAttribute('aria-label', 'Play next, ' + title);
    }
  });

  // Use the same playback handler as a direct poster click. Never advance on
  // the ended event, and let Escape return the visitor to their first poster.
  next.addEventListener('click', () => {
    if (!upcoming) return;
    dialog.querySelector('video')?.pause();
    delete current.dataset.filmSource;
    upcoming.click();
  });
  dialog.addEventListener('close', () => {
    origin?.focus({ preventScroll: true });
    delete dialog.dataset.cut;
    delete dialog.dataset.programme;
    next.hidden = true;
    origin = current = upcoming = null;
  });
})();
