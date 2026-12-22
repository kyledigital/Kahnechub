const phone = document.querySelector('.switch-screen');
if (phone) {
  phone.hidden = false;
  phone.addEventListener('click', () => {
    const mobile = phone.closest('figure').classList.toggle('front');
    phone.setAttribute('aria-expanded', String(mobile));
    document.getElementById('touch-key').hidden = !mobile;
    phone.textContent = mobile ? 'Desktop view' : 'Phone view';
  });
}

const menu = document.querySelector('.play-tabs');
if (menu) {
  const tabs = Array.from(menu.querySelectorAll('a'));
  const panels = tabs.map(tab => document.querySelector(tab.hash));
  const arcade = document.getElementById('arcade');
  function select(index) {
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex = i===index ? 0 : -1;
      panels[i].hidden = i!==index;
    });
  }
  function showGame(index) {
    select(index);
    history.replaceState(history.state, '', tabs[index].hash);
  }
  menu.setAttribute('role','tablist');
  tabs.forEach((tab,i) => {
    const panel = panels[i];
    tab.setAttribute('role','tab');
    tab.id = 'choose-' + panel.id;
    tab.setAttribute('aria-controls',panel.id);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showGame(i);
    });
    tab.addEventListener('keydown',event=>{
      const keys = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1};
      if (!Object.hasOwn(keys,event.key)) return;
      event.preventDefault();
      const next = (keys[event.key]+tabs.length)%tabs.length;
      showGame(next);
      tabs[next].focus({preventScroll:true});
    });
  });
  const followHash = () => {
    const i=tabs.findIndex(tab=>tab.hash===location.hash);
    if(i===-1)return;
    select(i);
    requestAnimationFrame(()=>arcade.scrollIntoView({block:'start'}));
  };
  select(0);
  followHash();
  window.addEventListener('hashchange',followHash);

  const toggle = document.querySelector('.change');
  const img = toggle.closest('.playable').querySelector('img');
  const original = img.alt;
  toggle.hidden = false;
  toggle.addEventListener('click',()=>{
    const answer = toggle.getAttribute('aria-pressed')==='false';
    toggle.setAttribute('aria-pressed',String(answer));
    toggle.textContent = answer ? 'Show the question' : 'Reveal the answer';
    img.src='assets/images/learn-jamaica/'+(answer?'answer':'proverb')+'.webp';
    img.alt=answer?'The missing word is buss. When something is ready or true, it eventually shows itself.':original;
  });
  const host = document.querySelector('#silk-host');
  import('./learn-jamaica/entrance.js').then(({mount})=>mount(host,document.querySelector('#replay')));
}

// Contact Instagram only after the visitor selects a published Reel.
// Ordinary links also work without scripting and with modified clicks.
const releases=document.querySelectorAll('.release');
if(releases.length && window.HTMLDialogElement?.prototype.showModal){
  const player=document.createElement('dialog');
  player.className='screening';
  player.setAttribute('aria-labelledby','screening-title');
  player.innerHTML=`<div class="screening-bar"><h3 id="screening-title"></h3>
    <button type="button" autofocus>Close ×</button></div>
    <div class="screening-frame"></div>
    <a target="_blank" rel="noopener noreferrer" class="under">Open on Instagram</a>`;
  document.body.append(player);
  const seat=player.querySelector('.screening-frame');
  player.querySelector('button').onclick=()=>player.close();
  player.addEventListener('close',()=>seat.replaceChildren());
  window.addEventListener('pagehide',()=>{if(player.open)player.close()});
  for (const link of releases) {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-describedby','film-note');
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const title=link.querySelector('strong').textContent.trim();
      const frame=document.createElement('iframe');
      frame.title=title+' on Instagram';
      frame.referrerPolicy='no-referrer';
      frame.allowFullscreen=true;
      frame.src=link.href+'embed/';
      player.querySelector('h3').textContent=title;
      player.querySelector('a').href=link.href;
      seat.replaceChildren(frame);
      player.showModal();
      player.scrollTop=0;
    });
  }
}
