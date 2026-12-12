var l=document.querySelector(".capability-tabs"),o=[...l.querySelectorAll('[role="tab"]')],h=[...document.querySelectorAll('.capability-panels > [role="tabpanel"]')],E=matchMedia("(prefers-reduced-motion: reduce)"),b="cubic-bezier(.16,1,.3,1)",u=Math.max(0,o.findIndex(t=>t.getAttribute("aria-selected")==="true")),c=null,s=[];function A(t){let n=t.getBoundingClientRect(),e=l.getBoundingClientRect();n.left<e.left+6?l.scrollLeft-=e.left+6-n.left:n.right>e.right-6&&(l.scrollLeft+=n.right-e.right+6)}function p(t){t.setAttribute("hidden","until-found")}function m(t){t.inert=!1,t.classList.remove("is-leaving"),p(t)}function L(){let t=s;s=[],t.forEach(n=>n.cancel()),c&&(m(c),c=null)}function d(t,n,e){if(!t)return null;let i=t.animate(n,e);return s.push(i),i.finished.then(()=>{s=s.filter(a=>a!==i)},()=>{}),i}function S(t,n,e){let i=e?18:-18;c=t,t.inert=!0,t.classList.add("is-leaving");let a=d(t.firstElementChild,[{opacity:1,transform:"none"},{opacity:0,transform:`translateX(${-i/2}px)`}],{duration:130,easing:"ease-in",fill:"forwards"});a.finished.then(()=>{c===t&&(m(t),c=null),a.cancel()},()=>{});let y=n.querySelector(".capability-visual > :first-child");d(y,[{clipPath:e?"inset(0 100% 0 0)":"inset(0 0 0 100%)",transform:`translateX(${i}px)`},{clipPath:"inset(0 0 0 0)",transform:"none"}],{duration:300,delay:50,easing:b,fill:"backwards"}),d(n.querySelector(".capability-visual > figcaption"),[{opacity:0},{opacity:1}],{duration:200,delay:170,fill:"backwards"}),n.querySelectorAll(".capability-copy > *").forEach((r,f)=>{d(r,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],{duration:220,delay:80+f*30,easing:b,fill:"backwards"})})}function g(t,{instant:n=!1}={}){let e=o.indexOf(t);if(e<0||(o.forEach((r,f)=>{r.setAttribute("aria-selected",String(f===e)),r.toggleAttribute("focusgroupstart",f===e)}),A(t),e===u))return;L();let i=h[u],a=h[e],y=e>u;u=e,a.removeAttribute("hidden"),h.forEach(r=>{r!==a&&r!==i&&p(r)}),n||E.matches||typeof a.animate!="function"?p(i):S(i,a,y)}l.addEventListener("focusin",t=>{o.includes(t.target)&&g(t.target)});o.forEach(t=>t.addEventListener("click",()=>g(t)));h.forEach((t,n)=>t.addEventListener("beforematch",()=>g(o[n],{instant:!0})));

function selectLinkedService(fragment) {
  const panelIndex = h.findIndex(panel => `#${panel.id}` === fragment);
  if (panelIndex !== -1) g(o[panelIndex], { instant: true });
}

selectLinkedService(window.location.hash);
window.addEventListener("hashchange", () => selectLinkedService(window.location.hash));
document.querySelectorAll(".opening-services a").forEach(link => {
  link.addEventListener("click", () => selectLinkedService(link.hash));
});

if(!Object.hasOwn(HTMLElement.prototype,"focusGroup")){let{polyfill:t}=await import("./index-shadowless-TUHIFR6N.js");t(l)}
