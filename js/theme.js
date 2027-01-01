/* 在畫面出現前套用深色模式與字體大小，避免先閃一下白色 */
(()=>{const r=document.documentElement,q=matchMedia('(prefers-color-scheme: dark)');let s={};
window.applyLook=x=>{if(x)s=x;const d=s.theme==='dark'||(s.theme!=='light'&&q.matches);r.dataset.theme=d?'dark':'light';r.dataset.size=s.size||1;document.querySelector('meta[name="theme-color"]').content=d?'#134c3a':'#1d6b52'};
try{s=JSON.parse(localStorage.getItem('english-notebook-v1'))?.set||{}}catch(e){}
applyLook();q.addEventListener('change',()=>applyLook())})();
