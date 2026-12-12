(() => {
  'use strict';
  const menu = document.querySelector('.connect-menu');
  if (!menu) return;
  const toggle = menu.querySelector('#connect-toggle');
  const label = toggle.querySelector('span');
  const services = menu.querySelector('.connect-services');
  const compact = matchMedia('(max-width: 820px)');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  const show = open => {
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    if (!open) services.open = false;
  };
  const dismiss = () => {
    if (services.open || expanded()) show(false);
  };

  toggle.hidden = false;
  toggle.addEventListener('click', () => show(!expanded()));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) dismiss();
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) dismiss();
    else if (!services.contains(event.target)) services.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (services.open) {
      services.open = false;
      services.querySelector('summary').focus({preventScroll: true});
    } else if (expanded()) {
      show(false);
      toggle.focus({preventScroll: true});
    }
  });
  compact.addEventListener('change', dismiss);
  window.addEventListener('pagehide', dismiss);
})();
