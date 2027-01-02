/* 中斷後接著做、貼上自己的文章、全站搜尋、定期重測。畫面函式在 app.js 載入後才會執行 */

/* ---------- 中斷後接著做：s 是一般練習，m 是多益模擬，t 是托福模擬，g 是英檢模擬。只存在這台裝置，不匯出也不同步 ---------- */
const Resume=(()=>{const K='english-notebook-resume',DAYS=7;
  const load=()=>{try{const o=JSON.parse(localStorage.getItem(K));return o&&typeof o==='object'?o:{}}catch(e){return {}}};
  const store=o=>{try{Object.keys(o).length?localStorage.setItem(K,JSON.stringify(o)):localStorage.removeItem(K)}catch(e){}};
  const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  const good={s:x=>Array.isArray(x.q)&&x.q.length>0&&x.q.length<400&&int(x.i,1,x.q.length)&&int(x.f,0,400)&&int(x.r,0,x.f)&&Array.isArray(x.w)&&typeof x.title==='string'&&/^#\/[\w\/-]*$/.test(x.home)&&/^[a-z]{1,12}$/.test(x.kind),
    m:x=>Array.isArray(x.q)&&x.q.length===5&&[RESPONSES,DIALOGS,PART5,PART6,READINGS].every((A,k)=>Array.isArray(x.q[k])&&x.q[k].length>0&&x.q[k].every(i=>int(i,0,A.length-1)))&&Array.isArray(x.a)&&x.a.every(Array.isArray)&&int(x.left,1,18e5),
    t:x=>tGood(x),g:x=>gGood(x)};
  const get=()=>{const o=load(),r={};for(const k of ['s','m','t','g'])if(o[k]&&today()-o[k].d<DAYS&&today()>=o[k].d&&good[k](o[k]))r[k]=o[k];return r};
  const put=(k,x)=>store({...get(),[k]:{...x,d:today()}});
  const drop=k=>{if(!k)return store({});const o=get();delete o[k];store(o)};
  /* 一題存成「種類＋內容」，重新打開時照原樣重建 */
  const build=(items,[t,...a])=>{const w=()=>IDX.get(a[0]);
    if(t==='w'){const i=w();return i===undefined||!wItem[a[1]]||!LEVELS[a[2]]?null:a[3]?learnItem(a[1],i,a[2]):W(a[1],i,a[2])}
    if(t==='c'){const i=w();return i===undefined?null:cardItem(items,i)}
    if(t==='q'){const o=QOF.get(a[0]);if(!o)return null;const s=Object.values(SETS).find(x=>x.k===o.t);return a[1]&&s?s.item(o.q,true):wrongItem(a[0])}
    if(t==='m'){const m=S.mine[mineAt(String(a[0]))];return m?mItem(m):null}
    if(t==='s'){const x=T[a[0]]&&DB.X.find(x=>x[0]===a[1]);return x?sentItem(a[0],x):null}
    if(t==='e'){const x=S.sent[sentAt(String(a[0]))];return x?sItem(x):null}
    if(t==='k')return ASK[a[0]]?.q[a[1]]?qkItem(a[0],a[1]):null;
    if(t==='p')return PHRASES[a[0]]?.[1][a[1]]?phraseItem(a[0],a[1]):null;
    if(t==='o')return ROLEPLAYS[a[0]]?.r[a[1]]?roleItem(a[0],a[1]):null;
    if(t==='b')return PAIRS.some(p=>p.includes(a[0])&&p.includes(a[1]))?pairItem(a[0],a[1]):null;
    return null};
  return {get,put,drop,
    keep({title,home,kind,key,items,i,first,right,wrong}){if(!items.every(x=>x.ref))return;
      put('s',{title,home,kind,key,i:Math.min(i,items.length),f:first,r:right,w:wrong.map(x=>items.indexOf(x)).filter(x=>x>=0),q:items.map(x=>x.retry?['r',...x.ref]:x.ref)})},
    start(k){const o=get()[k];if(!o){drop(k);toast('這份練習已經無法接續');return route()}
      if(k==='m')return runMock(o);if(k==='t')return runToefl({q:o.q,k:o.k,a:o.a,left:o.left,on:o.on,...(o.m?{m:{...o.m}}:{})});if(k==='g')return runGept({v:o.v,z:o.z,q:o.q,k:o.k,a:o.a,left:o.left,on:o.on});
      const items=[];let bad=false;for(const r of o.q){let x=null;try{x=r[0]==='r'?build(items,r.slice(1)):build(items,r)}catch(e){}if(!x){bad=true;break}items.push(r[0]==='r'?{...x,retry:true}:x)}
      if(bad){drop(k);toast('這份練習的內容已經更新，無法接續');return route()}
      session({title:o.title,home:o.home,kind:o.kind,key:typeof o.key==='string'?o.key:undefined,items,at:o})},
    box(only){const o=get();return ['s','m','t','g'].filter(k=>o[k]&&(!only||only===k)).map(k=>{const x=o[k],n=k==='m'?x.a.flat().filter(v=>v!=null).length:0;
      return `<div class="fb keep"><p><b>上次還沒做完：${esc(k==='m'?'多益模擬':k==='t'?'托福模擬':k==='g'?`英檢${GV[x.v]}模擬`:x.title)}</b></p><p>${k==='m'?`已經作答 ${n} 題，還剩 ${Math.max(1,Math.round(x.left/6e4))} 分鐘。`:k==='t'?`考到${TSEC[TTYPE[x.q[x.k][0]][1]][0]}的${TTYPE[x.q[x.k][0]][0]}，完成 ${Math.round(100*x.k/x.q.length)}%。`:k==='g'?`考到${TSEC[gSec(x.q[x.k][0])][0]}的${GT[x.q[x.k][0]][0]}，完成 ${Math.round(100*x.k/x.q.length)}%。`:`做完 ${x.i} 題，共 ${x.q.length} 題。`}</p><div class="row"><button class="btn main" data-rz="${k}">接著做</button><button class="btn quiet" data-rx="${k}">不做了</button></div></div>`}).join('')},
    bind(){on('[data-rz]',e=>Resume.start(e.dataset.rz));on('[data-rx]',e=>{drop(e.dataset.rx);e.closest('.keep').remove()})}}})();

/* ---------- 貼上自己的文章：另外存放，不放進進度檔，也不會同步 ---------- */
const Docs=(()=>{const K='english-notebook-docs',MAX=20,LEN=20000;
  const ok=d=>d&&/^[0-9a-f]{16}$/.test(d.id)&&typeof d.t==='string'&&Array.isArray(d.b)&&d.b.length&&d.b.every(x=>typeof x==='string')&&Number.isInteger(d.d);
  const all=()=>{try{const a=JSON.parse(localStorage.getItem(K));return Array.isArray(a)?a.filter(ok).slice(0,MAX):[]}catch(e){return []}};
  const store=a=>{try{a.length?localStorage.setItem(K,JSON.stringify(a)):localStorage.removeItem(K);return true}catch(e){return false}};
  /* 空行分段；同一段裡太長而被硬切的行接回去 */
  const split=s=>s.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00a0]+/g,' ').split(/\n\s*\n/).flatMap(p=>{const r=[];let long=false;for(const l of p.split('\n').map(x=>x.replace(/ +/g,' ').trim()).filter(Boolean)){if(long)r[r.length-1]+=' '+l;else r.push(l);long=l.length>=60&&!/[.!?:]$/.test(l)}return r});
  return {MAX,LEN,all,get:id=>all().find(d=>d.id===id),clear:()=>store([]),remove:id=>store(all().filter(d=>d.id!==id)),
    add(t,s){const b=split(s.slice(0,LEN)),a=all();if((b.join(' ').match(/[A-Za-z]{2,}/g)||[]).length<5)return 'few';if(a.length>=MAX)return 'full';const d={id:newId(),t:oneLine(t,80)||oneLine(b[0],60),b,d:today()};return store([d,...a])?d:'space'}}})();
/* 文章分析：估計難度，挑出還沒學過、和目前程度相近或更難的字 */
function docInfo(d){const seen=new Map(),other=new Set();let n=0;const cover=[0,0,0,0,0,0];
  d.b.forEach(p=>sentences(p).forEach(s=>(s.match(/[A-Za-z][A-Za-z'’-]*/g)||[]).forEach(w=>{n++;const i=find(w);if(i!==undefined){cover[DB.W[i][6]]++;if(!seen.has(i))seen.set(i,w);return}
    if(/^[A-Z]/.test(w)){cover[1]++;return} // 字庫沒有又大寫，多半是人名、地名，不算難字
    if(w.length>2)other.add(w.toLowerCase())})));
  let lv=5,sum=0;for(let l=1;l<6;l++){sum+=cover[l];if(sum>=n*.95){lv=l;break}}
  return {n,lv,fresh:[...seen.keys()].filter(i=>!boxOf(i)&&DB.W[i][6]>=level()-1).sort((a,b)=>DB.W[b][6]-DB.W[a][6]),other:[...other].filter(w=>mineAt(w)<0&&MWORD.test(w)).slice(0,30)}}
function docPage(id,sub){const d=id&&Docs.get(id);
  if(id&&!d)return go('#/doc');
  if(!d){const L=Docs.all();view(`${back('#/read','閱讀')}<h1>自己的文章</h1><p class="lead">貼上英文郵件、新聞或課文，就能點字查意思、聽朗讀、整篇跟讀，並挑出生字。</p>
    <form id="df"><label for="dt">標題（可不填）</label><input type="text" id="dt" maxlength="80" autocomplete="off"><label for="db">英文內容</label><textarea id="db" lang="en" rows="8" maxlength="${Docs.LEN}" spellcheck="false"></textarea><div class="row"><button class="btn main">開始閱讀</button></div><p class="small muted" id="dh" role="status"></p></form>
    <p class="small muted">文章只存在這台裝置的瀏覽器，不會上傳，也不會放進匯出的進度檔。朗讀只用裝置內建的離線語音。最多 ${Docs.MAX} 篇，每篇 ${Docs.LEN.toLocaleString()} 個字元。公司的機密內容，請先確認規定再貼上。</p>
    ${L.length?`<h2>我的文章（${L.length}）</h2><ul class="list">${L.map(x=>`<li><a class="item" href="#/doc/${x.id}"><span><span class="en">${esc(x.t)}</span><small>${new Date(x.d*864e5).toLocaleDateString('zh-TW',{timeZone:'UTC'})}</small></span><span class="go" aria-hidden="true">›</span></a></li>`).join('')}</ul>`:''}`,'自己的文章');
    $('#df').onsubmit=e=>{e.preventDefault();const r=Docs.add($('#dt').value,$('#db').value);if(typeof r==='object')return go('#/doc/'+r.id);$('#dh').textContent={few:'內容太短，請貼上至少五個英文單字。',full:`最多 ${Docs.MAX} 篇，請先刪除不需要的文章。`,space:'瀏覽器的儲存空間不足，請先刪除舊文章。'}[r]};return}
  localOnly=true;onLeave(()=>{localOnly=false});
  if(sub==='follow')return followView(d,{h:'#/doc/'+d.id,n:d.t});
  const f=docInfo(d),wl=f.fresh.slice(0,60);
  view(`${back('#/doc','自己的文章')}<h1 class="en" lang="en">${esc(d.t)}</h1><p class="muted">${f.n} 字，估計難度：${LEVELS[f.lv].n}</p><div class="row" style="margin-bottom:16px"><button class="btn" id="pa">${I.play}朗讀全文</button><button class="btn quiet" id="st">停止</button><a class="btn" href="#/doc/${d.id}/follow">整篇跟讀</a></div>
   <div class="prose en" lang="en">${d.b.map(p=>`<p>${en(p)}</p>`).join('')}</div>
   <h2>這篇的生字（${f.fresh.length}）</h2>${wl.length?`<p class="muted">和你的程度相近或更難、還沒學過的字，較難的排前面。</p><div class="row" style="margin-bottom:12px"><button class="btn main" id="da">全部加入複習</button></div><table class="words"><tbody>${wl.map(i=>`<tr><td style="width:52px">${sayBtn(DB.W[i][0])}</td><td><span class="wd">${esc(DB.W[i][0])}</span></td><td>${esc(DB.W[i][2])}</td><td><button class="btn quiet" data-add="${i}">加入複習</button></td></tr>`).join('')}</tbody></table>`:'<p class="muted">沒有和你程度相近或更難的生字。</p>'}
   ${f.other.length?`<h2>字庫沒有的字</h2><p class="muted">點一下可以加到單字本。</p><div class="row" style="gap:8px">${f.other.map(w=>`<a class="tile" href="#/my/${encodeURIComponent(w)}">${esc(w)}</a>`).join('')}</div>`:''}
   <div class="next" style="justify-content:flex-start"><button class="btn quiet" id="dd">刪除這篇文章</button></div>`,d.t);
  $('#pa').onclick=()=>say(d.b.join(' '));$('#st').onclick=stopSay;
  if($('#da'))$('#da').onclick=e=>{let n=0;wl.forEach(i=>{if(addReview(i))n++});$$('[data-add]',main).forEach(b=>{b.disabled=true;b.textContent='已在複習'});e.target.disabled=true;toast(`已加入 ${n} 個字，今天就能複習`)};
  $('#dd').onclick=()=>{if(!confirm(`要刪除「${d.t}」嗎？刪除後無法復原。`))return;Docs.remove(d.id);toast('已刪除');go('#/doc')}}

/* ---------- 全站搜尋 ---------- */
/* 可以搜尋的功能：[網址, 名稱, 說明, 其他叫法] */
const features=()=>[...HUB.flatMap(g=>g[1].map(x=>x[0]==='toefl'?[...x,'TOEFL 托福模擬考 全真']:x[0]==='mock'?[...x,'TOEIC 多益模擬考']:x[0]==='gept'?[...x,'GEPT 全民英檢 全真']:x)),...Object.entries(GT).map(([t,x])=>['gept/'+t,`英檢${GV[t[0]]}：${x[0]}`,x[5],'GEPT']),...Object.entries(TTYPE).map(([t,x])=>['toefl/'+t,'托福：'+x[0],x[5],'TOEFL']),...Object.entries(SETS).filter(([,s])=>!s.h).map(([k,s])=>[k,s.n,s.d]),...STAB.map(([k,n])=>['speak/'+k,n,'口說']),...LTAB.map(([k,n])=>['listen/'+k,n,'聽力']),...WTAB.map(([k,n])=>['write/'+k,n,'寫作']),
  ['out','匯出單字','存成 Anki 檔或列印','Anki 列印 PDF'],['roots','字首字根與心智圖','用拆解的方式記單字'],['sprint','限時挑戰','60 秒內答對越多越好'],['match','配對遊戲','翻牌找出意思相同的英文和中文'],['cloze','段落填空','多益 Part 6'],['doc','自己的文章','貼上文章，查字、朗讀和跟讀'],['place','程度檢測','大約五分鐘','重新檢測'],['me','我的紀錄','成績和練習日曆'],
  ['set','設定與備份','程度、語音、提醒、畫面和備份','每日提醒 深色模式 字體大小 口音 語音 匯出 匯入 備份 每日目標 清除進度']];
function findAll(q){q=q.trim().toLowerCase().replace(/’/g,"'");const zh=/[^\x00-\x7f]/.test(q),G=[];if(!q||(!zh&&q.length<2&&!/^[ai]$/.test(q)))return G;
  const re=zh?null:new RegExp('(^|[^a-z])'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),has=(...a)=>a.some(s=>zh?s.includes(q):re.test(s.toLowerCase().replace(/’/g,"'")));
  const put=(t,L)=>{if(L.length)G.push([t,L])},link=(h,a,b)=>({h,a,b});
  const sense=i=>DB.W[i][2].replace(/（.*?）/g,'').split(/[；，、　\s]/).some(x=>x===q)?0:1;
  put('功能',features().filter(f=>zh?f[1].includes(q)||(f[3]||'').includes(q):re.test((f[1]+' '+(f[3]||'')).toLowerCase())).map(f=>({h:'#/'+f[0],z:f[1],b:f[2]})));
  let w;if(zh)w=DB.W.flatMap((x,i)=>x[2].includes(q)?[i]:[]).map((i,k)=>[i,sense(i),k]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
  else{const ex=find(q);w=[...new Set([...(ex!==undefined?[ex]:[]),...DB.W.flatMap((x,i)=>x[0].toLowerCase().startsWith(q)?[i]:[])])]}
  put('單字',w.map(i=>({w:i})));
  put('我的單字本',S.mine.filter(m=>has(m[0],m[1],m[2])).map(m=>link('#/my',m[0],m[1])));
  put('整句複習',S.sent.filter(x=>has(x[0],x[1])).map(x=>link('#/sent',x[0],x[1])));
  for(const k of ['collo','phrasal','syn'])put(SETS[k].n,SETS[k].A.flatMap((g,i)=>g.c.filter(c=>k==='syn'?has(c[0],c[1],c[2]):has(c[0],c[1])).map(c=>link(`#/${k}/${i}`,k==='syn'?c[0]+' ＝ '+c[1]:c[0],k==='syn'?c[2]:c[1]))));
  put(SETS.family.n,FAMILY.flatMap((g,i)=>g.c.flatMap((c,j)=>{const F=g.q[2*j][7];return F.some(f=>has(f[0],f[2]))?[link('#/family/'+i,F.map(f=>f[0]).join('、'),F[0][2])]:[]})));
  put(SETS.link.n,LINKS.flatMap((g,i)=>g.c.filter(c=>has(c[0],c[1],c[4])).map(c=>link('#/listen/link/'+i,c[0],c[1]+'，聽起來像 '+c[4]))));
  put(SETS.rescue.n,RESCUE.flatMap((g,i)=>g.q.filter(q=>has(q[4],q[5],q[0].replace('___',q[1][0]),q[3])).map(q=>link('#/speak/rescue/'+i,q[0].replace('___',q[1][0]),q[3]))));
  put(SETS.conf.n,CONF.flatMap((g,i)=>g.c.filter(c=>has(c[0],c[1],c[2],c[3])).map(c=>link('#/conf/'+i,c[0]+' / '+c[2],c[1]+' / '+c[3]))));
  put(SETS.err.n,ERR.flatMap((g,i)=>g.c.flatMap((c,j)=>{const full=g.q[j][0].replace('___',c[2]);return has(c[0],full,c[1].replace(/[{}]/g,''))?[link('#/err/'+i,full,c[0])]:[]})));
  put(SETS.irreg.n,IRREG.flatMap((g,i)=>g.v.filter(v=>has(v[0],v[1],v[2],v[3])).map(v=>link('#/irreg/'+i,v.slice(0,3).join('、'),v[3]))));
  put('文法',GRAMMAR.flatMap((g,i)=>{const hit=has(g.t)?'':[...g.p,...g.x.flat()].find(x=>has(x));return hit===undefined?[]:[{h:'#/grammar/'+i,z:g.t,b:hit||LEVELS[g.l].n}]}));
  put('能力清單',CANDO.flatMap((c,i)=>has(c[1],c[2],c[4])?[{h:'#/can/'+i,z:c[1],b:c[2]}]:[]));
  put('文章與對話',[...STORIES.flatMap((s,i)=>has(s.t,s.z,s.d)?[{h:'#/story/'+i,z:s.z,b:'連載故事'}]:[]),...READINGS.flatMap((r,i)=>has(r.t,...r.b)?[link('#/read/'+i,r.t,r.k)]:[]),...DIALOGS.flatMap((d,i)=>has(d.t,...d.d.flatMap(x=>[x[1],x[2]]))?[{h:'#/listen/dialog/'+i,z:d.t,b:'聽力對話'}]:[]),...LECTURES.flatMap((d,i)=>has(d.t,d.z,...d.p.flat())?[{h:'#/listen/lecture/'+i,z:d.z,b:'學術講座'}]:[]),...CHOICE.flatMap((c,i)=>has(c.t,c.s,...Object.values(c.n).flatMap(n=>n.end?[]:[n.p[0],n.p[1]]))?[{h:'#/speak/choose/'+i,z:c.t,b:'選擇對話'}]:[]),...ASK.flatMap((g,i)=>has(g.t,g.d,...g.q.flatMap(q=>[q[0],q[1]]))?[{h:'#/ask/'+i,z:g.t,b:'問答批改'}]:[]),...WRITINGS.flatMap((w,i)=>has(w.t,w.i,w.a,...w.h)?[{h:'#/write/task/'+i,z:w.t,b:'寫作任務'}]:[]),...TALKS.flatMap((t,i)=>has(t[1],t[2],t[6])?[{h:'#/speak/talk/'+i,z:t[2],b:'自由發表'}]:[]),...ROLEPLAYS.flatMap((r,i)=>has(r.t,...r.r.flat())?[{h:'#/speak/role/'+i,z:r.t,b:'角色扮演'}]:[]),...PHRASES.flatMap(([n,l],i)=>has(n,...l.flat())?[{h:'#/speak/phrase/'+i,z:n+'句型',b:'商務句型'}]:[]),...CHARTS.flatMap((c,i)=>has(c.t,c.k,...c.d.flatMap(x=>[x[1],x[2]]))?[{h:'#/listen/graph/'+i,z:c.t,b:'圖表聽力'}]:[])]);
  put('個人弱點課',SLIPS.flatMap(s=>has(s.t,...s.p)?[{h:'#/slip/'+s.k,z:s.t,b:s.p[0]}]:[]));
  put('例句',DB.X.filter(x=>zh?x[1].includes(q):re.test(x[0].toLowerCase())).sort((a,b)=>a[2]-b[2]||a[0].length-b[0].length).slice(0,60).map(x=>({s:x})));
  return G}
function findPage(a){let q0='';try{q0=decodeURIComponent(a||'').slice(0,60)}catch(e){}
  view(`<h1>搜尋</h1><input type="search" id="fq" aria-label="搜尋英文或中文" placeholder="輸入英文或中文" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(q0)}"><div id="fr" aria-live="polite"></div>`,'搜尋');
  const row=x=>x.w!==undefined?`<li class="fw">${sayBtn(DB.W[x.w][0])}<div><b class="en" lang="en">${esc(DB.W[x.w][0])}</b> <span>${esc(DB.W[x.w][2])}</span></div><button class="btn quiet" data-add="${x.w}" ${boxOf(x.w)?'disabled':''}>${boxOf(x.w)?'已在複習':'加入複習'}</button></li>`
    :x.s?`<li class="fw">${sayBtn(x.s[0],'播放例句')}<div><p class="en" lang="en">${en(x.s[0])}</p><p class="muted small">${esc(x.s[1])}</p></div></li>`
    :`<li><a class="item" href="${x.h}"><span>${x.a?`<span class="en" lang="en">${esc(x.a)}</span>`:esc(x.z)}<small>${esc(x.b)}</small></span><span class="go" aria-hidden="true">›</span></a></li>`;
  const draw=()=>{const q=$('#fq').value.trim(),G=findAll(q);
    $('#fr').innerHTML=G.length?G.map(([t,L],k)=>`<h2>${t}（${t==='例句'&&L.length>=60?'60 筆以上':L.length}）</h2><ul class="list">${L.slice(0,5).map(row).join('')}</ul>${L.length>5?`<button class="btn quiet" data-mr="${k}">顯示更多</button>`:''}`).join('')
      :!q?'<p class="muted">可以搜尋單字、片語、文法、文章、口說和寫作題目、例句，也可以找功能，例如「備份」。</p>':`<p class="muted">${q.length<2&&!/[^\x00-\x7f]/.test(q)?'請至少輸入兩個字母。':'找不到相關內容，換個字試試。'}</p>${q.length>1&&MWORD.test(q)?`<a class="btn" href="#/my/${encodeURIComponent(q)}">加到我的單字本</a>`:''}`;
    on('[data-mr]',e=>{const k=+e.dataset.mr;e.previousElementSibling.innerHTML=G[k][1].slice(0,60).map(row).join('');e.remove()})};
  let tm;$('#fq').oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{if($('#fq'))draw()},160)};onLeave(()=>clearTimeout(tm));
  /* 點進結果再返回時，保留搜尋的字 */
  $('#fq').onchange=()=>{try{const q=$('#fq').value.trim();history.replaceState(null,'','#/find'+(q?'/'+encodeURIComponent(q):''))}catch(e){}};
  draw();if(!q0)$('#fq').focus({preventScroll:true})}

/* ---------- 選擇式對話 ---------- */
const bItem=Q=>{const [p,o,w,z]=Q,c=CHOICE[QOF.get(QKEY.get(Q)).i];return {t:'choice',qk:1,ref:['q',QKEY.get(Q)],on:ok=>markQ(Q,ok),oen:1,opts:o,head:`<p class="muted">${esc(c.s)}</p><div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1" lang="en">${en(p)}</p>${sayBtn(p)}</div><p class="muted">${esc(z)}</p></div><p class="ask">哪個回答最適合？</p>`,why:`<p>${esc(w)}</p>`,sum:`<span class="en">${esc(o[0])}</span>`,snd:o[0]}};
const RATE=['不太適合','可以，但有更好的說法','很適合'];
function choosePage(a){const c=/^\d+$/.test(a)?CHOICE[a]:null;if(!c)return go('#/speak/choose');const path=[];
  const line=(w,t,z,v)=>`<div class="say ${w?'me':''}"><p class="small muted">${w?'你':'對方'}</p><p class="en" lang="en">${en(t)} ${sayBtn(t)}</p><p class="muted small">${esc(z)}</p></div>`;
  const start=()=>{path.length=0;view(`${back('#/speak/choose','選擇對話')}<h1>${esc(c.t)}</h1><p class="lead">${esc(c.s)}</p><div id="ch"></div>`,c.t);step('a',true)};
  const step=(k,quiet)=>{const n=c.n[k],box=$('#ch');if(!box)return;if(n.end)return finish(n);
    const sh=shuffle(n.o);add(box,line(0,n.p[0],n.p[1]));add(box,`<div class="opts" id="co">${sh.map((o,j)=>`<button class="opt en" lang="en" data-o="${j}"><span>${esc(o[0])}</span></button>`).join('')}</div>`);const me=$('#co');
    if(!quiet){say([[c.v,n.p[0]]]);box.lastElementChild.previousElementSibling.scrollIntoView({block:'start',behavior:'auto'})}
    on('[data-o]',e=>{if(!me.isConnected)return;const o=sh[e.dataset.o],best=n.o.find(x=>x[2]===2);me.remove();stopSay();path.push([n,o]);logAnswer('speak',o[2]>0);if(o[2]!==1)markQ(n.q,o[2]===2);else save();
      add(box,line(1,o[0],o[1]));add(box,`<div class="fb ${o[2]?'':'no'}" role="status"><p><b>${RATE[o[2]]}</b></p><p>${esc(o[3])}</p>${o[2]<2?`<p>更好的回答：<span class="en" lang="en">${en(best[0])}</span> ${sayBtn(best[0])}</p>`:''}</div><div class="next" id="cn"><button class="btn main">繼續</button></div>`);
      const b=$('#cn .btn');b.onclick=()=>{$('#cn').remove();step(o[4])};b.focus({preventScroll:true});$('#cn').scrollIntoView({block:'nearest'})})};
  const finish=n=>{const good=path.filter(([,o])=>o[2]===2).length,pct=Math.round(100*path.reduce((s,[,o])=>s+o[2],0)/(2*path.length)),ni=nextOf(CHOICE,a),nx=CHOICE[ni];markDone('b'+a,pct,'speak');
    add($('#ch'),`<div class="fb ${n.g?'':'no'}" id="ce" role="status"><p><b>結局：${esc(n.end[0])}</b></p><p>${esc(n.end[1])}</p><p>${path.length} 次回答，${good} 次選到最適合的說法。</p></div><div class="next" style="justify-content:flex-start"><button class="btn main" id="ca">${good===path.length?'再玩一次':'再試一次，換個回答'}</button>${nx?`<a class="btn" href="#/speak/choose/${ni}">下一段：${esc(nx.t)}</a>`:''}<a class="btn" href="#/speak/choose">返回</a></div>`);
    $('#ca').onclick=()=>{start();window.scrollTo(0,0)};$('#ce').scrollIntoView({block:'nearest'})};
  start()}

/* ---------- 定期重測：距離上次檢測滿 30 天，在首頁提醒 ---------- */
const PLACE_GAP=30;
const dayText=d=>{const x=new Date(d*864e5);return `${x.getUTCFullYear()}/${x.getUTCMonth()+1}/${x.getUTCDate()}`};
function retestDays(){const first=Math.min(...allDays().map(Number).filter(d=>dayAll(d).a)),base=Math.max(S.place.at(-1)?.t||(Number.isFinite(first)?first:today()),S.set.ask||0);return today()-base}
function retestBox(){if(!S.set.level||retestDays()<PLACE_GAP)return '';const p=S.place.at(-1);
  return `<div class="fb keep"><p><b>${p?`距離上次程度檢測已經 ${today()-p.t} 天`:'你已經練習一個月了'}</b></p><p>花五分鐘${p?'重測，看看有沒有進步':'做一次檢測，之後就能比較進步'}。</p><div class="row"><a class="btn main" href="#/place">開始檢測</a><button class="btn quiet" id="rl">下個月再說</button></div></div>`}
function bindRetest(){if($('#rl'))$('#rl').onclick=e=>{S.set.ask=today();save();e.target.closest('.keep').remove()}}
const placeSum=p=>p.h.reduce((a,b)=>a+b,0);
function placeDiff(a,b){const d=b.l-a.l,s=placeSum(b)-placeSum(a),w=`上次（${dayText(a.t)}）`;return d>0?`比${w}高 ${d} 級`:d<0?`比${w}低 ${-d} 級，題目是隨機抽的，可以過幾天再測一次`:s>0?`和${w}同一級，多答對 ${s} 題`:s<0?`和${w}同一級，少答對 ${-s} 題`:`和${w}一樣`}
function placeTable(){if(!S.place.length)return '';const L=S.place.map((p,i)=>[p,S.place[i-1]]).slice(-6).reverse();
  return `<h2>程度檢測</h2><table class="res"><tbody>${L.map(([p,q])=>`<tr><td>${dayText(p.t)}</td><td>${LEVELS[p.l].n}</td><td>答對 ${placeSum(p)} / ${p.h.length*9}</td></tr>`).join('')}</tbody></table><p class="muted small" style="margin-top:8px">${L[0][1]?'最近一次'+placeDiff(L[0][1],L[0][0])+'。':`滿 ${PLACE_GAP} 天後，首頁會提醒你再測一次。`}</p>`}
