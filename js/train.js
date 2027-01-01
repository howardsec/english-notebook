/* 文章聽力填空、連音與弱讀、單字重音、配對遊戲。畫面函式在 app.js 載入後才會執行 */

/* ---------- 文章聽力填空：直接用閱讀的文章，每次隨機挖空 ---------- */
const FILL=[['少',12],['中',7],['多',4]]; // 大約每幾個字挖一格
let fillN=0;
/* 平均分散在全文，不挖人名地名、不連續挖兩格。回傳 [句子位置, 起點, 單字] */
function pickGaps(L,every){const C=[];let pos=0;
  L.forEach((s,i)=>{let first=true;for(const m of s.matchAll(/[A-Za-z][A-Za-z'’-]*/g)){const w=m[0];if(/^[A-Za-z][a-z'’]{2,}$/.test(w)&&(first||!/^[A-Z]/.test(w))&&find(w)!==undefined)C.push([i,m.index,w,pos]);first=false;pos++}});
  const n=Math.max(4,Math.round(pos/every)),out=[];
  for(let k=0;k<n;k++){const a=pos*k/n,b=pos*(k+1)/n,c=C.filter(x=>x[3]>=a&&x[3]<b&&x[3]-(out.at(-1)?.[3]??-9)>1);if(c.length)out.push(sample(c,1)[0])}
  return out.map(x=>x.slice(0,3))}
function fillPage(tb,a){const r=/^\d+$/.test(a??'')?READINGS[a]:null;
  if(!r){view(`<h1>聽力</h1><p class="lead">邊聽文章，邊把空格裡的字打出來。空格多寡可以自己選，每次練習的空格都不一樣。</p>${tb}${levelBar()}<ul class="list">${READINGS.map((x,i)=>x.l===curLv()?`<li><a class="item" href="#/listen/fill/${i}"><span><span class="en" lang="en">${esc(x.t)}</span><small>${esc(x.k)}，${x.b.join(' ').split(/\s+/).length} 字</small></span>${doneTag('d'+i)}</a></li>`:'').join('')}</ul>`,'文章聽力填空');bindTabs();return bindLv()}
  const L=r.b.flatMap(sentences),G=pickGaps(L,FILL[fillN][1]),norm1=s=>s.toLowerCase().replace(/’/g,"'").trim();
  /* 一句拆成文字和空格，f 決定空格怎麼畫 */
  const line=(i,f)=>{let h='',p=0;G.forEach(([s,at,w],k)=>{if(s!==i)return;h+=en(L[i].slice(p,at))+f(k,w);p=at+w.length});return h+en(L[i].slice(p))};
  view(`${back('#/listen/fill','文章聽力填空')}<h1 class="en" lang="en">${esc(r.t)}</h1><p class="lead">先整篇聽一次，再逐句聽寫。聽不清楚的格子可以先空著。</p>
   <div class="set" style="margin-bottom:16px"><span id="fdl">空格</span><div class="seg" role="group" aria-labelledby="fdl" style="margin:0">${FILL.map(([n],k)=>`<button data-d="${k}" aria-pressed="${k===fillN}">${n}</button>`).join('')}</div></div>
   <div class="row"><button class="btn main" id="pa">${I.play}播放全文</button><button class="btn" id="ps">慢速播放</button><button class="btn quiet" id="st">停止</button></div>
   <form id="ff" autocomplete="off"><div class="fills" lang="en">${L.map((s,i)=>`<div class="fl" data-s="${i}"><button type="button" class="icon" data-p="${i}" aria-label="播放第 ${i+1} 句">${I.play}</button><p class="en">${line(i,(k,w)=>`<input class="gi" data-g="${k}" style="width:${(w.length*.66+.9).toFixed(1)}em" maxlength="30" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="第 ${k+1} 格，${w.length} 個字母">`)}</p></div>`).join('')}</div><div class="next" id="fn" style="justify-content:flex-start"><button class="btn main">檢查（${G.length} 格）</button></div></form>`,r.t);
  const cur=i=>$$('.fl').forEach((e,j)=>e.classList.toggle('cur',j===i)),inp=$$('.gi'),filled=()=>inp.some(x=>x.isConnected&&x.value.trim());
  const play=rate=>say(L.map(s=>[0,s]),rate,cur,()=>cur(-1));
  $('#pa').onclick=()=>play(1);$('#ps').onclick=()=>play(.72);$('#st').onclick=()=>{stopSay();cur(-1)};
  on('[data-p]',e=>{cur(+e.dataset.p);say(L[e.dataset.p],1,null,()=>cur(-1))});
  on('[data-d]',e=>{if(+e.dataset.d===fillN||(filled()&&!confirm('換空格數量會清掉已經填的字，確定嗎？')))return;fillN=+e.dataset.d;route()});
  inp.forEach((x,k)=>x.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&inp[k+1]){e.preventDefault();inp[k+1].focus()}});
  $('#ff').onsubmit=e=>{e.preventDefault();if(!filled()){toast('先填寫你聽到的字');inp[0]?.focus();return}
    stopSay();cur(-1);const v=inp.map(x=>x.value.trim()),good=G.map(([,,w],k)=>norm1(v[k])===norm1(w)),n=G.length,c=good.filter(Boolean).length,pct=Math.round(100*c/n);
    good.forEach(ok=>{rec('tm',ok);logAnswer('listen',ok)});markDone('d'+a,pct,'listen');
    $$('.fl p').forEach((p,i)=>p.innerHTML=line(i,(k,w)=>good[k]?`<span class="gap in">${en(w)}</span>`:`${v[k]?`<s class="bad">${esc(v[k])}</s> `:''}<span class="gap err">${en(w)}</span>`));
    const miss=[...new Set(G.filter((_,k)=>!good[k]).map(g=>find(g[2])))].sort((x,y)=>DB.W[y][6]-DB.W[x][6]).slice(0,12),ni=nextOf(READINGS,a),nx=READINGS[ni];$('#fn').remove();
    add(main,`<div class="fb ${pct>=60?'':'no'}" id="fin" role="status"><p><b>答對 ${c} 格，共 ${n} 格（${pct}%）</b></p><p>${pct===100?'全部聽對了，可以試試更多空格。':'有底線的是沒聽出來的字，按句子前面的按鈕再聽一次。'}</p></div>${miss.length?`<h2>沒聽出來的字</h2>${wordRows(miss)}`:''}<div class="next" style="justify-content:flex-start"><button class="btn" id="re">換一組空格</button><a class="btn" href="#/read/${a}">讀這篇文章</a>${nx?`<a class="btn main" href="#/listen/fill/${ni}">下一篇：${esc(nx.t)}</a>`:''}</div>`);
    $('#re').onclick=route;$('#fin').scrollIntoView({block:'center'})}}
/* 單字列表，可以加入複習 */
const wordRows=ids=>`<ul class="list">${ids.map(i=>`<li class="fw">${sayBtn(DB.W[i][0])}<div><b class="en" lang="en">${esc(DB.W[i][0])}</b> <span>${esc(DB.W[i][2])}</span></div><button class="btn quiet" data-add="${i}" ${boxOf(i)?'disabled':''}>${boxOf(i)?'已在複習':'加入複習'}</button></li>`).join('')}</ul>`;

/* ---------- 連音與弱讀 ---------- */
/* 逐字分開唸，用來和連起來唸的版本對照 */
const apart=p=>p.split(' ').join('. ')+'.';
const linkItem=(Q,typed)=>{const [q,o,w,zh,p,z,talk,also]=Q,full=q.replace('___',o[0]),btn=`<div class="row" style="margin-bottom:14px"><button type="button" class="btn" data-say="${esc(talk)}">${I.play}再聽一次</button><button type="button" class="btn quiet" data-say="${esc(talk)}" data-slow>慢速播放</button></div>`;
  return {...fillItem(Q),say:talk,...(typed?{t:'type',q:Q,also,pre:`<p class="muted">聽句子，把空格裡的字寫完整。</p>${btn}`,read:talk,ref:['q',QKEY.get(Q),1]}:{head:`<p class="muted">聽句子，選出空格裡的字。</p>${btn}<p class="ask en" lang="en">${en(q)}</p>`}),
    why:`<p><span class="en" lang="en">${en(full)}</span><br>${esc(zh)}</p><p>${esc(w)}</p>${linkPair(p,talk)}`,sum:`<b class="en">${esc(p)}</b>　${esc(z)}`,snd:talk}};
const linkPair=(p,talk)=>`<div class="row"><button type="button" class="btn quiet" data-say="${esc(apart(p))}">${I.play}分開唸</button><button type="button" class="btn quiet" data-say="${esc(talk)}">${I.play}連起來唸</button></div>`;

/* ---------- 單字重音 ---------- */
const sylHtml=(s,k)=>`<span class="syl en" lang="en">${s.map((x,i)=>i===k?`<b>${esc(x)}</b>`:esc(x)).join('<i>·</i>')}</span>`;
const stressItem=Q=>{const [,,w,z,s,k,talk,ex]=Q,word=s.join('');return {t:'stress',q:Q,qk:1,ref:['q',QKEY.get(Q)],on:ok=>markQ(Q,ok),say:talk,why:`<p>${sylHtml(s,k)} ${sayBtn(talk)}<br>${esc(z)}</p>${ex?`<p class="en" lang="en">${en(ex)}</p>`:''}<p>${esc(w)}</p>`,sum:`${sylHtml(s,k)}　${esc(z)}`,snd:talk,word}};

/* ---------- 配對遊戲：12 張牌，翻出 6 組英文和中文 ---------- */
const MPAIR=6,MTOP=100; // 100 秒內完成才記錄最佳時間
const cardZh=i=>noPos(g1(i)).split(/[；;，,、（(]/)[0].trim();
function matchPick(ids){const out=[],zh=[];for(const i of ids){const w=DB.W[i][0],z=cardZh(i);if(!/^[A-Za-z]{2,10}$/.test(w)||!/^[\u3400-\u9fff]{1,6}$/.test(z)||zh.some(x=>x.includes(z)||z.includes(x)))continue;out.push(i);zh.push(z);if(out.length===MPAIR)break}return out}
/* 學過的字：到期的、常錯的優先 */
const matchOwn=()=>{const t=today();return Object.keys(S.w).filter(w=>S.w[w][0]&&IDX.has(w)).sort((a,b)=>(S.w[b][1]<=t)-(S.w[a][1]<=t)||S.w[b][3]-S.w[a][3]).map(w=>IDX.get(w))};
const bestMatch=k=>S.done[k]?.s?`，最佳 ${MTOP-S.done[k].s} 秒`:'';
function match(){const own=matchOwn(),can=matchPick(own).length===MPAIR,l=level();
  view(`${back('#/extra','單字加強')}<h1>配對遊戲</h1><p class="lead">翻開兩張牌，找出意思相同的英文和中文，共 ${MPAIR} 組。翻到英文會唸出來。不影響複習排程，${MTOP} 秒內完成會記錄最佳時間。</p><ul class="list"><li><button class="item" id="m0" ${can?'':'disabled'}><span>我學過的字<small>${can?`到期和常錯的字優先${bestMatch('m0')}`:'學過的字還不夠，先學幾個新單字'}</small></span><span class="go">${can?'開始':''}</span></button></li><li><button class="item" id="m1"><span>${LEVELS[l].n}<small>從整個字庫出題${bestMatch('m'+l)}</small></span><span class="go">開始</span></button></li></ul>`,'配對遊戲');
  $('#m0').onclick=()=>runMatch('m0');$('#m1').onclick=()=>runMatch('m'+l)}
function runMatch(key){const own=key==='m0'?matchOwn():[],ids=matchPick(key==='m0'?[...shuffle(own.slice(0,24)),...own.slice(24)]:shuffle(stageIds(+key.slice(1))));
  if(ids.length<MPAIR)return go('#/match');
  const C=shuffle(ids.flatMap(i=>[[i,DB.W[i][0],1],[i,cardZh(i),0]]));let open=[],won=0,turns=0,t0=0,tm=0;
  view(`<div class="top"><button class="btn quiet" id="quit">離開</button><div class="bar" aria-hidden="true"><i id="mb" style="width:0"></i></div><span id="ms" role="timer">0 秒</span></div><div class="mg">${C.map((_,k)=>`<button class="mc" data-k="${k}" aria-label="第 ${k+1} 張，未翻開"></button>`).join('')}</div><p class="sr" id="ml" role="status"></p>`,'配對遊戲');
  const B=$$('.mc'),sec=()=>Math.ceil((Date.now()-t0)/1000),face=(k,up)=>{const [,t,e]=C[k];B[k].classList.toggle('up',up);B[k].innerHTML=up?`<span ${e?'class="en" lang="en"':''}>${esc(t)}</span>`:'';up?B[k].removeAttribute('aria-label'):B[k].setAttribute('aria-label',`第 ${k+1} 張，未翻開`)};
  const iv=setInterval(()=>{if(t0&&$('#ms'))$('#ms').textContent=sec()+' 秒'},250),stop=()=>{clearInterval(iv);clearTimeout(tm)};onLeave(stop);
  const hide=()=>{clearTimeout(tm);open.forEach(k=>face(k,false));open=[]};$('#quit').onclick=()=>go('#/match');
  B.forEach((b,k)=>b.onclick=()=>{if(b.classList.contains('ok'))return;if(open.length===2)hide();else if(open.includes(k))return;t0||=Date.now();face(k,true);open.push(k);if(C[k][2])say(C[k][1]);
    if(open.length<2)return;turns++;const [x,y]=open;if(C[x][0]!==C[y][0]){tm=setTimeout(hide,1100);return}
    [x,y].forEach(j=>B[j].classList.add('ok'));open=[];won++;$('#mb').style.width=100*won/MPAIR+'%';$('#ml').textContent=`配對成功，還有 ${MPAIR-won} 組`;if(won===MPAIR){const s=sec();stop();tm=setTimeout(()=>fin(s),700)}});
  const fin=s=>{if(!$('.mg'))return;const old=S.done[key]?.s||0,sc=Math.max(0,MTOP-s);markDone(key,sc,'match');logAnswer('match',true);
    view(`<div class="q"><h1>全部配對完成</h1><p class="lead">用了 ${s} 秒，翻了 ${turns} 次。${sc>old?'這是新的最佳紀錄。':old?`最佳紀錄是 ${MTOP-old} 秒。`:`${MTOP} 秒內完成就會記錄最佳時間。`}</p><h2>這一輪的字</h2>${wordRows(ids)}<div class="next" style="justify-content:flex-start"><button class="btn main" id="again">再玩一次</button><a class="btn" href="#/match">返回</a></div></div>`,'配對遊戲');$('#again').onclick=()=>runMatch(key);window.scrollTo(0,0);main.focus({preventScroll:true})}}
