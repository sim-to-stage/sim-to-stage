/* Navigation disclosure pattern: native links retain their normal behaviour. */
(() => {
 const nav=document.querySelector('.site-navigation'), toggle=document.querySelector('.mobile-nav-toggle');
 if(!nav||!toggle)return;
 const mobile=matchMedia('(max-width:1000px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const items=[...nav.querySelectorAll('.nav-item')];let timer;
 const close=(item)=>{item.querySelector('.nav-disclosure').setAttribute('aria-expanded','false');item.querySelector('.subnav').hidden=true;};
 const closeAll=()=>items.forEach(close);
 const open=(item)=>{clearTimeout(timer);items.filter(x=>x!==item).forEach(close);item.querySelector('.subnav').hidden=false;item.querySelector('.nav-disclosure').setAttribute('aria-expanded','true');};
 const mobileState=(value)=>{toggle.setAttribute('aria-expanded',String(value));toggle.setAttribute('aria-label',value?toggle.dataset.closeLabel:toggle.dataset.openLabel);toggle.textContent=value?toggle.dataset.closeText:toggle.dataset.openText;nav.dataset.mobileOpen=String(value);if(!value)closeAll();};
 toggle.addEventListener('click',()=>mobileState(toggle.getAttribute('aria-expanded')!=='true'));
 items.forEach(item=>{
  const button=item.querySelector('.nav-disclosure');
  button.addEventListener('click',e=>{if(e.detail>0&&button.dataset.hoverOpened==='true'){delete button.dataset.hoverOpened;open(item);}else button.getAttribute('aria-expanded')==='true'?close(item):open(item);});
  item.addEventListener('pointerenter',e=>{if(!mobile.matches&&e.pointerType!=='touch'){open(item);button.dataset.hoverOpened='true';}});
  item.addEventListener('pointerleave',()=>{if(!mobile.matches)timer=setTimeout(()=>{if(!item.contains(document.activeElement))close(item);},160);});
  item.addEventListener('focusout',()=>setTimeout(()=>{if(!item.contains(document.activeElement))close(item);},0));
  item.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&e.target.closest('.nav-primary-row')){e.preventDefault();open(item);item.querySelector('.subnav a').focus();}if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){e.preventDefault();e.stopPropagation();close(item);button.focus();}});
 });
 nav.addEventListener('click',e=>{if(e.target.closest('a')){closeAll();if(mobile.matches)mobileState(false);}});
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target)){closeAll();if(mobile.matches)mobileState(false);}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){mobileState(false);toggle.focus();}});
 mobile.addEventListener('change',()=>mobileState(false));

})();

/* Email copy controls: native clipboard, then a selection-based fallback. */
(() => {
 const timers=new WeakMap();
 const fallbackCopy=value=>{
  const field=document.createElement('textarea');field.value=value;field.readOnly=true;
  field.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
  const focused=document.activeElement;document.body.append(field);field.select();
  let copied=false;try{copied=document.execCommand('copy');}catch{}
  field.remove();focused?.focus({preventScroll:true});return copied;
 };
 document.querySelectorAll('.copy-email').forEach(button=>{
  button.addEventListener('click',async()=>{
   const status=button.closest('.contact-email-list').querySelector('[role="status"]');
   const label=button.querySelector('span'),value=button.dataset.email;
   clearTimeout(timers.get(button));status.textContent='';status.classList.remove('is-error');button.disabled=true;
   let copied=false;
   try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch{}
   const usedFallback=!copied;
   if(usedFallback)copied=fallbackCopy(value);
   button.disabled=false;
   if(usedFallback)button.focus({preventScroll:true});
   if(copied){
    label.textContent=button.dataset.copiedLabel;button.classList.add('is-copied');
    status.textContent=status.dataset.success+': '+value;
    timers.set(button,setTimeout(()=>{label.textContent=button.dataset.copyLabel;button.classList.remove('is-copied');},2200));
   }else{
    label.textContent=button.dataset.copyLabel;button.classList.remove('is-copied');
    status.textContent=status.dataset.failure;status.classList.add('is-error');
   }
  });
 });
})();
