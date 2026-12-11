/* Visual narrative only. Native document scrolling, no snapping or scroll lock. */
(() => {
 const header=document.querySelector('.site-header');
 const hero=document.querySelector('.hero'), product=document.querySelector('.story-thesis');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');let frame=0;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const update=()=>{
  frame=0;const y=window.scrollY,height=hero?.offsetHeight,productTop=product?.getBoundingClientRect().top;
  header?.classList.toggle('is-scrolled',y>40);if(!hero)return;
  const progress=reduced.matches?0:clamp(y/(height*.85));
  hero.style.setProperty('--hero-progress',progress.toFixed(4));hero.classList.toggle('is-transitioning',progress>0);
  if(product){const enter=clamp((innerHeight-productTop)/(innerHeight*.8));product.style.setProperty('--ghost-opacity',reduced.matches?'0':(.028*(1-enter)).toFixed(4));}
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);update();
 // Each stage is a disclosure, not an assertion of an implemented runtime state.
 const steps=[...document.querySelectorAll('.paradigm-step')];
 steps.forEach(step=>step.addEventListener('toggle',()=>{if(step.open)steps.filter(x=>x!==step).forEach(x=>x.open=false);}));
 // Hover highlights the stage; click/Enter expands it without hover-driven layout jumps.
 const reveals=[...document.querySelectorAll('main .section-intro,main .concept-row,main .publication,main .tech-list,main .story-reveal')];
 let observer;
 if('IntersectionObserver'in window&&!reduced.matches){
  observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}}),{threshold:.04,rootMargin:'0px 0px 45px 0px'});
  reveals.forEach(el=>{el.classList.add('story-pending');observer.observe(el);});
 }
 reduced.addEventListener('change',e=>{if(e.matches){reveals.forEach(el=>el.classList.add('is-visible'));observer?.disconnect();}});
 const index=document.querySelector('.evidence-index');
 if(index&&'IntersectionObserver'in window){
  const links=[...index.querySelectorAll('a')];const targets=links.map(a=>document.querySelector(a.hash)).filter(Boolean);
  const evidenceObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)links.forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}),{rootMargin:'-18% 0px -40% 0px',threshold:0});
  targets.forEach(el=>evidenceObserver.observe(el));
 }
})();
