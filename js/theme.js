/* 在畫面出現前套用深色模式與字體大小，避免先閃一下白色 */
/* 被別的網站嵌入時不執行，避免誘導點擊 */
if(window.top!==window.self){window.stop();document.documentElement.innerHTML='<body style="font:18px sans-serif;padding:24px"><p>為了安全，英文自學簿不能嵌在其他網頁裡。</p><p><a target="_blank" rel="noopener" href="./">直接開啟</a></p></body>'}else
(()=>{const r=document.documentElement,q=matchMedia('(prefers-color-scheme: dark)');let s={};
window.applyLook=x=>{if(x)s=x;const d=s.theme==='dark'||(s.theme!=='light'&&q.matches);r.dataset.theme=d?'dark':'light';r.dataset.size=s.size||1;document.querySelector('meta[name="theme-color"]').content=d?'#134c3a':'#1d6b52'};
try{s=JSON.parse(localStorage.getItem('english-notebook-v1'))?.set||{}}catch(e){}
applyLook();q.addEventListener('change',()=>applyLook())})();
