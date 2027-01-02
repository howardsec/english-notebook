/* 口說成長紀錄、能力清單、連載故事、主題週、3 分鐘練習。畫面函式在 app.js 載入後才會執行 */

/* ---------- 口說成長紀錄：錄音只存在這台裝置的 IndexedDB，不匯出也不同步 ---------- */
const VDAYS=30,VMAX=40,VSEC=60;
const Voice=(()=>{let p=null;
  const open=()=>p||=new Promise((res,rej)=>{let r;try{r=indexedDB.open('english-notebook-voice',1)}catch(e){return rej(e)}r.onupgradeneeded=()=>r.result.createObjectStore('r',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>res(r.result);r.onerror=()=>{p=null;rej(r.error)}});
  const run=async(mode,f)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('r',mode),q=f(t.objectStore('r'));t.oncomplete=()=>res(q?.result);t.onerror=t.onabort=()=>rej(t.error)})};
  return {all:()=>run('readonly',s=>s.getAll()),add:x=>run('readwrite',s=>s.add(x)),remove:id=>run('readwrite',s=>s.delete(id)),clear:()=>run('readwrite',s=>s.clear()).catch(()=>{})}})();
const vDate=d=>new Date(d*864e5).toLocaleDateString('zh-TW',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
const VCHECK=['沒有停頓超過 3 秒','說得出原因或例子','沒有看提示'];
const vLast=()=>Math.max(0,...VTOPIC.map((_,i)=>S.done['V'+i]?.t||0));
/* 首頁提醒：錄過音，而且離上次滿 30 天 */
const vBox=()=>{const t=vLast();return t&&today()-t>=VDAYS?`<div class="fb"><p><b>該錄下一次口說了</b></p><p>距離上次錄音 ${today()-t} 天。錄同一題，和之前的自己比比看。</p><a class="btn" href="#/grow">去錄音</a></div>`:''};
function growPage(a){const i=/^\d+$/.test(a??'')&&VTOPIC[a]?+a:-1;if(i>=0)return growTopic(i);if(a!==undefined)return go('#/grow');
  view(`<h1>口說成長紀錄</h1><p class="lead">每 ${VDAYS} 天錄同一個題目，和第一次的錄音放在一起聽。天天練的時候感覺不到進步，隔一個月就聽得出來。</p>
   <ul class="list">${VTOPIC.map((t,k)=>{const d=S.done['V'+k]?.t,left=d?VDAYS-(today()-d):0;return `<li><a class="item" href="#/grow/${k}"><span>${esc(t.t)}<small class="en" lang="en">${esc(t.q)}</small></span><span class="tag ${d?'ok':''}">${!d?'還沒錄過':left>0?`${left} 天後再錄`:'可以錄下一次'}</span></a></li>`}).join('')}</ul>
   <p class="small muted">錄音只存在這台裝置的瀏覽器，不會上傳，也不會放進匯出的進度檔。清除瀏覽資料或移除 App 時會一起刪除，想長久保留請下載。</p>`,'口說成長紀錄')}
async function growTopic(i){const t=VTOPIC[i];
  view(`${back('#/grow','口說成長紀錄')}<h1>${esc(t.t)}</h1><div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" lang="en" style="flex:1">${en(t.q)}</p>${sayBtn(t.q)}</div><p class="muted">${esc(t.z)}</p></div><p>可以說：${t.h.map(esc).join('；')}。開頭用 <span class="en" lang="en">${esc(t.s)}</span></p>
   <p class="clock" id="vc" role="timer" aria-live="off">最長 ${VSEC} 秒</p><div class="row" id="vb"><button class="btn main" id="vr">${I.mic}開始錄音</button></div><p class="small muted" id="vm" role="status">說得不完整也沒關係，這是用來和以後比較的。</p><div id="vn"></div><div id="vl"></div>`,t.t);
  let rc=null,iv,urls=[],gone=false;const clean=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};
  onLeave(()=>{gone=true;clearInterval(iv);if(rc&&rc.state!=='inactive'){rc.onstop=()=>rc.stream.getTracks().forEach(x=>x.stop());rc.stop()}clean()});
  const url=x=>{const u=URL.createObjectURL(new Blob([x.data],{type:x.type}));urls.push(u);return u};
  const meta=x=>`${vDate(x.day)}，${x.sec} 秒`,marks=x=>VCHECK.map((c,k)=>`<span class="${x.self[k]?'':'muted'}">${x.self[k]?'✓':'–'} ${c}</span>`).join('');
  const list=async()=>{let L;try{L=(await Voice.all()).filter(x=>x.topic===i).sort((a,b)=>a.id-b.id)}catch(e){if(!gone)$('#vl').innerHTML='<p class="muted">這個瀏覽器無法儲存錄音，請確認沒有使用無痕模式。</p>';return}
    if(gone)return;clean();const box=$('#vl');if(!L.length){box.innerHTML='';return}const A=L.map(x=>[x,url(x)]),f=A[0],z=A.at(-1);
    const card=([x,u],n)=>`<div class="vcard"><p><b>${n}</b></p><p class="small muted">${meta(x)}</p><audio controls preload="metadata" src="${u}"></audio><p class="small vmarks">${marks(x)}</p></div>`;
    box.innerHTML=`${A.length>1?`<h2>第一次和最近一次</h2><div class="vcmp">${card(f,'第一次')}${card(z,'最近一次')}</div><div class="row"><button class="btn" id="vp">${I.play}連續聽兩段</button></div>`:''}<h2>所有錄音（${A.length}）</h2><ul class="list">${[...A].reverse().map(([x,u])=>`<li class="vrow"><p>${meta(x)}</p><audio controls preload="metadata" src="${u}"></audio><div class="row"><a class="btn quiet" download="口說-${esc(t.t)}-${vDate(x.day).replace(/\//g,'-')}.${/mp4/.test(x.type)?'m4a':/ogg/.test(x.type)?'ogg':'webm'}" href="${u}">下載</a><button class="btn quiet" data-vd="${x.id}">刪除</button></div></li>`).join('')}</ul>`;
    if($('#vp'))$('#vp').onclick=()=>{const [a,b]=$$('.vcmp audio');b.pause();a.currentTime=0;b.currentTime=0;a.onended=()=>{a.onended=null;b.play()};a.play()};
    on('[data-vd]',async e=>{if(!confirm('要刪除這段錄音嗎？刪除後無法復原。'))return;await Voice.remove(+e.dataset.vd);list()})};
  const reset=()=>{$('#vb').innerHTML=`<button class="btn main" id="vr">${I.mic}開始錄音</button>`;$('#vr').onclick=start;$('#vc').textContent=`最長 ${VSEC} 秒`};
  const start=async()=>{if(!navigator.mediaDevices||!window.MediaRecorder){$('#vm').textContent='這個瀏覽器不支援錄音，請改用 Safari 或 Chrome。';return}
    stopSay();$('#vr').disabled=true;let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){if(!gone){$('#vr').disabled=false;$('#vm').textContent='無法使用麥克風。請允許瀏覽器使用麥克風後再試。'}return}
    if(gone){s.getTracks().forEach(x=>x.stop());return}
    const ch=[],t0=Date.now();rc=new MediaRecorder(s);rc.ondataavailable=e=>ch.push(e.data);
    rc.onstop=async()=>{s.getTracks().forEach(x=>x.stop());clearInterval(iv);if(gone)return;const sec=Math.max(1,Math.min(VSEC,Math.round((Date.now()-t0)/1000))),b=new Blob(ch,{type:rc.mimeType||'audio/webm'}),u=URL.createObjectURL(b);urls.push(u);$('#vc').textContent=`錄了 ${sec} 秒`;$('#vb').innerHTML='';$('#vm').textContent='';
      $('#vn').innerHTML=`<div class="ex"><audio controls src="${u}"></audio><p>這次做到了哪些？</p>${VCHECK.map((c,k)=>`<label class="vck"><input type="checkbox" data-vk="${k}"> ${c}</label>`).join('')}<div class="row" style="margin-top:12px"><button class="btn main" id="vs">儲存這次錄音</button><button class="btn" id="vx">重錄</button></div></div>`;
      $('#vx').onclick=()=>{$('#vn').innerHTML='';reset()};
      $('#vs').onclick=async()=>{$('#vs').disabled=true;const self=$$('[data-vk]').map(x=>x.checked?1:0);try{if((await Voice.all()).length>=VMAX){toast(`最多存 ${VMAX} 段，請先刪除不需要的錄音`);$('#vs').disabled=false;return}await Voice.add({topic:i,day:today(),sec,self,type:b.type,data:await b.arrayBuffer()})}catch(e){toast('無法儲存錄音，裝置空間可能不足');if($('#vs'))$('#vs').disabled=false;return}
        navigator.storage?.persist?.().catch(()=>{});logAnswer('speak',true);markDone('V'+i,100,'speak');if(gone)return;$('#vn').innerHTML='';$('#vm').textContent=`已儲存。${VDAYS} 天後會提醒你再錄一次。`;reset();list()}};
    rc.start();$('#vb').innerHTML=`<button class="btn main rec" id="ve">${I.mic}說完了</button>`;$('#ve').onclick=()=>rc.state!=='inactive'&&rc.stop();$('#vm').textContent='錄音中。';
    const tick=()=>{const r=VSEC-Math.floor((Date.now()-t0)/1000);$('#vc').textContent=`錄音中，還有 ${Math.max(0,r)} 秒`;if(r<=0){clearInterval(iv);if(rc.state!=='inactive')rc.stop()}};tick();iv=setInterval(tick,250)};
  $('#vr').onclick=start;list()}

/* ---------- 能力清單：每一項先完成小任務，再自己判斷。100 是做得到，50 是還要再練 ---------- */
const canN=()=>CANDO.filter((_,i)=>S.done['C'+i]?.s===100).length;
function canPage(a){const c=/^\d+$/.test(a??'')?CANDO[a]:null;if(!c&&a!==undefined)return go('#/can');
  if(!c){const n=canN();return view(`<h1>能力清單</h1><p class="lead">用英文能做到哪些事？每一項先完成一個小任務，做得到就打勾。</p><div class="goal"><span>做得到 <b>${n}</b> / ${CANDO.length} 項</span><progress max="${CANDO.length}" value="${n}" aria-label="做得到的項目"></progress></div>${byLevel(CANDO,x=>x[0],(x,i,own)=>{const s=S.done['C'+i]?.s;return `<li><a class="item" href="#/can/${i}"><span>${esc(x[1])}${own?'':`<small>${LEVELS[x[0]].n}</small>`}</span><span class="tag ${s===100?'ok':''}">${s===100?'做得到':s?'還要再練':'還沒試'}</span></a></li>`})}`,'能力清單')}
  const [,n,task,min,model,mz,h,hn]=c,i=+a;
  view(`${back('#/can','能力清單')}<h1>${esc(n)}</h1><p class="muted">${LEVELS[c[0]].n}</p><div class="ex"><p class="muted small">你的任務</p><p>${esc(task)}</p></div><form id="cf"><label class="nl" for="ct">用英文說或寫</label><textarea id="ct" lang="en" rows="4" maxlength="2000" autocomplete="off" spellcheck="false"></textarea><div id="dm" style="margin-top:10px"></div><div class="row"><button class="btn main">完成任務</button></div></form><p class="small muted">想先準備，可以練：<a href="#/${h}">${esc(hn)}</a></p><div id="cr"></div><div id="cm" hidden><div class="ex"><p class="muted small">參考說法</p><p class="en" lang="en">${en(model)} ${sayBtn(model)}</p><p class="muted">${esc(mz)}</p></div><p>把題目再看一次：對方聽得懂嗎？該說的都說到了嗎？</p><div class="next"><button class="btn" data-c="50">還要再練</button><button class="btn main" data-c="100">我做得到</button></div></div>`,n);
  const ta=$('#ct');let spoken='';dictBox($('#dm'),t=>{const v=ta.value.trim();ta.value=(v?v+' ':'')+pretty(t,true);spoken=ta.value});
  $('#cf').onsubmit=e=>{e.preventDefault();const v=ta.value.trim(),w=(v.match(/[A-Za-z][A-Za-z'’-]*/g)||[]).length;if(w<Math.min(4,min)){toast('先用英文說出或寫下這件事');return}showMend($('#cr'),v,{voice:spoken===ta.value,min});$('#cm').hidden=false;$('#cr').scrollIntoView({block:'start'})};
  on('[data-c]',e=>{const ok=e.dataset.c==='100';logAnswer('can',ok);if(!ok&&S.done['C'+i])S.done['C'+i].s=0;markDone('C'+i,ok?100:50,'can');const nx=CANDO.findIndex((x,k)=>x[0]===c[0]&&S.done['C'+k]?.s!==100&&k!==i);
    $('#cm .next').outerHTML=`<div class="fb ${ok?'':'mid'}" role="status"><p><b>${ok?`做得到 ${canN()} 項了`:'先記下來，練過再回來試'}</b></p></div><div class="next" style="justify-content:flex-start"><a class="btn" href="#/can">回清單</a>${!ok?`<a class="btn main" href="#/${h}">${esc(hn)}</a>`:nx>=0?`<a class="btn main" href="#/can/${nx}">下一項：${esc(CANDO[nx][1])}</a>`:''}</div>`})}

/* ---------- 連載故事：看完一集，隔天才開放下一集。代號是 故事×100＋集數 ---------- */
const sk=(s,e)=>s*100+e,sRead=(s,e)=>S.done['S'+sk(s,e)];
STORIES.forEach((s,i)=>s.e.forEach((e,k)=>e.q.forEach((q,j)=>regQ(`S${sk(i,k)}.${j}`,q,{t:'S',i:sk(i,k),n:e.t,h:`#/story/${i}/${k}`}))));
const sOpen=(s,e)=>e===0||!!sRead(s,e)||!!sRead(s,e-1)&&sRead(s,e-1).t<today();
const sNext=s=>STORIES[s].e.findIndex((_,e)=>!sRead(s,e));
/* 首頁和弱點練習用：正在看的故事優先，不然挑最接近程度的 */
function storyNow(){const l=level(),ids=STORIES.map((_,i)=>i).filter(i=>sNext(i)>=0).sort((a,b)=>Math.abs(STORIES[a].l-l)-Math.abs(STORIES[b].l-l));if(!ids.length)return null;const s=ids.find(i=>sRead(i,0))??ids[0],e=sNext(s);return {s,e,open:sOpen(s,e)}}
const sText=e=>e.p.map(([a,z])=>`<p>${en(a)}</p><p class="zh" lang="zh-Hant" hidden>${esc(z)}</p>`).join('');
const storyItem=o=>{const e=STORIES[o.i/100|0].e[o.i%100],[q,opts,w]=o.q;return {t:'choice',qk:1,ref:['q',QKEY.get(o.q)],oen:1,opts,on:ok=>markQ(o.q,ok),head:`<p class="muted">連載故事：${esc(e.t)}</p><div class="prose en" lang="en">${e.p.map(x=>`<p>${en(x[0])}</p>`).join('')}</div><p class="ask en" style="font-size:calc(20px*var(--z))">${en(q)}</p>`,why:`<p>${esc(w)}</p>`,sum:`<span class="en">${esc(q)}</span>　${esc(opts[0])}`}};
function storyPage(a,b){const s=/^\d+$/.test(a??'')?STORIES[a]:null,i=+a;if(!s&&a!==undefined)return go('#/story');
  if(!s)return view(`<h1>連載故事</h1><p class="lead">一天一集，看完隔天開放下一集。點任何一個字都能查意思。</p>${byLevel(STORIES,x=>x.l,(x,k)=>{const n=x.e.filter((_,e)=>sRead(k,e)).length;return `<li><a class="item" href="#/story/${k}"><span><span class="en" lang="en">${esc(x.t)}</span>　${esc(x.z)}<small>${LEVELS[x.l].n}：${esc(x.d)}</small></span><span class="tag ${n===x.e.length?'ok':''}">${n===x.e.length?'看完了':n?`看到第 ${n} 集`:'還沒看'}</span></a></li>`})}`,'連載故事');
  const e=/^\d+$/.test(b??'')?s.e[b]:null,k=+b;
  if(!e||!sOpen(i,k)){if(b!==undefined){if(e)toast('這一集還沒開放，先看完前一集，隔天再來');return go('#/story/'+i)}const nx=sNext(i);
    return view(`${back('#/story','連載故事')}<h1 class="en" lang="en">${esc(s.t)}</h1><p class="lead">${esc(s.z)}。${esc(s.d)}</p>${nx<0?'<p>全部看完了，可以從頭再看一次。</p>':sOpen(i,nx)?`<a class="btn main" href="#/story/${i}/${nx}">看第 ${nx+1} 集</a>`:`<p><b>第 ${nx+1} 集明天開放。</b></p>`}<h2>所有集數</h2><ul class="list">${s.e.map((x,j)=>{const o=sOpen(i,j);return `<li><${o?`a href="#/story/${i}/${j}"`:'div'} class="item${o?'':' off'}"><span>第 ${j+1} 集　<span class="en" lang="en">${o?esc(x.t):''}</span></span>${o?doneTag('S'+sk(i,j)):'<span class="tag">還沒開放</span>'}</${o?'a':'div'}></li>`}).join('')}</ul>`,s.z)}
  const info=docInfo({b:e.p.map(x=>x[0])}),last=k===s.e.length-1;
  view(`${back('#/story/'+i,s.z)}<h1 class="en" lang="en">${esc(e.t)}</h1><p class="muted">第 ${k+1} 集，共 ${s.e.length} 集，${info.n} 字</p><div class="row" style="margin-bottom:16px"><button class="btn" id="pa">${I.play}朗讀</button><button class="btn quiet" id="st">停止</button><button class="btn quiet" id="tz" aria-pressed="false">顯示中文</button></div><div class="prose en" id="sx0" lang="en">${sText(e)}</div><p class="small muted" id="sn0"></p>${info.fresh.length?`<h2>這一集的生字</h2><table class="words"><tbody>${info.fresh.slice(0,6).map(w=>`<tr><td style="width:52px">${sayBtn(DB.W[w][0])}</td><td><span class="wd">${esc(DB.W[w][0])}</span><span class="ph">${esc(DB.W[w][1])}</span></td><td>${esc(g1(w))}</td><td><button class="btn quiet" data-add="${w}">加入複習</button></td></tr>`).join('')}</tbody></table>`:''}<h2>回答問題</h2><div id="qs"></div><div id="sg0"></div>`,e.t);
  /* 標出正在學的字：還沒熟練（等級 1-3）的單字 */
  const seen=new Set();$$('#sx0 .w').forEach(x=>{const w=find(x.textContent);if(w!==undefined&&boxOf(w)>0&&boxOf(w)<4){x.classList.add('kn');seen.add(w)}});$('#sn0').textContent=seen.size?`畫底線的是你正在學的單字，這一集出現 ${seen.size} 個。`:'';
  $('#pa').onclick=()=>say(e.p.map(x=>x[0]).join(' '));$('#st').onclick=stopSay;$('#tz').onclick=()=>{const on=$('#tz').getAttribute('aria-pressed')!=='true';$('#tz').setAttribute('aria-pressed',on);$('#tz').textContent=on?'隱藏中文':'顯示中文';$$('#sx0 .zh').forEach(x=>x.hidden=!on)};
  qform($('#qs'),e.q,{kind:'story',onDone:(p,r,n)=>{const d=sRead(i,k),t=d?.t;markDone('S'+sk(i,k),p,'story');if(t){sRead(i,k).t=t;save()} // 重看不改日期，下一集才不會又鎖住
    finishBlock(p,r,n,!last&&sOpen(i,k+1)?[`#/story/${i}/${k+1}`,`看第 ${k+2} 集`]:null);
    main.append($('#sg0'));$('#sg0').innerHTML=`<h2>${last?'說說你的感想':'猜猜下一集'}</h2><p>${last?'故事結束了。':sOpen(i,k+1)?'':'下一集明天開放。'}用英文寫一兩句，可以這樣開頭：<span class="en" lang="en">${esc(e.g)}</span></p><form id="gf"><textarea id="gt" lang="en" rows="3" maxlength="1000" aria-label="用英文寫" spellcheck="false" autocomplete="off"></textarea><div id="dm" style="margin-top:10px"></div><div class="row"><button class="btn">檢查</button></div></form><div id="gr"></div>`;
    let sp='';dictBox($('#dm'),x=>{$('#gt').value=sp=pretty(x,true)});$('#gf').onsubmit=x=>{x.preventDefault();const v=$('#gt').value.trim();if(!/[A-Za-z]{2}/.test(v)){toast('先用英文寫一句');return}const m=showMend($('#gr'),v,{voice:sp===$('#gt').value});logAnswer('ask',!m.hard)}}})}

/* ---------- 主題週：星期一換主題，五項練習都圍繞同一件事 ---------- */
const weekNo=d=>Math.floor((d+3)/7),weekFrom=()=>weekNo(today())*7-3; // 第 0 天是星期四
const weekIdx=(l=level())=>{const L=WEEKS.map((_,i)=>i).filter(i=>WEEKS[i].m<=l);return L[weekNo(today())%L.length]};
const nearest=(ids,A,l=level())=>[...ids].sort((a,b)=>Math.abs(A[a].l-l)-Math.abs(A[b].l-l))[0];
/* 挑 10 個字：最接近目前程度的優先 */
const weekWords=i=>{const l=level();return WEEKS[i].w.split(' ').map(w=>IDX.get(w)).filter(x=>x!==undefined).map((x,k)=>[x,Math.abs(DB.W[x][6]-l),k]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,10).map(x=>x[0])};
function weekRows(i=weekIdx()){const w=WEEKS[i],r=nearest(w.r,READINGS),d=nearest(w.l,DIALOGS),c=nearest(w.c,CHOICE),q=nearest(w.a,ASK),f=weekFrom(),ok=k=>(S.done[k]?.t??-1)>=f;
  return [['學 10 個主題單字','單字','#go-week',ok('W'+i)],[DIALOGS[d].t,'聽力','#/listen/dialog/'+d,ok('l'+d)],[READINGS[r].t,'閱讀','#/read/'+r,ok('r'+r)],[CHOICE[c].t,'口說，選擇對話','#/speak/choose/'+c,ok('b'+c)],['問答批改：'+ASK[q].t,'寫作和口說','#/ask/'+q,ok('A'+q)]]}
function startWeek(i=weekIdx()){const l=level(),ids=weekWords(i),items=[];ids.filter(x=>!boxOf(x)).forEach(x=>items.push(cardItem(items,x)));
  const a=shuffle(ids).map(x=>learnItem('zh',x,l)),b=shuffle(ids).map(x=>learnItem('spell',x,l));items.push(...a,...b);session({title:`主題單字：${WEEKS[i].t}`,home:'#/week',kind:'vocab',key:'W'+i,items})}
function weekPage(){const i=weekIdx(),w=WEEKS[i],R=weekRows(i),n=R.filter(r=>r[3]).length,left=7-(today()-weekFrom()),L=WEEKS.map((_,k)=>k).filter(k=>w&&WEEKS[k].m<=level()),nx=WEEKS[L[(weekNo(today())+1)%L.length]];
  view(`<h1>這週主題：${esc(w.t)}</h1><p class="lead">${esc(w.d)}。同一個主題的單字，會在聽力、閱讀和口說裡一再出現，比較容易記住。</p><div class="goal"><span>完成 <b>${n}</b> / ${R.length} 項</span><progress max="${R.length}" value="${n}" aria-label="這週主題進度"></progress><span class="muted">還有 ${left} 天</span></div>
   <ul class="today">${R.map(r=>`<li class="${r[3]?'done':''}"><a href="${r[2]}"><span class="stamp">${r[3]?I.check:''}</span><span>${esc(r[0])}<small>${esc(r[1])}</small></span><span class="go">${r[3]?'完成':'開始'}</span></a></li>`).join('')}</ul>${n===R.length?`<div class="fb"><p><b>這週的主題完成了</b></p><p>試著用這些單字，和 AI 聊聊${esc(w.t)}。</p><a class="btn" href="#/speak/ai">AI 對話</a></div>`:''}
   <h2>主題單字</h2><table class="words"><tbody>${weekWords(i).map(x=>`<tr><td style="width:52px">${sayBtn(DB.W[x][0])}</td><td><span class="wd">${esc(DB.W[x][0])}</span><span class="ph">${esc(DB.W[x][1])}</span></td><td>${esc(g1(x))}</td></tr>`).join('')}</tbody></table><p class="muted" style="margin-top:18px">下星期一換成：${esc(nx.t)}。</p>`,'主題週');
  on('a[href="#go-week"]',(e,x)=>{x.preventDefault();startWeek(i)})}

/* ---------- 忙碌日 3 分鐘版：八題以內，有做就算今天練過 ---------- */
function startBusy(){const l=level(),d=due().slice(0,4),items=d.map(i=>W('zh',i,DB.W[i][6]));
  const more=shuffle(Object.keys(S.w).filter(w=>S.w[w][0]&&IDX.has(w)).map(w=>IDX.get(w)).filter(i=>!d.includes(i))).slice(0,4-d.length);items.push(...more.map(i=>W('zh',i,DB.W[i][6])));
  if(!items.length){const f=UNITS[l][nextUnit(l)].ids.filter(i=>!boxOf(i)).slice(0,2);f.forEach(i=>items.push(cardItem(items,i)));f.forEach(i=>items.push(learnItem('zh',i,l)))}
  const s=sentDue().slice(0,2);items.push(...s.map(sItem));const c=pool(l).filter(x=>{const n=x[0].split(' ').length;return n>=4&&n<=8&&!/[.!?].+[.!?]/.test(x[0])});if(s.length<2)items.push(...sample(c,2-s.length).map(x=>sentItem('order',x)));
  items.push(...sample(RESPONSES,2).map(replyItem));session({title:'3 分鐘練習',home:'#/home',kind:'busy',items})}
const busyRow=(k,all)=>k['busy!']?'<p class="small"><b>今天的 3 分鐘練習完成了，連續紀錄保住了。</b>還有時間再做下面的項目。</p>':all?'':'<div class="row" style="margin-bottom:18px"><button class="btn" id="bz">今天很忙，只練 3 分鐘</button></div>';
/* 首頁下方：主題週、連載、能力清單 */
function sideList(){const w=weekIdx(),n=weekRows(w).filter(r=>r[3]).length,s=storyNow(),t=s&&STORIES[s.s];
  return `<h2>換個方式練</h2><ul class="list">${slipRow()}<li><a class="item" href="#/week"><span>這週主題：${esc(WEEKS[w].t)}<small>${esc(WEEKS[w].d)}</small></span><span class="tag ${n===5?'ok':''}">${n} / 5 項</span></a></li>${s?`<li><a class="item" href="#/story/${s.s}${s.open?'/'+s.e:''}"><span>連載故事：${esc(t.z)}<small>${s.open?`第 ${s.e+1} 集可以看了`:`第 ${s.e+1} 集明天開放`}</small></span><span class="tag">${s.open?'':'今天看完了'}</span></a></li>`:''}<li><a class="item" href="#/can"><span>能力清單<small>完成小任務，看看自己能用英文做到哪些事</small></span><span class="tag">${canN()} / ${CANDO.length} 項</span></a></li></ul>`}
