/* Static locale URLs supply the content; preference is only a convenience. */
(() => {
 const locale=document.documentElement.dataset.locale||'en';
 if(location.pathname==='/'){
  try{if(localStorage.getItem('sim2stage-language')==='zh-CN'){location.replace('/zh-CN/'+location.search+location.hash);return;}}catch{}
 }
 try{localStorage.setItem('sim2stage-language',locale);}catch{}
 document.querySelectorAll('[data-language]').forEach(link=>{
  if(location.hash)link.hash=location.hash;
  link.addEventListener('click',()=>{try{localStorage.setItem('sim2stage-language',link.dataset.language);}catch{}});
 });
 addEventListener('hashchange',()=>document.querySelectorAll('[data-language]').forEach(link=>link.hash=location.hash));
})();
