(() => {
 const root=document.documentElement, system=matchMedia('(prefers-color-scheme: light)');let chosen;
 try { chosen=localStorage.getItem('sim2stage-theme'); } catch {}
 const apply=theme=>{
  root.dataset.theme=theme;
  document.querySelectorAll('link[data-dark-asset][data-light-asset]').forEach(x=>x.href=theme==='light'?x.dataset.lightAsset:x.dataset.darkAsset);
  const button=document.querySelector('.theme-toggle');
  if(button){button.textContent=theme==='dark'?button.dataset.light:button.dataset.dark;button.setAttribute('aria-label',theme==='dark'?button.dataset.toLight:button.dataset.toDark);}
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='dark'?'#09080d':'#f9f7fb';
 };
 apply(chosen==='light'||chosen==='dark'?chosen:system.matches?'light':'dark');
 document.addEventListener('DOMContentLoaded',()=>{
  apply(root.dataset.theme);
  document.querySelector('.theme-toggle')?.addEventListener('click',()=>{chosen=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('sim2stage-theme',chosen);}catch{}apply(chosen);});
 });
 system.addEventListener('change',()=>{if(!chosen)apply(system.matches?'light':'dark');});
})();
