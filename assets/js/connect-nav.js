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

  // Only fetch the portfolio prints after the visitor opens Services.
  const prints = {
    games: ['images/learn-jamaica/derby', 'Learn Jamaica', 'Pushcart Derby'],
    sites: ['images/projects/vwplus-desktop-720', 'VWPlus', 'Website and enquiry form'],
    films: ['video-review/enersave-400', 'Enersave', 'Two Dads animation'],
    marketing: ['images/projects/yello-hub-report-560', 'Yello Media Group', 'Campaign reporting'],
    ads: ['video-review/cyber-400', 'Enersave', 'Cyber Monday campaign'],
    strategy: ['images/trail/cover', 'Yello Media Group', 'Brand Camp']
  };
  const assets = new URL('../', document.currentScript.src);
  const choices = [...services.querySelectorAll('a[data-sample]')];
  const showSample = choice => {
    choices.forEach(link => link.classList.toggle('show-print', link === choice));
  };
  function mountPrints() {
    choices.forEach(link => {
      const [file, project, detail] = prints[link.dataset.sample];
      const print = document.createElement('span');
      print.className = 'menu-print';
      print.setAttribute('aria-hidden','true');
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.src = new URL(file + '.webp', assets).href;
      const caption = document.createElement('span');
      caption.textContent = detail;
      const title = document.createElement('strong');
      title.textContent = project;
      print.append(img, title, caption);
      link.append(print);
      link.addEventListener('pointerenter', () => showSample(link));
      link.addEventListener('focus', () => showSample(link));
    });
    services.classList.add('with-prints');
  }
  function prepare() {
    if (!services.open || !choices.length) return;
    if (!services.classList.contains('with-prints')) mountPrints();
    showSample(choices.find(link => link.matches(':focus, :hover')) ||
      choices.find(link => link.hasAttribute('aria-current')) || choices[0]);
  }
  services.addEventListener('toggle', prepare);
  prepare();

  // Selecting Websites again should bring back the website panel on the same page.
  services.querySelector('[data-sample="sites"]')?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    document.querySelector('#specialist-services #tab-websites')?.click();
  });

  toggle.hidden = false;
  toggle.addEventListener('click', () => show(!expanded()));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) dismiss();
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) dismiss();
    // On touch, closing on focus would move a link before its click can land.
    else if (!compact.matches && !services.contains(event.target)) services.open = false;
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
