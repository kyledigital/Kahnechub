// Programme membership is explicit. Posters, credits and playback are the
// gallery's existing public entries. A sleeve never owns a video element.
(() => {
  'use strict';
  const films = document.getElementById('films');
  const player = document.getElementById('video-dialog');
  if (!films || !player?.showModal) return;
  const grid = films.querySelector('#video-grid');
  const programmes = [
    {id:'orchard',lines:['Orchard','Stories'],paper:'#ffa6ab', edge:'#cb556b',
      ids:['fruit-pomegranate','fruit-sugar-apple','fruit-avocado']},
    {id:'field',lines:['Field','Notes'],paper:'#9ae5cf',edge:'#3b978f',
      ids:['antigua','hummingbird']},
    {id:'animation',lines:['Animation','& Motion'],paper:'#cdb6fa',edge:'#8662b6',
      ids:['enersave','gift','signal']},
    {id:'campaign',lines:['Campaign','Films'],paper:'#ffda7d',edge:'#d0862f',
      ids:['bold-ones-walkthrough','cyber']}
  ];
  const gallery = new Map([...grid.querySelectorAll('.film[data-video]')].map(film=>{
    const item=film.closest('article');
    const id=film.dataset.video;
    return [id, {
      id,film,title:item.querySelector('h3').textContent,
      credit:item.querySelector('p').firstChild.textContent.replace(/\s*·\s*$/, ''),
      duration:film.querySelector('.duration').textContent,
      src:film.querySelector('img').getAttribute('src')
    }];
  }));
  // Every film appears exactly once. A mismatched catalogue falls back to
  // the existing gallery without exposing a partial pack selector.
  const members=programmes.flatMap(group=>group.ids);
  if(members.length!==gallery.size || new Set(members).size!==gallery.size ||
     members.some(id=>!gallery.has(id))) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
  const shelf=document.createElement('div');
  shelf.className='film-shelf';
  shelf.id='film-packs';
  shelf.hidden=true;
  shelf.setAttribute('role','group');
  shelf.setAttribute('aria-label','Open a film pack');
  const toolbar=films.querySelector('.film-toolbar');
  toolbar.id='film-gallery';
  toolbar.querySelector('[data-filter=all]').textContent='All categories';
  const views=document.createElement('div');
  views.className='film-views';
  views.setAttribute('role','group');
  views.setAttribute('aria-label','Selected films view');
  views.innerHTML=`
    <button type="button" id="view-all" aria-pressed="true" aria-controls="film-gallery video-grid">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <rect x="1" y="1" width="8" height="8" rx="1.6"/><rect x="11" y="1" width="8" height="8" rx="1.6"/>
        <rect x="1" y="11" width="8" height="8" rx="1.6"/><rect x="11" y="11" width="8" height="8" rx="1.6"/>
      </svg>All Films
    </button>
    <button type="button" id="view-packs" aria-pressed="false" aria-controls="film-packs">
      <span class="mini-deck" aria-hidden="true"><i></i><i></i><i></i></span>Packs
    </button>`;
  const [allView,packsView]=views.querySelectorAll('button');
  films.querySelector('.section-head').append(views);
  toolbar.before(shelf);
  function displayView(packs,write=false){
    toolbar.hidden=grid.hidden=packs;
    shelf.hidden=!packs;
    views.classList.toggle('show-packs',packs);
    allView.setAttribute('aria-pressed',String(!packs));
    packsView.setAttribute('aria-pressed',String(packs));
    if(!write)return;
    // Preserve the gallery category and all unrelated query parameters.
    const next=new URL(location.href);
    if(packs)next.searchParams.set('filmView','packs');
    else next.searchParams.delete('filmView');
    next.hash='films';
    // A snapshot used for Back navigation is stale after a deliberate switch.
    const state={...history.state};
    delete state.kahnecView;
    history.replaceState(state,'',next);
  }
  function syncView(){
    const url=new URL(location.href);
    const galleryHash=['#film-gallery','#video-grid'].includes(url.hash);
    displayView(!galleryHash && (url.hash==='#film-packs'||url.searchParams.get('filmView')==='packs'));
  }
  allView.addEventListener('click',()=>displayView(false,true));
  packsView.addEventListener('click',()=>displayView(true,true));
  views.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const target=e.key==='Home'?allView:e.key==='End'?packsView:
      e.target===allView?packsView:allView;
    target.focus({preventScroll:true});
    target.click();
  });
  for(const group of programmes){
    group.name=group.lines.join(' ');
    group.picks=group.ids.map(id=>gallery.get(id));
    const launch=document.createElement('button');
    launch.type='button';
    launch.dataset.pack=group.id;
    launch.className='film-sleeve';
    launch.style.setProperty('--stock',group.paper);
    launch.style.setProperty('--edge',group.edge);
    launch.setAttribute('aria-label','Open '+group.name+', '+group.picks.length+' films');
    launch.setAttribute('aria-haspopup','dialog');
    launch.innerHTML=`
      <span class="sleeve-stack" aria-hidden="true">
        ${group.picks.slice().reverse().map(p=>`<span class="sleeve-print"><img src="${p.src}" loading="lazy" decoding="async" draggable="false" alt=""></span>`).join('')}
      </span>
      <span class="sleeve-pocket">
        <strong>${group.lines[0]}<br>${group.lines[1]}</strong>
        <span class="sleeve-foot"><span>${group.picks.length} films</span><span>Open ${arrow}</span></span>
      </span>`;
    shelf.append(launch);
    launch.addEventListener('click',()=>openPack(group,launch));
  }
  syncView();
  window.addEventListener('hashchange',syncView);
  window.addEventListener('popstate',syncView);

  const pack=document.createElement('dialog');
  pack.id='film-pack';
  pack.setAttribute('aria-labelledby','pack-title');
  pack.innerHTML=`
    <div class="pack-room">
      <div class="pack-head">
        <div class="pack-mark"><span class="mini-deck" aria-hidden="true"><i></i><i></i><i></i></span> Selected films</div>
        <button type="button" id="close-pack">Close <span aria-hidden="true">×</span></button>
      </div>
      <div class="pack-invite">
        <h2 id="pack-title"></h2>
        <p>Choose a card to see the film details.</p>
      </div>
      <div class="pack-table" role="group" aria-label="Choose a film">
        <canvas class="pack-jacket" width="576" height="840" aria-hidden="true" hidden></canvas>
        <canvas class="pack-effect" aria-hidden="true" hidden></canvas>
      </div>
      <div class="pack-detail">
        <div class="pack-line">
          <button type="button" class="pack-prev" aria-label="Previous card">${arrow}</button>
          <div aria-live="polite" aria-atomic="true">
            <p class="pack-type"></p>
            <h3></h3>
            <p class="pack-credit"></p>
          </div>
          <button type="button" class="pack-next" aria-label="Next card">${arrow}</button>
        </div>
        <div class="pack-actions">
          <button type="button" id="pack-play"><span aria-hidden="true"></span>Play film</button>
        </div>
      </div>
    </div>`;
  document.body.append(pack);
  const find=s=>pack.querySelector(s);
  const table=find('.pack-table'), jacket=find('.pack-jacket'),effect=find('.pack-effect'),play=find('#pack-play');
  let active,origin,cards=[],current=0,pending,rise,viewY=0;
  function settle(){
    pending?.abort();
    pending=null;
    rise?.cancel();
    rise=null;
    jacket.hidden=effect.hidden=true;
    pack.removeAttribute('data-dealing');
  }
  function choose(index,focus=false,animate=true){
    settle();
    current=(index+cards.length)%cards.length;
    active.selection=current;
    const pick=active.picks[current],selected=cards[current];
    cards.forEach((card,i)=>{
      card.setAttribute('aria-pressed',String(i===current));
      card.tabIndex=i===current?0:-1;
    });
    find('.pack-type').textContent='Film '+(current+1)+' of '+cards.length;
    find('h3').textContent=pick.title;
    find('.pack-credit').textContent=pick.credit+' · '+pick.duration;
    play.setAttribute('aria-label','Play film, '+pick.title);
    if(focus) selected.focus({preventScroll:true});
    if(animate&&!reduced.matches&&selected.animate){
      rise=selected.animate([{translate:'0 0'},{translate:'0 -6%',offset:.52},{translate:'0 0'}],
        {duration:430,easing:'cubic-bezier(.26,.72,.36,1)'});
    }
  }

  // The 2D prints are also the Three.js textures, so the same selection
  // remains usable with no graphics context. Wide posters retain both edges.
  function stock(c,paper){
    c.fillStyle=paper;
    c.beginPath();c.roundRect(0,0,576,840,24);c.fill();
    c.clip();
  }
  function rule(c,y){
    c.save();c.setLineDash([11,10]);c.strokeStyle='#29174170';c.lineWidth=2;
    c.beginPath();c.moveTo(18,y);c.lineTo(558,y);c.stroke();c.restore();
  }
  function line(c,words,x,y,size,width,align='left'){
    c.font='600 '+size+'px Outfit, sans-serif';
    c.textAlign=align;c.fillStyle='#261734';
    c.fillText(words,x,y,width);
  }
  function windowPrint(c,image,x,y,w,h,position=.5,zoom=1){
    const iw=image.naturalWidth,ih=image.naturalHeight;
    const scale=Math.max(w/iw,h/ih)*zoom;
    const sw=w/scale,sh=h/scale;
    c.drawImage(image,(iw-sw)/2,(ih-sh)*position,sw,sh,x,y,w,h);
  }
  function print(pick,group,image){
    const canvas=document.createElement('canvas');
    canvas.width=576; canvas.height=840;
    canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d');
    const wide=image.naturalWidth>image.naturalHeight;
    stock(c,wide?group.paper:'#fffaf0');
    const label=pick.title.replace('Enersave · ','');
    if(wide){
      line(c,'0'+(group.picks.indexOf(pick)+1)+'  /  0'+group.picks.length,38,78,34,450);
      line(c,label,34,175,74,506);
      c.fillStyle='#fffaf0';c.fillRect(0,231,576,340);
      c.drawImage(image,0,239,576,324);
      line(c,pick.credit,36,657,40,503);
    }else{
      c.save();c.beginPath();c.roundRect(17,17,542,668,12);c.clip();
      const pos={'fruit-pomegranate':.18,'fruit-sugar-apple':.18,'fruit-avocado':.18,hummingbird:.52};
      if(pick.id==='bold-ones-walkthrough'){
        c.fillStyle='#f6f6f6';c.fillRect(17,17,542,668);
        const w=668*image.naturalWidth/image.naturalHeight;
        c.drawImage(image,(576-w)/2,17,w,668);
      }else windowPrint(c,image,17,17,542,668,pos[pick.id]);
      c.restore();
    }
    rule(c,709);
    line(c,wide?'Enersave':label,34,791,46,375);
    line(c,pick.duration,544,791,42,103,'right');
    c.globalCompositeOperation='destination-out';
    for(const x of [0,576]){c.beginPath();c.arc(x,709,13,0,Math.PI*2);c.fill();}
    return canvas;
  }
  function printJacket(group,image){
    const c=jacket.getContext('2d');
    c.save();c.clearRect(0,0,576,840);stock(c,group.paper);
    c.fillStyle='#29183c';
    c.fillRect(0,0,576,110);
    c.fillStyle=group.paper;c.font='580 33px Outfit, sans-serif';
    c.textAlign='center';c.fillText('K A H N E C    F I L M S',288,67,480);
    const pos={orchard:.411,field:.165,animation:.5,campaign:0};
    windowPrint(c,image,0,110,576,324,pos[group.id],group.id==='campaign'?1.07:1);
    c.fillStyle=group.paper;c.beginPath();c.arc(288,434,30,0,Math.PI);c.fill();
    line(c,group.lines[0],39,566,91,496);
    line(c,group.lines[1],39,653,91,496);
    rule(c,711);
    line(c,group.picks.length+' films',42,793,42,263);
    line(c,'Open ↗',533,793,42,215,'right');
    c.restore();
  }
  async function prepare(group,buttons){
    const images=buttons.map(card=>card.querySelector('img'));
    await Promise.all([...images.map(img=>img.decode()),document.fonts.ready]);
    if(buttons!==cards || !pack.open) return null;
    const faces=images.map((image,i)=>print(group.picks[i],group,image));
    faces.forEach((face,i)=>buttons[i].replaceChildren(face));
    return {faces,image:images[0]};
  }
  async function deal(group,buttons){
    const prints=prepare(group,buttons).catch(()=>null);
    if(reduced.matches||!window.WebGL2RenderingContext || document.hidden)return;
    const controller=pending=new AbortController(),signal=controller.signal;
    let timer;
    const limit=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(pending===controller)settle()},ms)};
    try{
      const context=effect.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
      if(!context||context.isContextLost()||!jacket.getContext('2d'))return;
      pack.dataset.dealing='opening';
      limit(1700);
      const module=import('./pack-deal.js?v=views-1212');
      const cover=origin.querySelector('.sleeve-print:last-child img');
      if(cover.complete && cover.naturalWidth){
        printJacket(group,cover);jacket.hidden=false;
      }
      const [scene,printed]=await Promise.all([module,prints]);
      if(signal.aborted || !printed) return;
      printJacket(group,printed.image);
      limit(2650);
      await scene.openSleeve({context,effect,jacket,faces:printed.faces,cards:buttons,table,signal});
    }catch{
      // An unavailable optional module leaves a working HTML spread.
    }finally{
      clearTimeout(timer);
      if(controller===pending)settle();
    }
  }
  function openPack(group,launch){
    if(pack.open) return;
    active=group;origin=launch;viewY=window.scrollY;
    origin.setAttribute('data-pack-active','');
    pack.style.setProperty('--accent',group.paper);
    pack.dataset.size=group.picks.length;
    find('#pack-title').textContent=group.name;
    for(const card of cards)card.remove();
    cards=group.picks.map((pick,i)=>{
      const card=document.createElement('button');
      card.type='button';card.className='pack-card';
      card.dataset.pick=pick.id;
      card.setAttribute('aria-label',pick.title+', '+pick.duration);
      const slot=i-(group.picks.length-1)/2;
      card.style.setProperty('--slot',slot);
      card.style.setProperty('--side',Math.abs(slot));
      card.innerHTML='<img alt="" draggable="false"><span></span>';
      card.querySelector('img').src=pick.src;
      card.querySelector('span').textContent=pick.title;
      card.addEventListener('click',()=>choose(i,true));
      table.insertBefore(card,jacket);
      return card;
    });
    choose(group.selection??0,false,false);
    document.documentElement.classList.add('in-pack');
    pack.showModal();pack.scrollTop=0;
    cards[current].focus({preventScroll:true});
    deal(group,cards);
  }
  find('.pack-prev').addEventListener('click',()=>choose(current-1));
  find('.pack-next').addEventListener('click',()=>choose(current+1));
  pack.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Tab')settle();
    if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();
      choose(e.key==='End'?cards.length-1:e.key==='Home'?0:current+(e.key==='ArrowLeft'?-1:1),true);
    }
  });
  table.addEventListener('pointerdown',()=>{if(pending)settle()});
  find('#close-pack').addEventListener('click',()=>pack.close());
  play.addEventListener('click',()=>{
    settle();
    player.dataset.programme=active.ids.join(' ');
    active.picks[current].film.click();
  });
  player.addEventListener('close',()=>{
    if(!pack.open)return;
    const index=active.picks.findIndex(p=>p.title===player.querySelector('#video-title').textContent);
    if(index>=0 && index!==current)choose(index,false,false);
    play.focus({preventScroll:true});
  });
  pack.addEventListener('close',()=>{
    if(pack.open)return;
    settle();
    document.documentElement.classList.remove('in-pack');
    origin.removeAttribute('data-pack-active');
    origin.focus({preventScroll:true});
    if(Math.abs(window.scrollY-viewY)>1)window.scrollTo({top:viewY,behavior:'instant'});
  });
  reduced.addEventListener('change',settle);
  window.addEventListener('resize',settle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()});
  window.addEventListener('pagehide',()=>{if(pack.open)pack.close()});
})();
