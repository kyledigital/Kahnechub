import {actor,web} from './silk.js';

const markup=`
   <div class="silk docked waiting">
    ${web}
    <div class="swing"><i></i>
      <div class="rider"><button type="button" class="friend" aria-label="Replay Anansi’s entrance" title="Replay Anansi’s entrance">${actor}</button></div>
    </div>
    <div hidden class="speech">
     <button type="button" class="banter"><strong></strong><small>Replay entrance</small></button>
     <button type="button" class="hush" aria-label="Dismiss greeting">×</button>
    </div>
   </div>`;
function weave(scene){
   // Give each spoke and each cross-thread its own drawing time.
   let order=0;
   for(const path of scene.querySelectorAll('.cobweb path')){
     const strokes=path.getAttribute('d').match(/M[^M]+/g);
     for(const d of strokes){
       const strand=path.cloneNode(false);
       strand.setAttribute('d',d);
       strand.setAttribute('pathLength','1');
       strand.style.setProperty('--start',(order<7?order*.09:.59+(9-order)*.22)+'s');
       strand.style.setProperty('--draw',order<7?'.34s':'.47s');
       path.before(strand);order++;
     }
     path.remove();
   }
}
const lines=[
 'Psst! You come fi read, or fi try beat mi?',
 'Just one game. Who reads books anyway?',
 'Bet you can’t get my first question right.',
 'You still here? Good. Mi have a joke for you.'
];

// Learn Jamaica's public SVG, weave and arrival sequence, isolated from the studio styles.
export function mount(host, replay) {
  const root=host.attachShadow({mode:'open'});
  const css=document.createElement('link');
  css.rel='stylesheet';
  css.href=new URL('../../css/anansi.css',import.meta.url).href;
  const frame=document.createElement('div');
  frame.className='inner';
  frame.hidden=true;
  frame.innerHTML=markup;
  const get=selector=>frame.querySelector(selector);
  const scene=get('.silk'), bubble=get('.speech'), friend=get('.friend');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let line=0, started=false, timer;
  weave(scene);
  function dock() {
    clearTimeout(timer);
    if(bubble.contains(root.activeElement))friend.focus({preventScroll:true});
    bubble.hidden=true;
    scene.className='silk docked';
    replay.textContent=reduced.matches?'Play entrance':'Replay entrance';
  }
  function climb() {
    if(bubble.contains(root.activeElement)){
      timer=setTimeout(climb,400);
      return;
    }
    bubble.hidden=true;
    scene.className='silk climbing';
    timer=setTimeout(dock,1340);
  }
  function play() {
    dock();
    started=true;
    void scene.offsetWidth;
    scene.className='silk arriving';
    get('.banter strong').textContent=lines[line++%lines.length];
    bubble.hidden=false;
    bubble.inert=true;
    replay.textContent='Stop entrance';
    timer=setTimeout(()=>{
      bubble.inert=false;
      timer=setTimeout(climb,4240);
    },3040);
  }
  function stopOrPlay() {
    if(scene.classList.contains('docked'))play();
    else dock();
  }
  get('.hush').onclick=dock;
  get('.banter').onclick=friend.onclick=get('.cobweb').onclick=play;
  replay.onclick=stopOrPlay;
  reduced.addEventListener('change', dock);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)dock()});
  css.onload=()=>{
    dock();
    frame.hidden=false;
    replay.hidden=false;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)dock();
        else if(!started && !reduced.matches && !document.hidden && entry.intersectionRatio>=.6)play();
      }
    },{threshold:[0,.6]});
    observer.observe(host);
  };
  root.append(css,frame);
}
