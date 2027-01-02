/* 影片跟讀：用自己的影片或聲音檔配字幕，逐句跟讀或聽寫。檔案只在這個分頁開啟，不上傳、不儲存 */
const VSUB=2e6,VCUES=3000;
/* 字幕檔的文字編碼：先看檔頭，再試 UTF-8，不行就當成 Big5 */
function subText(buf){const b=new Uint8Array(buf);if(b[0]===255&&b[1]===254)return new TextDecoder('utf-16le').decode(b);if(b[0]===254&&b[1]===255)return new TextDecoder('utf-16be').decode(b);try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('big5').decode(b)}}
const subTime=t=>{const m=/^(?:(\d{1,3}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/.exec(t.trim());return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3])+(+m[4].padEnd(3,'0'))/1000:NaN};
const subClean=s=>s.replace(/<[^<>]*>/g,'').replace(/\{[^{}]*\}/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\ufeff]/g,' ').replace(/\s+/g,' ').trim();
/* SRT 和 VTT：逐行讀。中文行當作翻譯，英文短句接成完整句子 */
function parseSubs(text){const raw=[];let cur=null,last='';
  for(const line of String(text).split(/\r\n|\r|\n/)){const k=line.indexOf('-->');
    if(k>=0){const s=subTime(line.slice(0,k)),e=subTime(line.slice(k+3));cur=s>=0&&e>s?{s,e,en:'',zh:''}:null;if(cur)raw.push(cur);if(raw.length>VCUES*4)break;continue}
    if(!line.trim()){cur=null;continue}if(!cur)continue;
    const t=subClean(line).slice(0,300);if(!t)continue;
    if(/[\u3400-\u9fff]/.test(t)){cur.zh=(cur.zh+' '+t).trim().slice(0,400);continue}
    const u=t.replace(/^[-–—]\s*/,'').replace(/^>>\s*/,'');if(!/[A-Za-z]/.test(u)||/^[[(♪#*][^\])]*[\])♪#*]?$/.test(u)||u===last)continue;last=u;cur.en=(cur.en+' '+u).trim().slice(0,500)}
  const L=[];for(const c of raw.sort((a,b)=>a.s-b.s)){const p=L.at(-1);
    if(!c.en){if(c.zh&&p&&c.s<p.e&&!p.zh)p.zh=c.zh;continue}
    if(p&&!/[.?!…]["”’']?$/.test(p.en)&&c.s-p.e<.8&&c.e-p.s<=12&&p.en.length+c.en.length<180){p.en+=' '+c.en;p.e=c.e;p.zh=(p.zh+' '+c.zh).trim();continue}
    L.push({...c})}
  return L.slice(0,VCUES)}
const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
let clip=null; // 目前的檔案，只留在記憶體，重新整理就消失
function videoPage(){if(clip)return videoRun();
  view(`<h1>影片跟讀</h1><p class="lead">用自己的影片、Podcast 和英文字幕檔，一句一句跟讀或聽寫。</p>
   <form id="vf" class="set mform"><label for="v1">影片或聲音檔</label><input type="file" id="v1" accept="video/*,audio/*"><label for="v2">字幕檔（.srt 或 .vtt）</label><input type="file" id="v2"><span></span><button class="btn main" style="width:fit-content">開始</button></form><p id="vh" role="status"></p>
   <ul class="muted"><li>檔案只在這個畫面開啟，不會上傳，也不會儲存。離開網頁後要重新選檔。</li><li>影片建議用 MP4，聲音用 MP3 或 M4A。</li><li>字幕要是英文，或中英對照。很多影片網站和 Podcast 會提供字幕檔下載。</li><li>不提供線上影片網址播放，請使用自己有權使用的檔案。</li></ul>`,'影片跟讀');
  $('#vf').onsubmit=async e=>{e.preventDefault();const a=$('#v1').files[0],b=$('#v2').files[0],say=m=>{if($('#vh'))$('#vh').textContent=m};if(!a||!b)return say('請選好影片或聲音檔，以及字幕檔。');if(b.size>VSUB)return say('字幕檔太大，請確認選的是 .srt 或 .vtt 檔。');
    let L=[];try{L=parseSubs(subText(await b.arrayBuffer()))}catch(x){}if(!$('#vf'))return;if(!L.length)return say('這個檔案裡沒有找到英文字幕，請確認是 .srt 或 .vtt 檔。');clip={f:a,L,k:0,off:0,m:'say',hide:false};videoRun()}}
function videoRun(){const c=clip,L=c.L,url=URL.createObjectURL(c.f);let stop=null,iv=0,mine=false,seen=new Set();
  view(`<div class="hd"><h1>影片跟讀</h1><button class="btn quiet" id="vq">換檔案</button></div>${tabs('',c.m,[['say','跟讀'],['dict','聽寫']])}
   <video id="vv" class="vid" src="${url}" playsinline controls preload="metadata"></video><p id="vm" role="status" class="muted"></p>
   <div class="row"><button class="btn main" id="vp">${I.play}播放這句</button><button class="btn" id="va">上一句</button><button class="btn" id="vb">下一句</button></div>
   <div class="row" style="margin:12px 0;gap:6px 20px"><label><input type="checkbox" id="vs"> 慢速</label><label id="vhl"><input type="checkbox" id="vx" ${c.hide?'checked':''}> 先遮住字幕</label></div>
   <div id="vc"></div><details class="bulk"><summary>字幕和聲音對不上</summary><div class="row" style="margin-top:10px"><button class="btn" data-of="-0.5">字幕提早 0.5 秒</button><button class="btn" data-of="0.5">字幕延後 0.5 秒</button><span class="muted" id="vo1"></span></div></details>
   <h2>全部句子（${L.length}）</h2><p class="muted" id="vl0" hidden>聽寫時先不顯示，切換到「跟讀」就能看。</p><ol class="cues" id="vl">${L.map((x,i)=>`<li><button data-cu="${i}"><span class="muted small">${clock(x.s)}</span> <span class="en" lang="en">${esc(x.en)}</span></button></li>`).join('')}</ol>`,'影片跟讀');
  const v=$('#vv'),halt=()=>{clearInterval(iv);iv=0;stop=null},
  play=()=>{const x=L[c.k];halt();stopSay();mine=true;v.playbackRate=$('#vs').checked?.7:1;v.currentTime=Math.max(0,x.s+c.off-.05);stop=Math.max(.2,x.e+c.off+.12);v.play()?.catch?.(()=>{});iv=setInterval(()=>{if(!v.isConnected)return halt();if(stop!==null&&!v.seeking&&v.currentTime>=stop){v.pause();halt()}},40)},
  cue=()=>{const x=L[c.k],dict=c.m==='dict';$$('#vl .cur').forEach(e=>{e.classList.remove('cur');e.removeAttribute('aria-current')});const b=$(`[data-cu="${c.k}"]`);b.classList.add('cur');b.setAttribute('aria-current','true');const box=$('#vl');box.scrollTop+=b.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2;
    $('#vl').hidden=dict;$('#vl0').hidden=!dict;$('#vhl').hidden=dict;const text=`<p class="en" lang="en">${en(x.en)}</p>${x.zh?`<p class="muted">${esc(x.zh)}</p>`:''}`;
    $('#vc').innerHTML=`<p class="muted small">第 ${c.k+1} 句，共 ${L.length} 句</p>${dict?`<form id="vd"><textarea id="vt" lang="en" rows="2" maxlength="600" aria-label="輸入聽到的句子" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="聽到什麼就寫什麼"></textarea><div class="row" style="margin-top:10px"><button class="btn main">檢查</button><button type="button" class="btn quiet" id="vz">看答案</button></div></form><div id="vr"></div>`:`<div class="ex" id="ve" ${c.hide?'hidden':''}>${text}</div>${c.hide?'<button class="btn quiet" id="vw">看字幕</button>':''}<div id="mic" style="margin-top:14px"></div>`}`;
    const once=(kind,ok)=>{const id=kind+c.k;if(seen.has(id))return;seen.add(id);logAnswer(kind,ok);markDone('_',0,kind)};
    if(dict){const end=h=>{$('#vr').innerHTML=h;$('#vr').scrollIntoView({block:'nearest'})};$('#vd').onsubmit=e=>{e.preventDefault();const t=$('#vt').value.trim();if(!t){toast('先寫下聽到的內容');return}const r=compare(x.en,t);once('listen',r.pct>=80);end(`<div class="fb ${r.exact?'':r.pct>=80?'mid':'no'}" role="status"><p><b>${r.exact?'全部正確':`相符 ${r.pct}%`}</b></p><p class="diff">${r.html}</p>${r.exact?'':'<p class="small">畫線的是漏掉或寫得不一樣的字。</p>'}${x.zh?`<p>${esc(x.zh)}</p>`:''}</div>`)};$('#vz').onclick=()=>end(`<div class="ex">${text}</div>`);
      $('#vt').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#vd').requestSubmit()}}}
    else{if($('#vw'))$('#vw').onclick=()=>{$('#ve').hidden=false;$('#vw').remove()};micBox($('#mic'),()=>{},()=>once('speak',true),true)}},
  jump=(k,p=true)=>{c.k=(k+L.length)%L.length;cue();if(p)play()};
  /* 直接用播放器的按鈕時，畫面跟著目前播到的句子 */
  v.onseeking=()=>{if(mine)mine=false;else halt()};v.ontimeupdate=()=>{if(stop!==null||v.paused||c.m==='dict')return;const t=v.currentTime-c.off,k=L.findIndex(x=>t>=x.s&&t<x.e);if(k>=0&&k!==c.k&&!$('#mic .rec'))jump(k,false)};
  v.onerror=()=>{$('#vm').textContent='這個瀏覽器無法播放這種格式。影片請改用 MP4（H.264），聲音請改用 MP3 或 M4A。'};v.onloadedmetadata=()=>{if(!v.videoWidth)v.classList.add('aud');const over=L.filter(x=>x.s>v.duration).length;if(over>L.length/3)$('#vm').textContent='字幕的時間比影片長，請確認兩個檔案是同一部。'};
  $('#vp').onclick=play;$('#va').onclick=()=>jump(c.k-1);$('#vb').onclick=()=>jump(c.k+1);$('#vs').onchange=()=>{v.playbackRate=$('#vs').checked?.7:1};$('#vx').onchange=e=>{c.hide=e.target.checked;cue()};
  $('#vq').onclick=()=>{clip=null;route()};const off=()=>{$('#vo1').textContent=c.off?`目前${c.off>0?'延後':'提早'} ${Math.abs(c.off)} 秒`:''};on('[data-of]',e=>{c.off=Math.max(-30,Math.min(30,c.off+ +e.dataset.of));off();play()});on('[data-cu]',e=>jump(+e.dataset.cu));
  $$('.seg button',main).forEach(b=>b.onclick=()=>{c.m=b.dataset.tab.slice(1);$$('.seg button',main).forEach(x=>x.setAttribute('aria-pressed',x===b));halt();v.pause();cue()});
  $('#vc').addEventListener('click',e=>{if(e.target.closest('#mic button')){halt();v.pause()}},true);
  onLeave(()=>{halt();v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url)});off();cue()}
