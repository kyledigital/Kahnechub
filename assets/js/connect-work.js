(() => {
  'use strict';
  // The existing tab controller handles #proof-websites and #ai-video.
  // Other project links can also arrive while their panel is hidden.
  function revealProject() {
    const target = document.getElementById(location.hash.slice(1));
    const panel = target?.closest('.proof-panel');
    if (panel?.hidden) document.getElementById(panel.getAttribute('aria-labelledby'))?.click();
  }
  revealProject();
  window.addEventListener('hashchange', revealProject);

  // The original social posts remain linked even if the local preview fails.
  const dialog = document.querySelector('.reel-player');
  if (!dialog?.showModal) return;
  const video = dialog.querySelector('video');
  const error = dialog.querySelector('[role=status]');
  const title = dialog.querySelector('h4');
  const fail = () => {
    if (!dialog.open) return;
    video.hidden = true;
    error.hidden = false;
  };
  video.addEventListener('error', fail);
  for (const button of document.querySelectorAll('.reel-preview-toggle')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const reel = button.closest('li');
      title.textContent = reel.querySelector('.reel-title').textContent;
      video.poster = reel.querySelector('img').src;
      video.src = button.dataset.previewSrc;
      video.hidden = false;
      error.hidden = true;
      dialog.showModal();
      video.play().catch(reason => {
        if (reason.name !== 'AbortError' && reason.name !== 'NotAllowedError') fail();
      });
    });
  }
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  window.addEventListener('pagehide', () => dialog.close());
})();
