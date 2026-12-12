(() => {
  'use strict';
  const homeRoutes={
    services:'services.html#services',results:'work.html#results',about:'about.html#about',contact:'contact.html#contact',
    'marketing-partner':'marketing-partner.html#marketing-partner','monthly-support':'marketing-partner.html#monthly-support',
    'paid-advertising':'paid-advertising.html#paid-advertising','creative-digital':'creative-projects.html#creative-digital',
    'creative-strategy':'creative-strategy.html#creative-strategy','how-we-work':'creative-strategy.html#how-we-work','ideas-title':'creative-strategy.html#ideas-title',
    'specialist-services':'creative-projects.html#specialist-services','ai-training':'creative-projects.html#ai-training','learning-work':'creative-projects.html#learning-work','custom-projects':'creative-projects.html#custom-projects',
    support:'paid-advertising.html#support','meta-ads':'paid-advertising.html#meta-ads',audit:'paid-advertising.html#audit',foundations:'paid-advertising.html#foundations','quick-services':'services.html#service-catalog'
  };
  const redirectLegacy=()=>{
    const file=location.pathname.split('/').pop(),hash=location.hash.slice(1);
    let destination='';
    if(file===''||file==='index.html')destination=homeRoutes[hash]||(!hash&&new URLSearchParams(location.search).has('service')?'contact.html#contact':'');
    if(file==='services.html'&&hash==='campaign-estimator')destination='paid-advertising.html#campaign-estimator';
    if(file==='services.html'&&hash==='creative-strategy')destination='creative-strategy.html#creative-strategy';
    if(!destination)return false;
    const next=new URL(destination,location.href);next.search=location.search;location.replace(next.href);return true;
  };
  const revealHash=()=>{
    if(redirectLegacy()||history.state?.kahnecView)return;
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    if(!id)return;
    requestAnimationFrame(()=>{
      const target=document.getElementById(id);if(!target)return;
      if (target.matches('.capability-panels [role=tabpanel]')) {
        document.querySelector('#studio').scrollIntoView({block:'start',behavior:'instant'});
        return;
      }
      for(let ancestor=target.parentElement;ancestor;ancestor=ancestor.parentElement)if(ancestor.tagName==='DETAILS')ancestor.open=true;
      const panel=target.closest('[data-tab-panel]');if(panel){const tab=document.querySelector('[data-tab="'+panel.dataset.tabPanel+'"]');if(tab)tab.click();}
      target.scrollIntoView({block:'start',behavior:'instant'});
    });
  };
  if(redirectLegacy())return;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',revealHash,{once:true});else revealHash();
  window.addEventListener('hashchange',revealHash);

  // Store a snapshot on the *entry being left*. The same URL can appear several
  // times in history with different layouts. Never persist form values.
  if (!['', 'index.html', 'work.html'].includes(location.pathname.split('/').pop())) return;
  const select = selector => document.querySelector(selector);
  const focusables = () => Array.from(document.querySelectorAll('main a[href], main button, main input[type=radio]'));
  const state = () => history.state?.kahnecView;
  const save = control => {
    const snapshot = {
      layout: select('.view-switch [aria-pressed=true]')?.id,
      category: select('.filters [aria-pressed=true]')?.dataset.filter,
      service: select('.capability-tabs [aria-selected=true]')?.id,
      proof: select('[data-proof-tabs] [aria-selected=true]')?.id,
      device: select('#web-desktop:checked, #web-mobile:checked')?.id,
      focus: focusables().indexOf(control),
      y: window.scrollY, width: window.innerWidth
    };
    history.replaceState({...history.state, kahnecView:snapshot},'');
  };
  document.addEventListener('click', e=>{
    const link=e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target==='_blank') return;
    if (link.origin!==location.origin) return;
    const control=link.closest('dialog') ? (select('#film-pack[open]') ? select('[data-pack-active]') : select('[data-film-source]')) : link;
    save(control);
  });
  const show = id => {
    const item = document.getElementById(id);
    if (item && !item.matches('[aria-pressed=true], [aria-selected=true], :checked')) item.click();
  };
  let frame;
  function restore() {
    const saved = state();
    if (!saved) return;
    document.documentElement.dataset.returning='';
    show(saved.layout);
    show(saved.service);
    show(saved.proof);
    if (saved.device) show(saved.device);
    const filter = [...document.querySelectorAll('[data-filter]')].find(button => button.dataset.filter===saved.category);
    if (filter && filter.getAttribute('aria-pressed')!=='true') filter.click();
    const position=()=>{
      if (state()?.y!==saved.y) return;
      window.scrollTo({top:saved.y,behavior:'instant'});
      const target=focusables()[saved.focus];
      if(target?.getClientRects().length) {
        target.focus({preventScroll:true});
        const rect=target.getBoundingClientRect();
        if (saved.width!==window.innerWidth && (rect.top<80 || rect.bottom>innerHeight)) target.scrollIntoView({block:'center',behavior:'instant'});
      }
    };
    position();
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      position();
      delete document.documentElement.dataset.returning;
    });
  }
  if (state()) document.documentElement.dataset.returning='';
  document.addEventListener('DOMContentLoaded',restore);
  window.addEventListener('pageshow',restore);
  window.addEventListener('popstate',restore);
})();
