/* Three of the four campaign artworks are clue boards. The only saved
   values are the comic page and the clues found in this browser tab. */
(() => {
  'use strict';
  const openers = [...document.querySelectorAll('[data-camp-open]')];
  if (!openers.length || !window.HTMLDialogElement?.prototype.showModal) return;

  const art = 'assets/images/projects/brand-camp-';
  const pages = [
    { file:'secret-mission', name:'The invitation', title:'A secret mission.',
      story:'Brand Camp wants to hear Yello’s rebrand story. It starts with a letter at the door.',
      alt:'Two explorers outside Yello holding their invitation to Brand Camp.',
      clue:'Find the red wax seal.', hint:'Look at the flap of the yellow envelope.', success:'You opened the invitation.',
      icon:'<path d="M5 10h58v43H5zM5 10l29 24 29-24M5 53l20-22m38 22L43 31"/><circle cx="34" cy="32" r="7" fill="#cf462f"/>',
      spots:[['The wax seal',41,80],['The door',54,54],['The binoculars',69,85]], target:0 },
    { file:'yellow-trail', name:'The map', title:'The Yellow Trail.',
      story:'A 404, a winding path and a map to UWI Mona. Which way to Brand Camp?',
      alt:'A FindYello treasure map with a drone, a 404 book, a red X and a trail to UWI Mona.',
      clue:'Find the red X.', hint:'Look to the right of the trail, just below the campus entrance.', success:'You found the way to camp.',
      icon:'<path d="M3 13l20-7 22 7 20-7v44l-20 7-22-7-20 7zM23 6v44m22-37v44"/><path d="M11 42c7-23 19 2 23-12s12-2 19-7" stroke-dasharray="3 6"/><path d="M51 17l8 8m0-8-8 8" stroke="#b43d23" stroke-width="4"/>',
      spots:[['The drone',69,24],['The 404 book',31,63],['The red X',78,49]], target:2 },
    { file:'guard-the-story', name:'The key', title:'Guard the story.',
      story:'Inside the chest, the explorers find a locked book and a glowing key.',
      alt:'Two explorers discover a key and a locked book in a treasure chest.',
      icon:'<path d="M26 37a16 16 0 1 1 8-12l28 13-4 10-8-4-3 6-8-4 3-6-13-6z"/><circle cx="15" cy="20" r="5" fill="#fff7dc"/>' },
    { file:'social-forest', name:'The forest', title:'Into the forest.',
      story:'The trail runs through a forest of social networks. Even the trees have profiles.',
      alt:'Two explorers meet a little yellow guide between the LinkedIn and Facebook signs.',
      clue:'Find the heart.', hint:'Look in the eye of the smiling yellow guide.', success:'You met the forest guide.',
      icon:'<path d="M6 53l8-34 14-5 4 37m4 0 5-37 14 5 7 34M29 26h11M31 36h7"/><circle cx="18" cy="49" r="13"/><circle cx="50" cy="49" r="13"/><circle cx="18" cy="49" r="7" fill="#dbe6cb"/><circle cx="50" cy="49" r="7" fill="#dbe6cb"/>',
      spots:[['The map',35,88],['The heart',46,33],['The Facebook sign',83,31]], target:1 }
  ];
  const cluePages = pages.flatMap((p,i)=>p.clue?[i]:[]);
  const key = 'kahnec.yellowTrail.2';
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
  let page = pages[saved?.page] ? Number(saved.page) : 0;
  const found = new Set(cluePages.filter(i=>saved?.clues?.includes(i)));
  let showTip = !saved;
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const small = matchMedia('(max-width:700px), (max-height:540px)');
  const completed = () => found.size === cluePages.length;
  const firstMissing = () => cluePages.find(i=>!found.has(i));
  let dialog, origin, sheet, notes, picture, alert, ghost, hintTimer, touch, lens, hold, zoomTouch, zoomFrame, held=false;
  const get = selector => dialog.querySelector(selector);
  const remember = () => {
    // A visit to the portfolio alone should not consume the first-open hint.
    if(dialog) {
      try { sessionStorage.setItem(key, JSON.stringify({ page, clues:[...found] })); } catch {}
    }
    for (const entry of [...openers, ...document.querySelectorAll('.project-1')]) {
      entry.toggleAttribute('data-earned',completed());
    }
  };
  const arrow = '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
  const ticks = () => cluePages.map((n,i)=>'<span class="trail-tick '+ (found.has(n)?'is-stamped':'')+'">'+(found.has(n)?'✓':i+1)+'</span>').join('');
  const draw = svg => '<svg class="trail-icon" aria-hidden="true" viewBox="0 0 68 64" fill="#ffd953" stroke="#143e36" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7">'+svg+'</svg>';
  const init = () => {
    dialog=document.createElement('dialog');
    dialog.id='trail-reader';
    dialog.setAttribute('aria-label','Brand Camp 2025 comic and Yellow Trail clue hunt');
    dialog.innerHTML = `
      <div class="trail-room">
        <div class="trail-top">
          <div><strong>Brand Camp</strong><span>Yello Media Group · 2025</span></div>
          <button type="button" data-action="close" autofocus>Close <span aria-hidden="true">×</span></button>
        </div>
        <div class="trail-spread">
          <div class="trail-notes"></div>
          <div class="trail-picture"></div>
        </div>
        <div class="trail-controls" role="group" aria-label="Comic pages">
          <button type="button" data-action="prev" aria-label="Previous page">${arrow}<span>Previous</span></button>
          <div class="trail-progress">
            <span class="trail-page"></span>
            <span class="trail-tip"></span>
            <div class="trail-dots">${pages.map((p,i)=>'<button type="button" data-index="'+i+'" aria-label="Page '+(i+1)+', '+p.name+'" title="'+p.name+'"></button>').join('')}</div>
          </div>
          <button type="button" data-action="next"></button>
        </div>
        <div class="trail-announce" aria-live="polite" aria-atomic="true"></div>
      </div>`;
    document.body.append(dialog);
    lens = document.createElement('span');
    lens.className='trail-lens';
    lens.setAttribute('aria-hidden','true');
    lens.hidden=true;
    dialog.append(lens);
    sheet=get('.trail-spread'); notes=get('.trail-notes'); picture=get('.trail-picture'); alert=get('.trail-announce');
    picture.addEventListener('pointerdown',e=>{
      if(!e.isPrimary) return hideLens();
      held=false;
      if(e.target.closest('.trail-fold')) return hideLens();
      if(e.pointerType!=='touch') return;
      clearTimeout(hold);
      hold=setTimeout(()=>{held=zoomTouch=true;inspect(e);},290);
    });
    picture.addEventListener('pointermove',e=>{
      if(e.target.closest('.trail-fold')) return hideLens();
      if(e.pointerType==='touch' && !zoomTouch) { clearTimeout(hold); return; }
      if(motion.matches && e.pointerType!=='touch') return;
      inspect(e);
    });
    for(const type of ['pointerleave','pointercancel','pointerup']) picture.addEventListener(type,hideLens);
    picture.addEventListener('contextmenu',e=>e.preventDefault());
    dialog.addEventListener('scroll',hideLens);
    dialog.addEventListener('cancel', e=>{ e.preventDefault(); dismiss(); });
    dialog.addEventListener('close', ()=>{
      if (dialog.open) return;
      showTip=false;
      document.documentElement.classList.remove('reading-camp');
      finishTurn();
      origin?.focus({preventScroll:true});
    });
    dialog.addEventListener('keydown',e=>{
      if(e.altKey || e.ctrlKey || e.metaKey) return;
      if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault(); turn(page+(e.key==='ArrowRight'?1:-1));
      }
    });
    sheet.addEventListener('touchstart',e=>{
      touch=e.touches.length===1?e.touches[0]:null;
    },{passive:true});
    sheet.addEventListener('touchend',e=>{
      if(!touch || e.changedTouches.length!==1) return;
      const end=e.changedTouches[0], dx=end.clientX-touch.clientX, dy=end.clientY-touch.clientY;
      touch=null;
      if(held && picture.contains(e.target)) return;
      if(Math.abs(dx)>55 && Math.abs(dx)>1.5*Math.abs(dy)) {
        if(e.cancelable) e.preventDefault();
        turn(page+(dx<0?1:-1));
      } else if (e.cancelable && picture.contains(e.target) && Math.hypot(dx,dy)<12) {
        // Chrome may suppress the synthetic click immediately after a swipe.
        // Score a short, stationary tap once and keep swipes and holds separate.
        e.preventDefault();
        if(e.target.closest('.trail-fold')) return turn(page+1);
        if(pages[page].clue && !found.has(page)) choose({detail:1,clientX:end.clientX,clientY:end.clientY},e.target.closest('button'));
      }
    },{passive:false});
    sheet.addEventListener('touchcancel',()=>{touch=null;hideLens();});
    dialog.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(b?.classList.contains('trail-fold')) return turn(page+1);
      if (b?.dataset.index!==undefined) return turn(Number(b.dataset.index));
      if (b?.dataset.spot!==undefined || picture.contains(e.target)) {
        if(held && e.detail!==0){held=false;return;}
        if(pages[page].clue && !found.has(page)) choose(e,b);
        return;
      }
      const action=b?.dataset.action;
      if(action==='close') dismiss();
      if(action==='hint') hint();
      if(action==='prev') turn(page-1);
      if(action==='next') {
        if (page<pages.length-1) turn(page+1);
        else if (completed()) dismiss();
        else if (firstMissing()===page) hint();
        else turn(firstMissing());
      }
      if(action==='reset') {
        found.clear(); page=0; render(); remember(); get('[data-action=close]').focus({preventScroll:true});
      }
      if(action==='reward') {sheet.classList.add('show-patch');get('[data-action=back]').focus({preventScroll:true});}
      if(action==='back') {sheet.classList.remove('show-patch');get('[data-action=reward]')?.focus({preventScroll:true});}
    });
  };
  // A real crop of the current print, centred under the cursor or held above
  // a fingertip. This overlay never becomes an interactive target.
  function inspect(e) {
    cancelAnimationFrame(zoomFrame);
    zoomFrame=requestAnimationFrame(()=>{
      if(!dialog.open || ghost || sheet.classList.contains('show-patch')) return;
      const art=picture.querySelector('img');
      const rect=art.getBoundingClientRect();
      if(!art.complete || !rect.width) return;
      const x=e.clientX-rect.left, y=e.clientY-rect.top;
      if(x<0 || y<0 || x>rect.width || y>rect.height) return hideLens();
      const scale=1.84;
      lens.hidden=false;
      const radius=lens.clientWidth/2;
      const left=zoomTouch? Math.max(radius+6,Math.min(e.clientX,innerWidth-radius-6)) : e.clientX;
      const top=zoomTouch ? e.clientY+(e.clientY>radius*2+36?-1:1)*(radius+32) : e.clientY;
      lens.style.transform='translate3d('+left+'px,'+top+'px,0) translate(-50%,-50%)';
      lens.style.backgroundImage='url("'+art.currentSrc+'")';
      lens.style.backgroundSize=(rect.width*scale)+'px '+(rect.height*scale)+'px';
      lens.style.backgroundPosition=(radius-x*scale)+'px '+(radius-y*scale)+'px';
    });
  }
  function hideLens(){
    clearTimeout(hold);cancelAnimationFrame(zoomFrame);lens.hidden=true;zoomTouch=false;
  }
  function render(){
    hideLens();
    const p=pages[page], solved=found.has(page), done=completed();
    const more=page<pages.length-1, count='Page '+(page+1)+' of '+pages.length;
    held=false;
    sheet.classList.remove('show-patch','hinting');
    clearTimeout(hintTimer);
    sheet.classList.toggle('trail-found',solved);
    sheet.classList.toggle('trail-done',done);
    sheet.classList.toggle('trail-story',!p.clue);
    notes.innerHTML = `
      <div class="trail-running"><span>The Yellow Trail</span><span>${p.name}</span></div>
      <div class="trail-copy">
        <div class="trail-sketch">${draw(p.icon)}<svg class="trail-path" aria-hidden="true" viewBox="0 0 222 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M1 30c52-46 100 47 118 12 18-39-67-27-15 0 52 26 45-52 104-24" stroke-dasharray="4 7"/><path d="M207 9l8 11-13 4" stroke="#143e36" stroke-width="4"/></svg></div>
        <h2>${p.title}</h2>
        <p>${p.story}</p>
      </div>
      ${!p.clue?`<div class="trail-continue"><strong>${p.title}</strong>Turn the page to enter the forest.</div>`:`<div class="trail-task">
        <div class="trail-counter" aria-label="${found.size} of 3 clues found"><span aria-hidden="true">${ticks()}</span><span>${found.size} of 3 clues</span></div>
        <div class="trail-question">${solved?p.success:p.clue.replace('Find',matchMedia('(pointer:coarse)').matches?'Tap':'Find')}</div>
        <div class="trail-help">${solved?(done?'':(more?'Turn the page to keep looking.':'There’s another clue on an earlier page.')):'<button type="button" data-action="hint">Show hint</button><span class="trail-zoom-tip">Hold to zoom</span>'}</div>
      </div>`}
      ${done&&p.clue?'<button type="button" class="trail-mini-reward" data-action="reward">See patch</button>':''}
      ${done&&p.clue?`<div class="trail-prize">
        <img src="assets/images/trail/patch.webp" width="360" height="360" alt="Embroidered Yellow Trail patch">
        <h2>Mission complete.</h2>
        <p>Three clues, one Yellow Trail patch. It’s yours to keep.</p>
        <a download="yellow-trail-patch.webp" href="assets/images/trail/patch.webp" data-save-patch>Save patch <span aria-hidden="true">↓</span></a>
        <div><button type="button" data-action="back">Read on</button><button type="button" data-action="reset">Play again</button></div>
      </div>`:''}`;
    picture.innerHTML=`<img class="trail-art" draggable="false" alt="${p.alt}" width="720" height="900" src="${art+p.file}-720.webp">
      ${(p.spots||[]).map(([label,x,y],i)=>`<button type="button" aria-label="${label}" style="--x:${x}%;--y:${y}%" class="trail-spot${i===p.target?' answer':''}" data-spot="${i}" ${solved?'disabled':''}></button>`).join('')}
      ${more?`<button type="button" class="trail-fold" aria-label="Turn to page ${page+2}" style="--underleaf:url('${new URL(art+pages[page+1].file+'-720.webp',document.baseURI).href}')"></button>`:''}`;
    dialog.querySelectorAll('[data-index]').forEach((button,i)=>{
      if(i===page) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
    });
    get('.trail-page').textContent=count;
    get('.trail-tip').textContent=showTip?'Swipe or tap Next':p.name;
    get('[data-action=prev]').setAttribute('aria-disabled',String(page===0));
    const next=get('[data-action=next]');
    const label=more?'Next':done?'Finish':firstMissing()===page?'Get hint':'Find clues';
    next.innerHTML=label+arrow;
    next.setAttribute('aria-label',more?'Next page':label);
    alert.textContent=count+'. '+(solved?p.success:p.clue||p.story);
    remember();
  }
  function finishTurn(){
    hideLens();
    if(ghost) ghost.remove();
    ghost=null; clearTimeout(hintTimer);
  }
  function turn(to){
    if(to<0 || to>=pages.length) return;
    if(to===page){sheet.classList.remove('show-patch');return;}
    const forward=to>page;
    const focusInside=sheet.contains(document.activeElement);
    finishTurn();
    const animate=!motion.matches && !!sheet.animate;
    const spread=animate && !small.matches;
    const outgoing=spread && (forward?picture:notes).cloneNode(true);
    const under=spread && (forward?notes:picture).cloneNode(true);
    showTip=false;
    page=to;
    render();
    if(focusInside) get('[data-index="'+page+'"]').focus({preventScroll:true});
    if(!animate) return;
    if(small.matches){
      picture.animate([{transform:'perspective(700px) rotateY('+(forward?13:-13)+'deg) translateX('+(forward?7:-7)+'%)',opacity:.3},{transform:'none',opacity:1}],{duration:280,easing:'ease-out'});
      return;
    }
    const leaf=document.createElement('div');
    leaf.className='trail-turn '+(forward?'turn-forward':'turn-back');
    leaf.setAttribute('inert','');leaf.setAttribute('aria-hidden','true');
    const incoming=(forward?notes:picture).cloneNode(true);
    outgoing.classList.add('turn-front');incoming.classList.add('turn-reverse');
    const layer=document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.setAttribute('inert','');
    layer.className='trail-leaves';
    under.classList.add('trail-under');
    under.style.left=forward?'0':'50%';
    leaf.append(outgoing,incoming);layer.append(under,leaf);sheet.append(layer);ghost=layer;
    under.animate([{opacity:1,offset:0},{opacity:1,offset:.92},{opacity:0}],{duration:390,fill:'forwards'});
    const spin=leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(forward?-180:180)+'deg)'}],{duration:390,easing:'cubic-bezier(.34,.06,.2,1)',fill:'forwards'});
    spin.onfinish=()=>{layer.remove();if(ghost===layer)ghost=null;};
  }
  function hint(){
    const p=pages[page];
    const help=get('.trail-help');
    help.textContent=p.hint;
    sheet.classList.add('hinting');
    alert.textContent=p.hint;
    get('.answer').focus({preventScroll:true});
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>sheet.classList.remove('hinting'),3600);
  }
  function choose(e,button){
    const p=pages[page];
    if(!button?.classList.contains('answer')){
      alert.textContent='Try again. '+p.hint;
      get('.trail-question').textContent='Try again. '+p.clue;
      const hit=picture.getBoundingClientRect();
      const dot=document.createElement('span');
      dot.className='trail-miss';
      const at=button?.getBoundingClientRect();
      dot.style.left=((e.detail?e.clientX:at.x+at.width/2)-hit.x)+'px';
      dot.style.top=((e.detail?e.clientY:at.y+at.height/2)-hit.y)+'px';
      picture.append(dot);
      setTimeout(()=>dot.remove(),480);
      return;
    }
    found.add(page);
    finishTurn(); render();
    if(completed()){
      sheet.classList.add('show-patch');
      alert.textContent='Mission complete. You earned the Yellow Trail patch.';
    }
    const target=completed()?get('[data-save-patch]'):get('[data-action=next]');
    target.focus({preventScroll:true});
  }
  function open(originLink,addEntry){
    if(!dialog) init();
    if(dialog.open) return;
    origin=originLink;
    if(addEntry){
      const url=new URL(location.href);url.searchParams.set('comic','1');
      history.pushState({...history.state,trailOpened:true},'',url);
    }
    render();
    document.documentElement.classList.add('reading-camp');
    dialog.showModal();
    dialog.scrollTop=0;
    if(!motion.matches && sheet.animate) sheet.animate([{opacity:0,transform:'translateY(15px) scale(.95) rotate(-1.6deg)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.18,.79,.25,1)'});
  }
  function dismiss(){
    if(history.state?.trailOpened && history.length>1) history.back();
    else {
      const url=new URL(location.href);url.searchParams.delete('comic');
      history.replaceState(history.state,'',url);
      dialog.close();
    }
  }
  function sync(){
    if(new URLSearchParams(location.search).get('comic')==='1') open(origin || openers[0],false);
    else if(dialog?.open) dialog.close();
  }
  for(const link of openers){
    link.setAttribute('aria-haspopup','dialog');
    link.href='work.html?comic=1#brand-camp';
    link.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      e.preventDefault();open(link,true);
    });
  }
  window.addEventListener('popstate',sync);
  window.addEventListener('pageshow',()=>{remember();sync();});
  remember();
})();
