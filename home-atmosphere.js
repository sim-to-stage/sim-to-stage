/* Measure document coordinates only on layout changes; normal scroll stays native. */
(() => {
  const body=document.body;
  if(!body.classList.contains('opening-continuity'))return;
  const hero=body.querySelector('.hero');
  const thesis=body.querySelector('.story-thesis');
  const paradigm=body.querySelector('.story-paradigm');
  if(!hero||!thesis||!paradigm)return;
  const footer=body.querySelector('.site-footer');
  let frame=0;
  const update=()=>{
    frame=0;
    const top=body.getBoundingClientRect().top;
    const heroBox=hero.getBoundingClientRect();
    const paradigmBox=paradigm.getBoundingClientRect();
    const values={
      '--opening-hero-end':heroBox.bottom-top,
      '--opening-paradigm-start':paradigmBox.top-top,
      '--opening-end':paradigmBox.bottom-top
    };
    if(document.documentElement.dataset.theme==='light'&&footer) {
      const inset=Number.parseFloat(getComputedStyle(thesis).paddingTop)||0;
      values['--blush-start']=thesis.getBoundingClientRect().top-top+inset-140;
      values['--blush-end']=footer.getBoundingClientRect().top-top;
    }
    for(const [key,value] of Object.entries(values)) {
      const pixels=value.toFixed(3)+'px';
      if(body.style.getPropertyValue(key)!==pixels)body.style.setProperty(key,pixels);
    }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();
  if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);[body,hero,thesis,paradigm,footer].filter(Boolean).forEach(el=>observer.observe(el,{box:'border-box'}))}
  const themeObserver=new MutationObserver(schedule);
  themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  addEventListener('resize',schedule,{passive:true});
  document.fonts?.ready.then(schedule);
})();
