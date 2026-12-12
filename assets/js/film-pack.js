// The programme is a view of the existing films. Nothing in the pack
// creates a media element or requests a movie until the explicit Play button.
(() => {
  'use strict';
  const films = document.getElementById('films');
  const player = document.getElementById('video-dialog');
  if (!films || !player?.showModal) return;
  const picks = ['antigua', 'fruit-pomegranate', 'bold-ones-walkthrough'].map(id => {
    const film = films.querySelector('#video-grid .film[data-video="' + id + '"]');
    if (!film) return null;
    const item = film.closest('article');
    const category = item.dataset.category;
    const filter = films.querySelector('[data-filter="' + category + '"]');
    const count = films.querySelectorAll('.film-item[data-category="' + category + '"]').length;
    return {
      id, film, category, filter, count, label: filter.textContent,
      title: item.querySelector('h3').textContent,
      credit: item.querySelector('p').firstChild.textContent.replace(/\s*·\s*$/, ''),
      duration: film.querySelector('.duration').textContent,
      src: film.querySelector('img').getAttribute('src')
    };
  });
  if (picks.some(p => !p)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const launch = document.createElement('button');
  launch.type = 'button';
  launch.id = 'open-pack';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML = '<span aria-hidden="true" class="mini-deck"><i></i><i></i><i></i></span>Open the Pack';
  films.querySelector('.section-head').append(launch);
  const pack = document.createElement('dialog');
  pack.id = 'film-pack';
  pack.setAttribute('aria-labelledby','pack-title');
  pack.innerHTML = `
    <div class="pack-room">
      <header class="pack-head">
        <div class="pack-mark"><span class="mini-deck" aria-hidden="true"><i></i><i></i><i></i></span> Selected films</div>
        <button type="button" id="close-pack">Close <span aria-hidden="true">×</span></button>
      </header>
      <div class="pack-invite">
        <h2 id="pack-title">Pick a <em>film.</em></h2>
        <p>One pick from each category.</p>
      </div>
      <div class="pack-table" role="group" aria-label="Featured films by category">
        ${picks.map(p => `<button class="pack-card" type="button" aria-label="${p.label}, ${p.title}, ${p.duration}">
          <img alt="" draggable="false"><span>${p.label}</span>
        </button>`).join('')}
        <canvas class="pack-jacket" width="576" height="840" aria-hidden="true" hidden></canvas>
        <canvas class="pack-effect" aria-hidden="true" hidden></canvas>
      </div>
      <div class="pack-detail">
        <div class="pack-line">
          <button type="button" class="pack-prev" aria-label="Previous card">←</button>
          <div aria-live="polite" aria-atomic="true">
            <p class="pack-type"></p>
            <h3></h3>
            <p class="pack-credit"></p>
          </div>
          <button type="button" class="pack-next" aria-label="Next card">→</button>
        </div>
        <div class="pack-actions">
          <button type="button" id="pack-play"><span aria-hidden="true"></span>Play film</button>
          <button type="button" id="pack-more"></button>
        </div>
      </div>
    </div>`;
  document.body.append(pack);
  const find = s => pack.querySelector(s);
  const cards = [...pack.querySelectorAll('.pack-card')];
  const table = find('.pack-table'), jacket = find('.pack-jacket'), effect = find('.pack-effect');
  const play = find('#pack-play'), more = find('#pack-more');
  let current = 1, pending, prints;

  // Close, keyboard input, going offscreen and changing motion preferences
  // take precedence over animation. Leave the real buttons in their final pose.
  function settle() {
    pending?.abort();
    pending = null;
    effect.hidden = jacket.hidden = true;
    pack.removeAttribute('data-dealing');
  }
  function choose(index, focus = false) {
    settle();
    current = (index + cards.length) % cards.length;
    const pick = picks[current];
    cards.forEach((card, i) => {
      card.setAttribute('aria-pressed', String(i === current));
      card.tabIndex = i === current ? 0 : -1;
    });
    find('.pack-type').textContent = pick.label;
    find('h3').textContent = pick.title;
    find('.pack-credit').textContent = pick.credit + ' · ' + pick.duration;
    play.setAttribute('aria-label', 'Play film, ' + pick.title);
    more.textContent = pick.count === 2 ? 'View both films' : 'View all ' + pick.count + ' films';
    more.setAttribute('aria-label', more.textContent + ', ' + pick.label);
    if (focus) cards[current].focus({preventScroll:true});
  }

  // A paper print doubles as its own Three.js texture. The same pixel artwork
  // stays on the button after the last frame and works without WebGL.
  function print(pick, index, image) {
    const canvas = document.createElement('canvas');
    canvas.width = 576; canvas.height = 840;
    canvas.setAttribute('aria-hidden','true');
    const c = canvas.getContext('2d');
    c.fillStyle = '#fffaf0';
    c.beginPath(); c.roundRect(0,0,576,840,25); c.fill();
    c.save();
    c.beginPath(); c.roundRect(17,17,542,668,12); c.clip();
    const height = image.naturalWidth * 668 / 542;
    const y = (image.naturalHeight-height) * [0.46,0.35,0.17][index];
    c.drawImage(image,0,y,image.naturalWidth,height,17,17,542,668);
    c.restore();
    c.fillStyle='#2c1d43';
    c.font='550 61px Outfit, sans-serif';
    c.textAlign='center';
    c.fillText(pick.label.split(' & ')[0],288,790,480);
    c.strokeStyle='#ab9db4'; c.lineWidth=2; c.setLineDash([9,9]);
    c.beginPath(); c.moveTo(18,713); c.lineTo(558,713); c.stroke();
    c.globalCompositeOperation='destination-out';
    for (const x of [0,576]) {
      c.beginPath(); c.arc(x,713,12,0,2*Math.PI); c.fill();
    }
    return canvas;
  }
  function printJacket() {
    const c = jacket.getContext('2d');
    c.fillStyle='#dded74';
    c.beginPath(); c.roundRect(0,0,576,840,23); c.fill();
    c.save(); c.clip();
    c.fillStyle='#362051';
    c.fillRect(0,0,576,110);
    c.fillRect(0,730,576,110);
    c.fillStyle='#eee4ff';
    c.font='560 28px Outfit, sans-serif'; c.textAlign='center';
    c.fillText('K A H N E C    H U B',288,69);
    c.fillText('F I L M    P A C K     /     0 1',288,796);
    c.fillStyle='#322047'; c.font='630 115px Outfit, sans-serif';
    c.letterSpacing='-5px';
    c.fillText('Selected',288,334);
    c.fillText('films.',288,435);
    c.translate(288,587);
    for(let i=0;i<3;i++){
      c.save(); c.rotate((i-1)*0.41);
      c.fillStyle=['#6b4e9d','#352052','#ece1ff'][i];
      c.strokeStyle='#ddec75'; c.lineWidth=6;
      c.beginPath(); c.roundRect(-57,-88,114,160,10); c.fill(); c.stroke();
      c.fillStyle=i===2?'#362051':'#f6f1eb';
      c.beginPath(); c.moveTo(-15,-33); c.lineTo(25,-6); c.lineTo(-15,21); c.fill();
      c.restore();
    }
    c.restore();
  }
  function prepare() {
    const ready = cards.map(async (card,i) => {
      const img = card.querySelector('img');
      img.src = picks[i].src;
      await img.decode();
    });
    return Promise.all([...ready, document.fonts.ready]).then(() => {
      const textures = cards.map((card,i)=>print(picks[i],i,card.querySelector('img')));
      textures.forEach((texture,i)=>cards[i].replaceChildren(texture));
      return textures;
    }).catch(() => null); // Thumbnail and live category text remain usable.
  }
  async function deal() {
    prints ||= prepare();
    if (reduced.matches || !window.WebGL2RenderingContext || !jacket.getContext('2d')) return;
    const context = effect.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
    if (!context || context.isContextLost()) return;
    const controller = pending = new AbortController();
    const { signal } = controller;
    let timeout;
    try {
      printJacket();
      pack.dataset.dealing = 'opening';
      jacket.hidden = false;
      // A slow module never blocks access to the category buttons.
      signal.addEventListener('abort',()=>clearTimeout(timeout),{once:true});
      timeout = setTimeout(settle, 1400);
      const [module, faces] = await Promise.all([import('./pack-deal.js'), prints]);
      if (!faces || signal.aborted) return;
      clearTimeout(timeout);
      timeout = setTimeout(settle, 2300);
      await module.openSleeve({context, effect, jacket, faces, cards, table, signal});
    } catch {
      // Optional graphics. Leave the fully operable HTML spread in place.
    } finally {
      clearTimeout(timeout);
      if (controller === pending) settle();
    }
  }
  launch.addEventListener('click', () => {
    const selected = picks.findIndex(pick=>pick.filter.getAttribute('aria-pressed')==='true');
    choose(selected < 0 ? 1 : selected);
    document.documentElement.classList.add('in-pack');
    pack.showModal();
    pack.scrollTop = 0;
    cards[current].focus({preventScroll:true});
    deal();
  });
  cards.forEach((card,i) => card.addEventListener('click',()=>choose(i,true)));
  find('.pack-prev').addEventListener('click',()=>choose(current-1));
  find('.pack-next').addEventListener('click',()=>choose(current+1));
  pack.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='Tab') settle();
    if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
      e.preventDefault();
      choose(e.key==='End'?2:e.key==='Home'?0:current+(e.key==='ArrowLeft'?-1:1),true);
    }
  });
  table.addEventListener('pointerdown', () => {if (pending) settle();});
  find('#close-pack').addEventListener('click',()=>pack.close());
  more.addEventListener('click',()=>{
    pack.close('gallery');
    const {filter, category} = picks[current];
    filter.click();
    const url = new URL(location.href);
    url.searchParams.set('films',category);
    url.hash='films';
    history.replaceState(history.state,'',url);
    films.scrollIntoView({block:'start',behavior:'instant'});
    filter.focus({preventScroll:true});
  });
  play.addEventListener('click',()=>{
    settle();
    player.dataset.programme = picks[current].category;
    picks[current].film.click();
  });
  player.addEventListener('close',()=>{if(pack.open) play.focus({preventScroll:true});});
  pack.addEventListener('close',()=>{
    if (pack.open) return;
    settle();
    document.documentElement.classList.remove('in-pack');
    if (pack.returnValue !== 'gallery') launch.focus({preventScroll:true});
    pack.returnValue='';
  });
  reduced.addEventListener('change',settle);
  window.addEventListener('resize',settle);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) settle(); });
  window.addEventListener('pagehide',()=>{ if (pack.open) pack.close(); });
})();
