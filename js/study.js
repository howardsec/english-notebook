/* 詞性變化、句子改寫、學術講座。畫面函式在 app.js 載入後才會執行 */

/* ---------- 詞性變化 ---------- */
const famRow=F=>`<ul class="fam">${F.map(([w,p,z])=>`<li>${sayBtn(w)}<b class="en" lang="en">${esc(w)}</b> <span class="muted">${esc(p)}</span> ${esc(z)}</li>`).join('')}</ul>`;
const famItem=(Q,typed)=>{const k=kItem(Q,typed);return {...k,why:k.why+famRow(Q[7])}};

/* ---------- 句子改寫：程式比對多種寫法，沒有收錄的寫法可以自己判斷 ---------- */
/* 比對前先統一：不看大小寫、標點和縮寫 */
const plain=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/\b(can't|cannot)\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/\s*'m\b/g,' am').replace(/\s*'re\b/g,' are').replace(/\s*'ll\b/g,' will').replace(/\s*'ve\b/g,' have').replace(/\b(it|he|she|that)'s\b/g,'$1 is').replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
/* 可以只寫後半句，也可以整句重寫 */
const whole=(st,v)=>{const a=plain(st),b=plain(v);return b===a||b.startsWith(a+' ')?v.trim():st+(/^['’]/.test(v.trim())?'':' ')+v.trim()};
const rwItem=Q=>{const [a,o,w,z,d,st,ok]=Q;return {t:'rewrite',q:Q,qk:1,ref:['q',QKEY.get(Q)],on:x=>markQ(Q,x),why:`<p>${esc(z)}</p><p>${esc(w)}</p>`,sum:`<span class="en">${esc(o[0])}</span>`,snd:o[0]}};
function rewriteBox(box,it,done){const [a,o,,,d,st,ok]=it.q;
  box.innerHTML=`<div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1" lang="en">${en(a)}</p>${sayBtn(a)}</div></div><p class="ask">${esc(d)}</p><form><label class="en st" for="rw" lang="en">${esc(st)} …</label><textarea id="rw" lang="en" rows="2" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="接著寫完這個句子"></textarea><div class="next"><button type="button" class="btn quiet" id="idk">不會，看答案</button><button class="btn main">檢查</button></div></form>`;
  const f=$('form',box),ta=$('textarea',box),end=()=>{ta.disabled=true;$('.next',f).remove()};ta.focus({preventScroll:true});
  const model=`<p><span class="en" lang="en">${en(o[0])}</span> ${sayBtn(o[0])}</p>`;
  $('#idk').onclick=()=>{end();add(box,fb(false,model+it.why));done(false)};
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();f.requestSubmit()}};
  f.onsubmit=e=>{e.preventDefault();if(!ta.value.trim()){toast('先接著寫完這個句子');return}
    const v=plain(whole(st,ta.value));end();
    if(ok.some(x=>plain(x)===v)){const same=plain(ok[0])===v;add(box,fb(true,(same?model:`<p>你的寫法正確。也可以寫成：</p>${model}`)+it.why));return done(true)}
    /* 和最接近的寫法比較，標出不同的地方 */
    const c=ok.map(x=>compare(plain(x),v)).sort((x,y)=>y.pct-x.pct)[0];
    add(box,`<div class="fb mid"><p><b>和參考答案不同</b></p>${model}<p class="diff">${c.html}</p><p class="small">畫線的是漏掉或寫得不一樣的字。程式只認得幾種常見的寫法，如果你的句子意思和文法都對，可以算對。</p>${it.why}</div><div class="next" id="self"><button class="btn" data-s="0">要再練</button><button class="btn main" data-s="1">我寫的也對</button></div>`);
    $$('[data-s]',box).forEach(b=>b.onclick=()=>{$('#self').remove();done(b.dataset.s==='1',{auto:true})});$('#self').scrollIntoView({block:'nearest'})}}

/* ---------- 學術講座：像課堂一樣聽完再作答，可以邊聽邊記 ---------- */
const lecMin=d=>Math.max(1,Math.round(d.p.map(x=>x[0]).join(' ').split(/\s+/).length/(165*S.set.rate)));
/* 先挑程度最接近、還沒做過的 */
const pickLec=l=>{const ids=LECTURES.map((_,i)=>i).sort((a,b)=>Math.abs(LECTURES[a].l-l)-Math.abs(LECTURES[b].l-l)||a-b);return ids.find(i=>!S.done['L'+i])??ids.sort((a,b)=>S.done['L'+a].t-S.done['L'+b].t)[0]};
/* 錯題重考時，只播放答案所在的那一段；問主旨的題目要聽全文 */
const lecItem=o=>{const [q,opts,w,at]=o.q,d=LECTURES[o.i],all=d.p.map(x=>x[0]).join(' '),t=at==null?all:d.p[at][0];
  return {t:'choice',qk:1,ref:['q',QKEY.get(o.q)],oen:1,opts,on:ok=>markQ(o.q,ok),head:`<p class="muted">學術講座：${esc(d.z)}</p><div class="row" style="margin-bottom:14px"><button type="button" class="btn" data-say="${esc(t)}">${I.play}${at==null?'播放全文':'播放這一段'}</button></div><p class="ask en" lang="en">${en(q)}</p>`,...(at==null?{}:{say:t}),why:`<p>${esc(w)}</p>${at==null?'':`<p class="en" lang="en">${en(t)}</p>`}`,sum:`<span class="en">${esc(q)}</span>　${esc(opts[0])}`}};
function lecPage(tb,a){const d=/^\d+$/.test(a??'')?LECTURES[a]:null;
  if(!d){view(`<h1>聽力</h1><p class="lead">像上課一樣聽一段兩到三分鐘的講解，邊聽邊記重點，再回答問題。這是托福聽力的常見形式。</p>${tb}${byLevel(LECTURES,x=>x.l,(x,i,own)=>`<li><a class="item" href="#/listen/lecture/${i}"><span>${esc(x.z)}<small>${own?'':LEVELS[x.l].n+'：'}${esc(x.k)}，約 ${lecMin(x)} 分鐘</small></span>${doneTag('L'+i)}</a></li>`)}`,'學術講座');return bindTabs()}
  const L=d.p.flatMap(x=>sentences(x[0]));let pos=0,run=false;
  view(`${back('#/listen/lecture','學術講座')}<h1>${esc(d.z)}</h1><p class="lead">${esc(d.k)}，約 ${lecMin(d)} 分鐘。先從頭聽到尾，邊聽邊記重點，再開始作答。</p>
   <div class="row"><button class="btn main" id="pa">${I.play}<span id="pt">播放</span></button><button class="btn" id="ps">慢速播放</button><button class="btn quiet" id="rs">從頭開始</button></div>
   <div class="bar lb" role="progressbar" aria-label="播放進度" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="0"><i id="lb" style="width:0"></i></div>
   <label class="nl" for="nt">我的筆記</label><textarea id="nt" lang="en" rows="6" spellcheck="false" maxlength="5000" placeholder="寫關鍵字就好，例如：summer = green"></textarea><p class="small muted">筆記只留在這個畫面，離開後就會清掉。</p>
   <div class="row" id="gr"><button class="btn main" id="go">開始作答</button></div><div id="ans" hidden><h2 class="en" lang="en">${esc(d.t)}</h2><div id="qs"></div></div>
   <div id="sc" hidden><h2>筆記範例</h2><ul class="en nt" lang="en">${d.n.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>文字稿</h2>${d.p.map(x=>`<div class="lt"><p class="en" style="margin:0;font-size:calc(19px*var(--z))" lang="en">${en(x[0])} ${sayBtn(x[0])}</p><p class="muted small" style="margin:4px 0 0">${esc(x[1])}</p></div>`).join('')}</div>`,d.z);
  const show=()=>{const b=$('#lb');if(!b)return;b.style.width=100*pos/L.length+'%';b.parentNode.setAttribute('aria-valuenow',pos);$('#pt').textContent=run?'暫停':pos?'繼續播放':'播放'};
  const halt=()=>{stopSay();run=false;show()};
  const play=rate=>{const from=pos;run=true;show();say(L.slice(from).map(s=>[d.v,s]),rate,i=>{pos=from+i;show()},()=>{pos=0;run=false;show();if($('#lb'))$('#lb').style.width='100%'})};
  $('#pa').onclick=()=>run?halt():play(1);$('#ps').onclick=()=>play(.75);$('#rs').onclick=()=>{pos=0;play(1)};
  $('#go').onclick=()=>{halt();$('#gr').remove();$('#ans').hidden=false;
    qform($('#qs'),d.q,{kind:'listen',onDone:(p,r,n)=>{markDone('L'+a,p,'listen');const sc=$('#sc'),ni=nextOf(LECTURES,a),nx=LECTURES[ni];finishBlock(p,r,n,nx&&['#/listen/lecture/'+ni,'下一段：'+nx.z]);main.append(sc);sc.hidden=false}});$('#ans').scrollIntoView({block:'start'})};
  /* 播放文字稿的單句或單字時，講座就算暫停 */
  $('#sc').addEventListener('click',()=>{run=false;show()},true)}
