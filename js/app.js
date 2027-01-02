/* 畫面與練習流程 */
const main=$('#main');let leave=[];
const onLeave=f=>leave.push(f);
function view(html,title){main.innerHTML=html;document.body.classList.toggle('busy',!!$('.top'));document.title=(title?title+'｜':'')+'英文自學簿'}
const on=(sel,fn,ev='click')=>$$(sel,main).forEach(e=>e.addEventListener(ev,x=>fn(e,x)));
const go=h=>{if(location.hash===h)route();else location.hash=h};
const back=(h,t)=>`<a class="back" href="${h}">‹ ${esc(t)}</a>`;
let lvSel=null; // 各練習頁共用的程度選擇
const curLv=()=>lvSel||level();
const levelBar=()=>`<div class="seg" role="group" aria-label="選擇程度">${[1,2,3,4,5].map(l=>`<button data-lv="${l}" aria-pressed="${l===curLv()}">${LEVELS[l].n}</button>`).join('')}</div>`;
const bindLv=()=>on('[data-lv]',e=>{lvSel=+e.dataset.lv;route()});
const tabs=(base,cur,list)=>`<div class="seg" role="group" aria-label="練習類型">${list.map(([k,n])=>`<button data-tab="${base}/${k}" aria-pressed="${k===cur}">${n}</button>`).join('')}</div>`;
const bindTabs=()=>{on('[data-tab]',e=>go(e.dataset.tab))};
const doneTag=k=>S.done[k]?`<span class="tag ok">完成，最佳 ${S.done[k].s}%</span>`:'<span class="tag">未練習</span>';
// 清單依程度排序：自己的程度在最前面，其他由近到遠。own 為 true 時不必再標程度
function byLevel(A,lv,item){const L=level(),all=A.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>Math.abs(lv(a)-L)-Math.abs(lv(b)-L)||i-j),
  sec=(t,own)=>{const r=all.filter(x=>(lv(x[0])===L)===own);return r.length?`<h2>${t}</h2><ul class="list">${r.map(([x,i])=>item(x,i,own)).join('')}</ul>`:''};
  return sec('適合你的程度：'+LEVELS[L].n,true)+sec('其他程度',false)}
const pool=l=>POOL[l]??=DB.X.filter(x=>x[2]===l||(l===5&&x[2]===4));const POOL={};

/* ============ 練習引擎 ============ */
function session({title,home,items,kind,key,onEnd,at}){
  if(!items.length){toast('這裡目前沒有可以練習的內容');return}
  let i=at?.i||0,first=at?.f||0,right=at?.r||0;const wrong=(at?.w||[]).map(k=>items[k]).filter(Boolean);
  let kept=!!at;const mark=()=>{kept=items.every(x=>x.ref);Resume.keep({title,home,kind,key,items,i:i+1,first,right,wrong})};
  const step=()=>{stopSay();if(i>=items.length)return end();const it=items[i];
    view(`<div class="top"><button class="btn quiet" id="quit">離開</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${i}" aria-label="進度"><i style="width:${100*i/items.length}%"></i></div><span class="muted">${i+1} / ${items.length}</span></div><div class="q" id="q"></div>`,title);
    $('#quit').onclick=()=>{if(kept)toast('已記住進度，可以從首頁接著做');go(home)};let answered=false;
    T[it.t]($('#q'),it,(ok,opt={})=>{if(answered)return;answered=true;
      if(it.t!=='card'){if(!it.retry){first++;if(ok)right++;logAnswer(kind,ok)}it.on&&!it.retry&&it.on(ok);if(!ok&&!it.retry){wrong.push(it);if(it.redo!==false)items.push({...it,retry:true})}}
      mark();
      if(opt.auto){i++;step();return}
      const n=document.createElement('div');n.className='next';n.innerHTML='<button class="btn main">下一題</button>';n.firstChild.onclick=()=>{i++;step()};$('#q').append(n);n.firstChild.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})});
    window.scrollTo(0,0)};
  const end=()=>{Resume.drop('s');const pct=first?Math.round(100*right/first):100;if(key)markDone(key,pct,kind);else markDone('_',0,kind);
    view(`<div class="q"><h1>${esc(title)}完成</h1><p class="lead">${first?`第一次作答答對 ${right} 題，共 ${first} 題（${pct}%）。`:'這一輪看完了。'}</p>
      ${wrong.length?`<h2>需要再看一次</h2><ul class="list">${wrong.map(w=>`<li><div class="item" style="padding:10px 6px;display:flex;justify-content:space-between;align-items:center"><span>${w.sum||''}</span>${w.snd?sayBtn(w.snd,'播放',w.own):''}</div></li>`).join('')}</ul>${wrong.some(w=>w.qk)?'<p class="muted">答錯的題目已收進<a href="#/wrong">錯題本</a>，明天會再考。</p>':''}`:''}
      <div class="next" style="justify-content:flex-start">${nextToday()}${onEnd?`<button class="btn" id="again">${onEnd.n}</button>`:''}${home==='#/home'?'':`<a class="btn quiet" href="${home}">返回</a>`}</div></div>`,title);
    if(onEnd)$('#again').onclick=onEnd.f;window.scrollTo(0,0);main.focus({preventScroll:true})};
  step();
}
const fb=(ok,h)=>`<div class="fb ${ok?'':'no'}" role="status"><p><b>${ok?'答對了':'再記一次'}</b></p>${h}</div>`;
const wordInfo=i=>{const w=DB.W[i],x=DB.X[w[5]];return `<p><b class="en" style="font-size:calc(22px*var(--z))">${esc(w[0])}</b> ${w[1]?'/'+esc(w[1])+'/':''} ${sayBtn(w[0])}<br>${esc(w[2])}</p>${parts(w[0])}${x?`<p><span class="en">${en(x[0])}</span><br>${esc(x[1])}</p>`:''}`};
const add=(box,h)=>box.insertAdjacentHTML('beforeend',h);

const T={
  card(box,it,done){const w=DB.W[it.i],x=DB.X[w[5]];
    box.innerHTML=`<div class="ruled ${w[0].length>11?'long':''}" lang="en">${esc(w[0])}</div><div class="card-info">${w[1]?`<span class="muted">/${esc(w[1])}/</span>`:''} ${sayBtn(w[0],'播放單字')}<p class="g">${esc(w[2])}</p>${parts(w[0])}</div>
      ${x?`<div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1" lang="en">${en(x[0])}</p>${sayBtn(x[0],'播放例句')}</div><p class="muted">${esc(x[1])}</p></div>`:w[3]?`<div class="ex"><p class="muted small">英文解釋</p><p lang="en">${en(w[3])}</p></div>`:''}
      <div class="next" style="justify-content:center"><button class="btn quiet" id="kn">早就會了</button><button class="btn main" id="ok">看完了，下一個</button></div>`;
    say(w[0]);$('#ok').onclick=()=>done(true,{auto:true});$('#ok').focus({preventScroll:true});$('#kn').onclick=()=>{setKnown(it.i);it.skip&&it.skip();done(true,{auto:true})}},
  choice(box,it,done){const o=it.keep?it.opts.map((t,k)=>[t,k]):shuffle(it.opts.map((t,k)=>[t,k]));
    box.innerHTML=`${it.head}<div class="opts">${o.map(([t],k)=>`<button class="opt" data-k="${k}" ${it.oen?'lang="en"':''}><kbd>${k+1}</kbd><span class="${it.oen?'en':''}">${esc(t)}</span></button>`).join('')}</div>`;
    const gap=$('.passage .gap[data-gap]',box);if(gap){const s=gap.closest('.prose');s.scrollTop+=gap.getBoundingClientRect().top-s.getBoundingClientRect().top-s.clientHeight/2} // 短文較長時，捲到要考的那一格
    if(it.say)(it.own?sayOwn:say)(it.say);const bs=$$('.opt',box);
    const pick=b=>{if(bs[0].disabled)return;const k=o[b.dataset.k][1],ok=k===0;bs.forEach((x,j)=>{x.disabled=true;if(o[j][1]===0)x.classList.add('yes'),x.insertAdjacentHTML('beforeend','<em>正解</em>')});if(!ok)b.classList.add('no'),b.insertAdjacentHTML('beforeend','<em>你的答案</em>');add(box,fb(ok,it.why||''));done(ok)};
    bs.forEach(b=>b.onclick=()=>pick(b));T.keys=e=>{const b=bs[+e.key-1];if(b&&!b.disabled){e.preventDefault();pick(b)}}},
  spell(box,it,done){const w=DB.W[it.i],x=DB.X[w[5]];const mask=x&&new RegExp('\\b'+w[0].replace(/[^A-Za-z\-']/g,'.')+'\\b','i').test(x[0])?x[0].replace(new RegExp('\\b'+w[0]+'\\b','ig'),'___'):'';
    box.innerHTML=`<p class="ask">${esc(w[2])} ${sayBtn(w[0],'播放單字')}</p>${mask?`<p class="en" style="font-size:calc(20px*var(--z))">${en(mask)}</p>`:''}<form><input class="ruled left ${w[0].length>11?'long':''}" lang="en" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="輸入英文單字" placeholder="${esc(w[0][0])}${' _'.repeat(Math.min(w[0].length-1,14))}"><div class="next"><button type="button" class="btn quiet" id="idk">不會，看答案</button><button class="btn main">檢查</button></div></form>`;
    say(w[0]);const f=$('form',box),inp=$('input',box);inp.focus({preventScroll:true});
    const fin=ok=>{inp.disabled=true;$('.next',f).remove();add(box,fb(ok,wordInfo(it.i)));done(ok)};
    f.onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v){toast('先寫出單字');return}fin(v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')===w[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))};$('#idk').onclick=()=>fin(false)},
  /* 搭配詞：看中文和例句，自己拼出關鍵字 */
  type(box,it,done){const [q,o,,zh]=it.q,a=o[0];
    box.innerHTML=`<p class="ask">${esc(zh)}</p>${q==='___'?'':`<p class="en" style="font-size:calc(20px*var(--z))" lang="en">${en(q)}</p>`}<form><input class="ruled left" lang="en" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="輸入空格裡的英文字" placeholder="${esc(a.includes(' ')?a.split(' ').map(x=>x[0]+'…').join(' '):a.length>9?a[0]+`… ${a.length} 個字母`:a[0]+' _'.repeat(a.length-1))}"><div class="next"><button type="button" class="btn quiet" id="idk">不會，看答案</button><button class="btn main">檢查</button></div></form>`;
    if(it.pre)box.insertAdjacentHTML('afterbegin',it.pre);if(it.say)say(it.say);
    const f=$('form',box),inp=$('input',box),same=s=>s.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();inp.focus({preventScroll:true});
    const fin=ok=>{inp.disabled=true;$('.next',f).remove();add(box,fb(ok,it.why));(it.own?sayOwn:say)(it.read||q.replace('___',a));done(ok)};
    f.onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(!v){toast('先寫出空格裡的字');return}fin([a,...(it.also||[])].some(x=>same(x)===same(v)))};$('#idk').onclick=()=>fin(false)},
  dict(box,it,done){const [a,z]=it.x;box.innerHTML=`<p class="ask">聽句子，把聽到的英文寫下來。</p><div class="row" style="margin-bottom:16px"><button class="btn" id="p1">${I.play}播放</button><button class="btn" id="p2">慢速播放</button><button class="btn quiet" id="hint">顯示中文提示</button></div><p id="zh" class="muted" hidden>${esc(z)}</p><form><textarea lang="en" aria-label="輸入聽到的句子" spellcheck="false" autocapitalize="off"></textarea><div class="next"><button class="btn main">檢查</button></div></form>`;
    say(a);$('#p1').onclick=()=>say(a);$('#p2').onclick=()=>say(a,.65);$('#hint').onclick=()=>$('#zh').hidden=false;const ta=$('textarea',box);ta.focus({preventScroll:true});
    ta.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('form',box).requestSubmit()}};
    $('form',box).onsubmit=e=>{e.preventDefault();if(!ta.value.trim()){toast('先寫下你聽到的字，不確定也沒關係');return}const c=compare(a,ta.value),ok=c.pct>=90;ta.disabled=true;$('.next',box).remove();add(box,fb(ok,`<p class="diff">${c.html}</p><p>${esc(z)}</p><p class="small">相符 ${c.pct}%${c.exact?'':'，畫線的是漏掉或寫錯的字。'}</p>`));done(ok)}},
  rewrite(box,it,done){rewriteBox(box,it,done)},sent(box,it,done){sentBox(box,it,done)},quick(box,it,done){quickBox(box,it,done)},
  /* 找出錯誤：點一下句子裡有問題的字 */
  spot(box,it,done){const [q,,,z,,,bad]=it.q,[x,y]=q.split('___'),sp=s=>s.split(' ').filter(Boolean),glue=/^[.,?!]/.test(y)?y.match(/^[.,?!]+/)[0]:'',W=[...sp(x).map(w=>[w,0]),...sp(bad+glue).map(w=>[w,1]),...sp(y.slice(glue.length)).map(w=>[w,0])];
    if(/^(but|so) /.test(bad))W[0][1]=1; // although…but、because…so 拿掉哪一個都對
    box.innerHTML=`<p class="ask">「${esc(z)}」點出句子裡有問題的字。</p><div class="tiles" lang="en">${W.map(([w],k)=>`<button class="tile" data-k="${k}">${esc(w)}</button>`).join('')}</div>`;
    on('.tile',e=>{const ok=!!W[e.dataset.k][1];$$('.tile',box).forEach((t,k)=>{t.disabled=true;if(W[k][1])t.classList.add('hit')});if(!ok)e.classList.add('miss');add(box,fb(ok,it.why));if(ok)say(it.snd);done(ok)})},
  /* 單字重音：點出唸得最重的音節 */
  stress(box,it,done){const [,,,z,s,k,talk,ex]=it.q;box.innerHTML=`<p class="ask">聽發音，點出重音在哪個音節。</p><p class="muted">${esc(z)}</p>${ex?`<p class="en" style="font-size:calc(20px*var(--z))" lang="en">${en(ex)}</p>`:''}<div class="row"><button class="btn" data-say="${esc(talk)}">${I.play}再聽一次</button><button class="btn quiet" data-say="${esc(talk)}" data-slow>慢速播放</button></div><div class="tiles syls" lang="en">${s.map((x,i)=>`<button class="tile" data-k="${i}">${esc(x)}</button>`).join('')}</div>`;say(it.say);
    const bs=$$('.tile',box),pick=e=>{if(bs[0].disabled)return;const ok=+e.dataset.k===k;bs.forEach((t,i)=>{t.disabled=true;if(i===k)t.classList.add('hit')});if(!ok)e.classList.add('miss');add(box,fb(ok,it.why));done(ok)};bs.forEach(b=>b.onclick=()=>pick(b));T.keys=e=>{const b=bs[+e.key-1];if(b&&!b.disabled){e.preventDefault();pick(b)}}},
  order(box,it,done){const [a,z]=it.x,words=a.split(' ');let sh=shuffle(words.map((w,k)=>[w,k]));if(sh.every((s,k)=>s[1]===k))sh.reverse();const out=[];
    box.innerHTML=`<p class="ask">${esc(z)}</p><div class="tiles out" aria-label="你的句子"></div><div class="tiles in" aria-label="可用的字"></div><div class="next"><button class="btn quiet" id="clr">全部清除</button><button class="btn main" id="chk" disabled>檢查</button></div>`;
    const draw=()=>{$('.out',box).innerHTML=out.map(k=>`<button class="tile" data-o="${k}">${esc(sh[k][0])}</button>`).join('');$('.in',box).innerHTML=sh.map((s,k)=>out.includes(k)?'':`<button class="tile" data-n="${k}">${esc(s[0])}</button>`).join('');$('#chk').disabled=out.length!==sh.length;$$('[data-n]',box).forEach(b=>b.onclick=()=>{out.push(+b.dataset.n);draw()});$$('[data-o]',box).forEach(b=>b.onclick=()=>{out.splice(out.indexOf(+b.dataset.o),1);draw()})};draw();
    $('#clr').onclick=()=>{out.length=0;draw()};
    $('#chk').onclick=()=>{const mine=out.map(k=>sh[k][0]).join(' '),ok=mine===a;$$('.tile',box).forEach(t=>t.disabled=true);$('.next',box).remove();add(box,fb(ok,`<p class="en" style="font-size:calc(21px*var(--z))">${en(a)} ${sayBtn(a)}</p>${ok?'':'<p class="small">有些句子可以有不同語序，這裡以參考答案為準。</p>'}`));say(a);done(ok)}},
  trans(box,it,done){const [a,z]=it.x;box.innerHTML=`<p class="ask">${esc(z)}</p><form><textarea lang="en" aria-label="輸入英文翻譯" autocapitalize="off"></textarea><div class="next"><button class="btn main">對照參考答案</button></div></form>`;const ta=$('textarea',box);ta.focus({preventScroll:true});
    ta.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('form',box).requestSubmit()}};
    $('form',box).onsubmit=e=>{e.preventDefault();if(!ta.value.trim()){toast('先試著寫寫看');return}const c=compare(a,ta.value);ta.disabled=true;$('.next',box).remove();
      const ref=`<p class="diff">${c.html} ${sayBtn(a)}</p>`;if(c.exact){add(box,fb(true,ref));return done(true)}
      add(box,`<div class="fb"><p><b>參考答案</b></p>${ref}<p class="small">畫線的是和你寫的不同的字。意思對、文法對，就算不同寫法也可以算對。</p></div><div class="next" id="self"><button class="btn" data-s="0">要再練</button><button class="btn main" data-s="1">我寫的也對</button></div>`);
      $$('[data-s]',box).forEach(b=>b.onclick=()=>{$('#self').remove();done(b.dataset.s==='1',{auto:true})})}},
  speak(box,it,done){const [a,z]=it.x;box.innerHTML=`${it.ctx||''}<p class="ask">${it.hide?esc(z):'先聽一次，再跟著唸。'}</p><div class="ex" id="mod" ${it.hide?'hidden':''}><p class="en" id="tx" lang="en">${en(a)}</p>${it.hide?'':`<p class="muted">${esc(z)}</p>`}</div><div class="row"><button class="btn" id="p1">${I.play}${it.hide?'聽參考說法':'播放'}</button>${it.hide?'<button class="btn quiet" id="sh">看參考說法</button>':'<button class="btn" id="p2">慢速播放</button>'}</div><div id="mic" style="margin-top:16px"></div><div id="res"></div><div class="next" id="sk"><button class="btn quiet" id="skip">跳過</button></div>`;
    if(!it.hide)say(a);else if(it.pre)say(it.pre);$("#p1").onclick=()=>say(a);if($('#p2'))$('#p2').onclick=()=>say(a,.65);if($('#sh'))$('#sh').onclick=()=>$('#mod').hidden=false;
    const fin=(ok)=>{$('#sk')?.remove();done(ok)};$('#skip').onclick=()=>done(false,{auto:true});it.redo=false;
    micBox($('#mic'),alts=>{const best=alts.map(t=>[compare(a,t),t]).sort((x,y)=>y[0].pct-x[0].pct)[0],c=best[0],ok=c.pct>=(it.hide?55:75);$('#mod').hidden=false;
      $('#res').innerHTML=`<div class="fb ${ok?'':'no'}" role="status"><p><b>${ok?'說得很清楚':'再試一次，或繼續下一題'}</b>，辨識相符 ${c.pct}%</p><p class="diff">${c.html}</p><p class="small">系統聽到：<span class="en">${esc(best[1])}</span></p>${it.hide?'<p class="small">說法不必和參考一字不差，意思到了就可以。</p>':''}</div>`;
      if(ok)fin(true);else if(!$('#keep')){$('#skip').textContent='繼續下一題'}},()=>fin(true))}
};
/* 語音辨識 + 錄音回放 */
function micBox(el,onText,onSelf){let rec=null,chunks=[],lis=null,stream=null,url=null;
  el.innerHTML=`<div class="row">${SR?`<button class="btn main" id="m1">${I.mic}開始說</button>`:''}<button class="btn" id="m2">${I.mic}錄音自己聽</button><audio id="au" controls hidden></audio></div><p class="small muted" id="ms" role="status">${SR?'按「開始說」後，瀏覽器會辨識你說的英文。':'這個瀏覽器沒有語音辨識，請用錄音和範例比對。用 Chrome 可以自動辨識。'}</p>`;
  const ms=$('#ms',el),b1=$('#m1',el),b2=$('#m2',el);
  if(b1)b1.onclick=()=>{if(lis){lis.stop();return}stopSay();b1.classList.add('rec');b1.innerHTML=I.mic+'說完了';ms.textContent='正在聽…';lis=listen(r=>{lis=null;if(!el.isConnected)return;b1.classList.remove('rec');b1.innerHTML=I.mic+'再說一次';if(r.error){ms.textContent=r.error;return}ms.textContent='';onText(r.alts)})};
  b2.onclick=async()=>{if(rec){rec.stop();return}stopSay();if(!navigator.mediaDevices||!window.MediaRecorder){ms.textContent='這個瀏覽器不支援錄音。';return}
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){ms.textContent='無法使用麥克風。請允許瀏覽器使用麥克風後再試。';return}
    if(!el.isConnected){stream.getTracks().forEach(t=>t.stop());return}
    chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const type=rec.mimeType;rec=null;b2.classList.remove('rec');b2.innerHTML=I.mic+'重新錄音';if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type}));const au=$('#au',el);au.src=url;au.hidden=false;ms.textContent='播放錄音，和範例比較看看。錄音不會儲存。';if(onSelf&&!$('#selfok',el)){add(el,'<button class="btn" id="selfok">我唸好了</button>');$('#selfok',el).onclick=()=>{$('#selfok',el).remove();onSelf()}}};rec.start();b2.classList.add('rec');b2.innerHTML=I.mic+'停止錄音';ms.textContent='錄音中…'};
  onLeave(()=>{lis?.abort();if(rec&&rec.state!=='inactive'){rec.onstop=()=>stream.getTracks().forEach(t=>t.stop());rec.stop()}});
}
/* 一頁多題（文法、聽力、閱讀） */
function qform(el,qs,{kind,oen=true,onDone,instant=true,onShow,onPick}){let n=0,r=0;const ans=[];const sh=qs.map(q=>shuffle(q[1].map((t,k)=>[t,k])));
  el.innerHTML=qs.map((q,j)=>`<div class="block" data-q="${j}"><p class="ask ${oen?'en':''}" style="font-size:calc(20px*var(--z))">${j+1}. ${en(q[0])}</p><div class="opts">${sh[j].map(([t],k)=>`<button class="opt" data-k="${k}"><span class="en">${esc(t)}</span></button>`).join('')}</div></div>`).join('');
  const show=(j,k)=>{const b=$(`[data-q="${j}"]`,el),bs=$$('.opt',b);bs.forEach((x,m)=>{x.disabled=true;x.classList.remove('sel');if(sh[j][m][1]===0)x.classList.add('yes'),x.insertAdjacentHTML('beforeend','<em>正解</em>')});if(k!=null&&sh[j][k][1])bs[k].classList.add('no'),bs[k].insertAdjacentHTML('beforeend','<em>你的答案</em>');if(qs[j][2])add(b,`<div class="fb ${k!=null&&!sh[j][k][1]?'':'no'}">${esc(qs[j][2])}</div>`);onShow&&onShow(j)};
  $$('[data-q]',el).forEach(b=>$$('.opt',b).forEach(o=>o.onclick=()=>{const j=+b.dataset.q,k=+o.dataset.k;if(instant){if(ans[j]!=null)return;ans[j]=k;const ok=sh[j][k][1]===0;n++;if(ok)r++;logAnswer(kind,ok);markQ(qs[j],ok);show(j,k);if(n===qs.length)onDone(Math.round(100*r/n),r,n)}else{ans[j]=k;$$('.opt',b).forEach(x=>{x.classList.toggle('sel',x===o);x.setAttribute('aria-pressed',x===o)});onPick&&onPick()}}));
  return{submit(){let c=0;qs.forEach((_,j)=>{const ok=ans[j]!=null&&sh[j][ans[j]][1]===0;if(ok)c++;logAnswer(kind,ok);if(ans[j]!=null)markQ(qs[j],ok);show(j,ans[j])});return c},left:()=>qs.length-ans.filter(x=>x!=null).length,get:()=>qs.map((_,j)=>ans[j]==null?null:sh[j][ans[j]][1]),set:a=>a.forEach((v,j)=>{const k=v==null||!sh[j]?-1:sh[j].findIndex(x=>x[1]===v);if(k>=0)$$('.opt',$(`[data-q="${j}"]`,el))[k].click()})}}
function finishBlock(pct,r,n,next){add(main,`<div class="fb ${pct>=60?'':'no'}" id="fin" role="status"><p><b>答對 ${r} 題，共 ${n} 題（${pct}%）</b></p><p>${pct>=80?'這一課掌握得很好。':pct>=60?'大致懂了，錯的題目再看一次解說。':'建議重讀內容，再練習一次。'}${r<n?'答錯的題目已收進<a href="#/wrong">錯題本</a>，明天會再考。':''}</p></div><div class="next" style="justify-content:flex-start">${nextToday()}${next?`<a class="btn" href="${next[0]}">${next[1]}</a>`:''}<button class="btn quiet" id="re">再練一次</button></div>`);$('#re').onclick=()=>{route()};$('#fin').scrollIntoView({block:'nearest'})}

/* ============ 單字題目 ============ */
function distract(i,l){if(l===1){const u=UNITS[1].find(u=>u.ids.includes(i)),c=u?u.ids.filter(k=>k!==i&&g1(k)!==g1(i)):[];if(c.length>3)return sample(c,3)}const pos=g1(i).split(' ')[0],ids=stageIds(l).filter(k=>k!==i&&g1(k)!==g1(i));const same=ids.filter(k=>g1(k).split(' ')[0]===pos);return sample(same.length>12?same:ids,3)}
const wItem={
  zh:(i,l)=>({t:'choice',head:`<div class="ruled ${DB.W[i][0].length>11?'long':''}" lang="en">${esc(DB.W[i][0])}</div>`,say:DB.W[i][0],opts:[i,...distract(i,l)].map(g1)}),
  en:(i,l)=>({t:'choice',head:`<p class="ask">${esc(DB.W[i][2])}</p>`,oen:1,opts:[i,...distract(i,l)].map(k=>DB.W[k][0])}),
  ear:(i,l)=>({t:'choice',head:`<p class="ask">聽發音，選出意思。</p><div class="row"><button class="btn" data-say="${esc(DB.W[i][0])}">${I.play}再聽一次</button></div>`,say:DB.W[i][0],opts:[i,...distract(i,l)].map(g1)}),
  spell:i=>({t:'spell',i})};
const VKEY={zh:'vz',en:'ve',ear:'va',spell:'vs'};
const W=(m,i,l)=>({...wItem[m](i,l),ref:['w',DB.W[i][0],m,l],why:wordInfo(i),on:ok=>{rec(VKEY[m],ok);grade(i,ok)},sum:`<b class="en">${esc(DB.W[i][0])}</b>　${esc(DB.W[i][2])}`,snd:DB.W[i][0]});
/* 學新單字：看卡片時按「早就會了」，後面這個字的題目就拿掉 */
const cardItem=(items,i)=>({t:'card',i,ref:['c',DB.W[i][0]],skip:()=>{for(let k=items.length-1;k>=0;k--)if(items[k].wi===i)items.splice(k,1)}});
const learnItem=(m,i,l)=>({...W(m,i,l),wi:i,ref:['w',DB.W[i][0],m,l,1]});
function startLearn(l,u){const unit=UNITS[l][u],fresh=unit.ids.filter(i=>!boxOf(i)).slice(0,S.set.daily);if(!fresh.length){startDrill(l,u,'zh');return}
  const items=[];const quiz=[];fresh.forEach(i=>items.push(cardItem(items,i)));
  shuffle(fresh).forEach(i=>quiz.push(learnItem('zh',i,l)));shuffle(fresh).forEach(i=>quiz.push(learnItem('spell',i,l)));items.push(...quiz);
  const more=()=>{const n=nextUnit(l);startLearn(l,UNITS[l][u].ids.some(i=>!boxOf(i))?u:n)};
  session({title:'學新單字',home:`#/vocab/${l}/${u}`,items,kind:'vocab',onEnd:{n:'再學一組',f:more}})}
function startDrill(l,u,m){const ids=UNITS[l][u].ids;session({title:UNITS[l][u].name+'練習',home:`#/vocab/${l}/${u}`,items:shuffle(ids).map(i=>W(m,i,l)),kind:'vocab',key:`v${l}-${u}`})}
function startWeak(){const d=weak().slice(0,20);if(!d.length){toast('目前沒有常錯的單字');return}session({title:'常錯單字',home:'#/vocab',items:shuffle(d).map((i,k)=>W(['spell','zh','ear'][k%3],i,DB.W[i][6])),kind:'vocab'})}
function startReview(){const d=due().slice(0,40),m=mineDue().slice(0,40-d.length);if(!d.length&&!m.length){toast('目前沒有到期的單字');return}session({title:'複習',home:'#/vocab',items:shuffle([...d.map(i=>W(['zh','spell','ear','en'][(boxOf(i)-1)%4],i,DB.W[i][6])),...m.map(x=>mItem(x))]),kind:'review',onEnd:due().length+mineDue().length>d.length+m.length?{n:'繼續複習',f:startReview}:null})}

/* ============ 頁面 ============ */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const TAB=[['home','今天','M4 11l8-7 8 7v9H4zM10 20v-6h4v6'],['vocab','單字','M4 7h13v13H4zM8 4h12v12M7.5 12h6M7.5 15.5h4'],['grammar','文法','M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14'],['more','練習','M5 11a7 7 0 0 0 14 0M12 18v3M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z'],['me','紀錄','M5 20V10M12 20V4M19 20v-7']];
/* 練習的分組：手機的「練習」頁和電腦版左側選單共用。新功能加在這裡就會兩邊都出現 */
const HUB=[['聽說讀寫',[['ask','問答批改','回答英文問題，指出哪裡要改、為什麼'],['listen','聽力','情境對話、學術講座、文章填空、連音弱讀'],['speak','口說','限時開口、救場句、AI 對話、選擇對話、跟讀'],['read','閱讀','短文、商務信件、貼上自己的文章'],['write','寫作','句子重組、句子改寫、中翻英、寫作任務'],['sounds','字母與發音','26 個字母、自然發音、KK 音標']]],
  ['故事與主題',[['story','連載故事','一天一集，看完才知道接下來發生什麼事'],['week','主題週','單字、聽力、閱讀、口說圍繞同一個主題']]],
  ['單字與考試',[['extra','單字加強','搭配詞、易混淆字、單字重音、配對遊戲'],['my','我的單字本','加入自己遇到的字，一起排進複習'],['mock','多益模擬','限時模擬、句子與段落填空、商務對話']]],
  ['複習與進步',[['sent','整句複習','看中文說出整句英文，練到能直接開口'],['wrong','錯題本','文法、聽力、閱讀和多益答錯的題目'],['weak','弱點分析','看哪個文法重點和題型最需要加強'],['can','能力清單','完成小任務，看看自己能做到哪些事'],['grow','口說成長紀錄','每 30 天錄同一題，和以前的自己比較']]]];
function drawTabs(cur){const c=cur==='find'||HUB.some(g=>g[1].some(h=>h[0]===cur))?'more':cur==='place'?'home':cur==='set'?'me':cur;$('#tabs').innerHTML=TAB.map(([k,n,d])=>`<a href="#/${k}" ${k===c?'aria-current="page"':''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join('')}
const TOPNAV=[['home','今天的練習'],['vocab','單字'],['grammar','文法'],['me','我的紀錄'],['set','設定與備份'],['find','搜尋']];
function drawNav(cur){drawTabs(cur);const li=([k,n])=>`<li><a href="#/${k}" ${k===cur?'aria-current="page"':''}>${n}</a></li>`;$('#nav').innerHTML=`<div class="plate"><b>英文自學簿</b><span>程度：${LEVELS[level()].n}<br>連續練習 ${streak()} 天</span></div><ul>${TOPNAV.map(li).join('')}</ul>${HUB.map(([t,L],i)=>`<p class="gh" id="gh${i}">${t}</p><ul aria-labelledby="gh${i}">${L.map(li).join('')}</ul>`).join('')}`;$('#nav [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})}

const LTAB=[['dialog','情境對話'],['graph','圖表聽力'],['lecture','學術講座'],['fill','文章填空'],['link','連音弱讀'],['reply','應答問題'],['dict','句子聽寫'],['pairs','分辨發音'],['accent','不同口音']];
const WTAB=[['order','句子重組'],['change','句子改寫'],['trans','中翻英'],['task','寫作任務']];
const STAB=[['shadow','跟讀'],['quick','限時開口'],['rescue','救場句'],['choose','選擇對話'],['ai','AI 對話'],['follow','整篇跟讀'],['phrase','商務句型'],['role','角色扮演'],['talk','自由發表']];
const RT=[['','字根'],['pre','字首'],['suf','字尾']];
/* 今天的練習：[種類, 標題, 說明, 連結, 做完了嗎]。首頁和練習結束的「接著做」共用 */
function dayRows(){
  const l=level(),d=due().length+mineDue().length,u=nextUnit(l),k=dayAll(today()).k;const gi=pickNext(GRAMMAR,'g',l),li=pickNext(DIALOGS,'l',l),ri=pickNext(READINGS,'r',l);const plan=dayPlan(today(),l),fi=pickNext(READINGS,'d',l),ki=pickTopic(LINKS,'j'),ei=pickLec(l),ri2=pickNext(REWRITE,'u',l),ui=plan.use==='grammar'?0:pickTopic(SETS[plan.use].A,SETS[plan.use].k),ci=pickNext(CHOICE,'b',l),ai=pickNext(ASK,'A',l),sd=sentDue().length,nw=newToday(),wd=wrongDue().length;
  const rows=[
   ['review',d?`複習 ${d} 個到期單字`:'今天沒有到期的複習',d?'趁還沒忘記，再想一次最有效':'學過的單字會在 1、3、7、14 天後回來',d?'#go-review':'',!!k['review!']||!d],
   ...(wd||k['wrong!']?[['wrong',wd?`複習 ${wd} 題錯題`:'今天的錯題複習完了','文法、聽力、閱讀和多益',wd?'#go-wrong':'',!wd]]:[]),
   ...(sd||k['sent!']?[['sent',sd?`複習 ${Math.min(15,sd)} 個整句`:'今天的整句複習完了','看中文說出英文',sd?'#go-sent':'',!sd]]:[]),
   ['vocab',nw>=goal()?`今天學了 ${nw} 個新單字`:nw?`再學 ${goal()-nw} 個新單字`:`學 ${goal()} 個新單字`,`${LEVELS[l].n}，${UNITS[l][u].name}`,'#go-learn',nw>=goal()||(!!k['vocab!']&&learned(stageIds(l))===stageIds(l).length)],
   plan.use==='grammar'?['grammar',GRAMMAR[gi].t,'文法',`#/grammar/${gi}`,!!k['grammar!']]:[plan.use,SETS[plan.use].n+'：'+SETS[plan.use].A[ui].t,plan.use==='rescue'?'口說':'單字加強',`#/${SETS[plan.use].h||plan.use}/${ui}`,!!k[plan.use+'!']],
   plan.ear?['listen',...(plan.ear==='fill'?[READINGS[fi].t,'聽力，文章填空',`#/listen/fill/${fi}`]:plan.ear==='lecture'?[LECTURES[ei].z,'聽力，學術講座',`#/listen/lecture/${ei}`]:plan.ear==='link'?['連音與弱讀：'+LINKS[ki].t,'聽力，連音弱讀',`#/listen/link/${ki}`]:[DIALOGS[li].t,'聽力對話',`#/listen/dialog/${li}`]),!!(k['listen!']||k['link!'])]:['read',READINGS[ri].t,'閱讀，'+READINGS[ri].k,`#/read/${ri}`,!!k['read!']],
   plan.out==='choose'?['speak',CHOICE[ci].t,'選擇對話',`#/speak/choose/${ci}`,!!k['speak!']]:plan.out==='quick'?['speak','限時開口 5 題','口說','#go-quick',!!k['speak!']]:plan.out==='ask'?['ask','問答批改：'+ASK[ai].t,'寫作和口說',`#/ask/${ai}`,!!k['ask!']]:plan.out==='speak'?['speak','跟讀 8 個句子','口說','#go-shadow',!!k['speak!']]:plan.out==='rewrite'?['write','句子改寫：'+REWRITE[ri2].t,'寫作，句子改寫',`#/write/change/${ri2}`,!!(k['write!']||k['rewrite!'])]:['write','重組 8 個句子','寫作','#go-order',!!(k['write!']||k['rewrite!'])]];
  const names={grammar:[GRAMMAR,'g','文法練習'],listen:[DIALOGS,'l','聽力練習'],read:[READINGS,'r','閱讀練習'],conf:[CONF,'f','易混淆字練習'],err:[ERR,'e','改錯練習'],stress:[STRESS,'n','重音練習'],family:[FAMILY,'q','詞性變化練習'],rescue:[RESCUE,'R','救場句練習'],ask:[ASK,'A','問答批改練習'],...(plan.out==='rewrite'?{write:[REWRITE,'u','寫作練習']}:{}),...(plan.out==='choose'?{speak:[CHOICE,'b','口說練習']}:{})};
  const did=(arr,p)=>arr.findIndex((_,i)=>S.done[p+i]?.t===today());
  rows.forEach(r=>{let m=names[r[0]];if(!m||!r[4])return;if(r[0]==='listen'&&did(DIALOGS,'l')<0){const a=did(READINGS,'d'),b=did(LINKS,'j'),c=did(LECTURES,'L');if(c>=0){r[1]='學術講座：'+LECTURES[c].z;return}if(a>=0){r[1]='文章填空：'+READINGS[a].t;return}if(b>=0){r[1]='連音與弱讀：'+LINKS[b].t;return}}const j=did(m[0],m[1]);const g=SETS[m[0]===REWRITE?'rewrite':r[0]];r[1]=j<0?m[2]:(g?g.n+'：':'')+m[0][j].t}); // 已完成的項目顯示今天做過的內容
  return {rows,k,nw}}
const GO={'#go-review':()=>startReview(),'#go-wrong':()=>startWrong(),'#go-sent':()=>startSents(),'#go-quick':()=>startQuick(level()),'#go-learn':()=>startLearn(level(),nextUnit(level())),'#go-shadow':()=>startSent('speak',level()),'#go-order':()=>startSent('order',level())};
/* 練習結束後的主要按鈕：今天還沒做的下一項；都做完就回首頁 */
function nextToday(){if(!S.set.level)return '<a class="btn" href="#/home">今天的練習</a>';const {rows}=dayRows(),r=rows.find(r=>!r[4]&&r[3]);return r?`<a class="btn main" href="${r[3]}" id="nt">接著做：${esc(r[1])}</a><a class="btn quiet" href="#/home">今天完成 ${rows.filter(r=>r[4]).length} / ${rows.length} 項</a>`:'<a class="btn main" href="#/home">今天的練習都完成了</a>'}

const P={
home(){
  if(!S.set.level)return view(`<h1>從哪裡開始？</h1><p class="lead">如果學過一點英文，先做程度檢測，大約五分鐘。完全沒學過，直接從字母和發音開始。之後都可以隨時更換程度。</p>
    <div class="ruled left" lang="en" style="margin:10px 0 28px">Hello!</div><div class="row"><a class="btn main" href="#/place">做程度檢測</a><button class="btn" id="zero">從零開始</button></div><h2>或直接選擇程度</h2>${shelf()}`,'開始'),$('#zero').onclick=()=>{S.set.level=1;save();go('#/sounds')},bindShelf();
  const {rows,k,nw}=dayRows();
  const n=rows.filter(r=>r[4]).length;
  view(`<div class="hd"><h1>${n===rows.length?'今天的練習都完成了':'今天的練習'}</h1><a class="btn quiet" href="#/find">搜尋</a></div>${Resume.box()}<p class="lead">${n===rows.length?'明天會有新的內容。還有力氣的話，可以從選單多練一項。':`照順序做完${'五六七'[rows.length-5]}項，大約 ${rows.length*5} 分鐘。`}</p>${busyRow(k,n===rows.length)}
   <div class="goal"><span>今日新單字 <b>${nw}</b> / ${goal()}</span><progress max="${goal()}" value="${Math.min(nw,goal())}" aria-label="今日新單字進度"></progress><a href="#/set">調整目標與提醒</a></div>
   <ul class="today">${rows.map(r=>`<li class="${r[4]?'done':''}"><a ${r[3]?`href="${r[3]}"`:''}><span class="stamp">${r[4]?I.check:''}</span><span>${esc(r[1])}<small>${esc(r[2])}</small></span><span class="go">${r[4]?'完成':'開始'}</span></a></li>`).join('')}</ul>
   ${vBox()}${retestBox()}${Sync.homeBox()}${sideList()}${weekBox()}`);Sync.bind();Resume.bind();bindRetest();if($('#bz'))$('#bz').onclick=startBusy;},

sounds(a){const tab=a==='vowel'||a==='cons'?a:'abc',G=tab==='vowel'?SOUNDS.slice(0,4):tab==='cons'?SOUNDS.slice(4):[];view(`<h1>字母與發音</h1><p class="lead">${tab==='abc'?'先認識 26 個字母，再學母音和子音怎麼唸。點任何一格都會播放發音。':'看到字母怎麼唸。點單字會播放發音。符號採用台灣常用的 KK 音標；單字卡上的音標來自字典，是英式標法，看起來會有些不同。'}</p>${tabs('#/sounds',tab,[['abc','字母'],['vowel','母音'],['cons','子音與字尾']])}
   ${tab==='abc'?`<div class="letters">${LETTERS.map(([a,w,z])=>`<button data-say="${a[0]}. ${w}."><div class="ruled">${a}</div><span class="en">${w}</span> <span class="muted small">${z}</span></button>`).join('')}</div>`:''}
   ${G.map(g=>`<h2>${g.t}</h2><p class="muted">${g.n}</p><div class="sounds">${g.s.map(([k,sp,w,h])=>`<div class="sound"><span class="k">[${k}]</span><span class="muted">${sp}</span><div class="row" style="gap:4px 12px;margin:4px 0">${w.split(' ').map(x=>`<button class="tile" data-say="${x}">${x}</button>`).join('')}</div><p class="small" style="margin:0">${h}</p></div>`).join('')}</div>`).join('')}
   <div class="next" style="justify-content:flex-start">${tab==='abc'?'<a class="btn main" href="#/sounds/vowel">接著學母音</a>':tab==='vowel'?'<a class="btn main" href="#/sounds/cons">接著學子音與字尾</a>':''}<button class="btn ${tab==='cons'?'main':''}" id="pr">練習分辨發音</button><a class="btn" href="#/stress">練習單字重音</a><a class="btn" href="#/listen/link">連音與弱讀</a><a class="btn" href="#/vocab/1">開始學第一批單字</a></div>`,'字母與發音');bindTabs();$('#pr').onclick=startPairs},

vocab(a,b){
  if(a&&b!==undefined){const l=+a,u=+b,U=UNITS[l]?.[u];if(!U)return go('#/vocab');const left=U.ids.filter(i=>!boxOf(i)).length;
    view(`${back('#/vocab/'+l,LEVELS[l].n)}<h1>${U.name}</h1><p class="lead">共 ${U.ids.length} 字，已學 ${U.ids.length-left} 字。</p><div class="row"><button class="btn main" data-m="learn">${left?`學新字（${Math.min(left,S.set.daily)} 個）`:'整個單元再練一次'}</button><button class="btn" data-m="zh">看英文選中文</button><button class="btn" data-m="en">看中文選英文</button><button class="btn" data-m="ear">聽音選義</button><button class="btn" data-m="spell">拼字</button><a class="btn" href="#/play/${l}/${u}">${I.play}連續聽單字</a></div>
     <h2>單字表</h2><table class="words"><tbody>${U.ids.map(i=>{const w=DB.W[i],x=DB.X[w[5]],b=boxOf(i);return `<tr><td style="width:52px">${sayBtn(w[0])}</td><td><span class="wd">${esc(w[0])}</span><span class="ph">${esc(w[1])}</span></td><td>${esc(w[2])}${x?`<div class="small muted hide"><span class="en">${en(x[0])}</span> ${esc(x[1])}</div>`:''}</td><td class="stat"><i class="dot ${b>=4?'b2':b?'b1':''}"></i> <span>${b>=4?'熟練':b?'學習中':'未學'}</span></td></tr>`}).join('')}</tbody></table>`,U.name);
    on('[data-m]',e=>e.dataset.m==='learn'?startLearn(l,u):startDrill(l,u,e.dataset.m));return}
  if(a){const l=+a;if(!UNITS[l])return go('#/vocab');const ids=stageIds(l),n=learned(ids),nx=nextUnit(l);
    view(`${back('#/vocab','單字')}<h1>${LEVELS[l].n}</h1><p class="lead">${LEVELS[l].d}。已學 ${n} / ${ids.length} 字。</p><div class="row"><button class="btn main" id="ct">繼續：${UNITS[l][nx].name}</button>${l!==level()?'<button class="btn" id="mk">設為我的程度</button>':''}</div><h2>選擇單元</h2><div class="units ${l===1?'named':''}">${UNITS[l].map((u,k)=>{const p=learned(u.ids)/u.ids.length;return `<a href="#/vocab/${l}/${k}" class="${k===nx?'cur':''}" aria-label="${u.name}，已學 ${Math.round(p*100)}%">${l===1?u.name:k+1}<i style="width:${p*100}%"></i></a>`}).join('')}</div>`,LEVELS[l].n);
    $('#ct').onclick=()=>startLearn(l,nx);if($('#mk'))$('#mk').onclick=()=>{S.set.level=l;lvSel=null;save();toast('程度已改為'+LEVELS[l].n);route()};return}
  const d=due().length+mineDue().length;view(`<h1>單字</h1><p class="lead">依程度一步一步往上，也可以直接跳到想練的字庫。學過的字會自動排進複習。</p><div class="row"><button class="btn main" id="rv" ${d?'':'disabled'}>${d?`複習 ${d} 個到期單字`:'目前沒有到期的複習'}</button>${weak().length?`<button class="btn" id="wk">練習 ${Math.min(20,weak().length)} 個常錯單字</button>`:''}<a class="btn" href="#/my">我的單字本</a></div><h2>字庫</h2>${shelf('vocab')}<h2>單字加強</h2>${extraList()}<h2><label for="sr">查單字</label></h2><input type="search" id="sr" placeholder="輸入英文或中文" autocomplete="off"><div id="hits"></div>`,'單字');
  $('#rv').onclick=startReview;if($('#wk'))$('#wk').onclick=startWeak;$('#sr').oninput=e=>{const q=e.target.value.trim().toLowerCase();if(!q){$('#hits').innerHTML='';return}let h;if(/^[a-z]/.test(q)){const ex=find(q);h=[...new Set([...(ex!==undefined?[ex]:[]),...DB.W.flatMap((w,i)=>w[0].toLowerCase().startsWith(q)?[i]:[])])]}else h=DB.W.flatMap((w,i)=>w[2].includes(q)?[i]:[]);
    $('#hits').innerHTML=h.length?`<table class="words"><tbody>${h.slice(0,30).map(i=>`<tr><td style="width:52px">${sayBtn(DB.W[i][0])}</td><td><span class="wd">${esc(DB.W[i][0])}</span><span class="ph">${esc(DB.W[i][1])}</span></td><td>${esc(DB.W[i][2])}</td><td><button class="btn quiet" data-add="${i}" ${boxOf(i)?'disabled':''}>${boxOf(i)?'已在複習':'加入複習'}</button></td></tr>`).join('')}</tbody></table>`:`<p class="muted" style="margin-top:12px">字庫裡沒有這個字，換個寫法試試。</p>${MWORD.test(q)?`<a class="btn" href="#/my/${encodeURIComponent(q)}">加到我的單字本</a>`:''}`}},

grammar(a){
  if(a===undefined){view(`<h1>文法</h1><p class="lead">每一課有重點、例句和練習題，題目附解說。</p>${levelBar()}<div class="row" style="margin-bottom:20px"><button class="btn main" id="mix">綜合練習（隨機 10 題）</button></div><ul class="list">${GRAMMAR.map((g,i)=>g.l===curLv()?`<li><a class="item" href="#/grammar/${i}"><span>${esc(g.t)}</span>${doneTag('g'+i)}</a></li>`:'').join('')}</ul>`,'文法');$('#mix').onclick=()=>startMix(curLv());return bindLv()}
  const g=GRAMMAR[+a];if(!g)return go('#/grammar');const ni=nextOf(GRAMMAR,a),nx=GRAMMAR[ni];
  view(`${back('#/grammar','文法')}<h1>${esc(g.t)}</h1><p class="muted">${LEVELS[g.l].n}</p><div class="lesson"><h2>重點</h2><ul>${g.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><h2>例句</h2>${g.x.map(([e,z])=>`<div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1">${en(e)}</p>${sayBtn(e)}</div><p class="muted">${esc(z)}</p></div>`).join('')}<h2>練習</h2><div id="qs"></div></div>`,g.t);
  qform($('#qs'),g.q,{kind:'grammar',onDone:(p,r,n)=>{markDone('g'+a,p,'grammar');finishBlock(p,r,n,nx&&['#/grammar/'+ni,'下一課：'+nx.t])}})},

listen(tab='dialog',a){const TB=LTAB;if(tab==='link')return setPage('link',a);if(tab==='fill')return fillPage(tabs('#/listen',tab,TB),a);if(tab==='lecture')return lecPage(tabs('#/listen',tab,TB),a);
  if(tab==='accent')return accentPage(tabs('#/listen',tab,TB));if(tab==='graph')return graphPage(tabs('#/listen',tab,TB),a);
  if(tab==='dialog'&&a!==undefined){const d=DIALOGS[+a];if(!d)return go('#/listen');const lines=d.d.map(x=>[x[0],x[1]]);
    view(`${back('#/listen','聽力')}<h1>${esc(d.t)}</h1><p class="lead">先聽一到兩次再作答，聽不懂才打開文字稿。</p><div class="row"><button class="btn main" id="pa">${I.play}播放</button><button class="btn" id="ps">慢速播放</button><button class="btn quiet" id="st">停止</button><button class="btn quiet" id="tr" aria-expanded="false">顯示文字稿</button></div><div id="sc" class="block" hidden>${d.d.map((x,k)=>`<div class="line"><span class="who">${d.d.length>1?'AB'[x[0]]:''}</span><div><p class="en" style="margin:0;font-size:calc(19px*var(--z))">${en(x[1])} ${d.d.length>1?sayBtn(x[1]):''}</p><p class="muted small" style="margin:0">${esc(x[2])}</p></div></div>`).join('')}</div><h2>回答問題</h2><div id="qs"></div>`,d.t);
    $('#pa').onclick=()=>say(lines);$('#ps').onclick=()=>say(lines,.72);$('#st').onclick=stopSay;const tr=()=>{const s=$('#sc');s.hidden=!s.hidden;$('#tr').textContent=s.hidden?'顯示文字稿':'隱藏文字稿';$('#tr').setAttribute('aria-expanded',!s.hidden)};$('#tr').onclick=tr;
    qform($('#qs'),d.q,{kind:'listen',onDone:(p,r,n)=>{markDone('l'+a,p,'listen');if($('#sc').hidden)tr();const ni=nextOf(DIALOGS,a),nx=DIALOGS[ni];finishBlock(p,r,n,nx&&['#/listen/dialog/'+ni,'下一段：'+nx.t])}});return}
  const head=`<h1>聽力</h1><p class="lead">${{dialog:'聽一段對話、廣播或講解，再回答問題。',reply:'聽一個問句，選出最合適的回答，和多益聽力第二部分的形式相同。',dict:'聽一句、寫一句，是進步最快的聽力練習。',pairs:'每一題有兩個很像的字，選出你聽到的那一個。'}[tab]}</p>${tabs('#/listen',tab,TB)}`;
  if(tab==='dialog')view(`${head}${levelBar()}<ul class="list">${DIALOGS.map((d,i)=>d.l===curLv()?`<li><a class="item" href="#/listen/dialog/${i}"><span>${esc(d.t)}</span>${doneTag('l'+i)}</a></li>`:'').join('')}</ul>`,'聽力');
  else view(`${head}${tab==='dict'?levelBar():''}<button class="btn main" id="go">開始練習（${{reply:8,dict:8,pairs:12}[tab]} 題）</button>`,'聽力');
  bindTabs();bindLv();if($('#go'))$('#go').onclick={reply:startReply,dict:()=>startSent('dict',curLv()),pairs:startPairs}[tab]},

speak(tab='shadow',a){const TB=STAB;if(tab==='rescue')return setPage('rescue',a);if(tab==='ai')return aiPage(tabs('#/speak',tab,TB));
  if(tab==='talk'&&a!==undefined)return talk(+a);if(tab==='follow'&&a!==undefined)return follow(+a);if(tab==='choose'&&a!==undefined)return choosePage(a);
  const head=`<h1>口說</h1><p class="lead">${{quick:'和母語者聊天，最難的是馬上接話。聽完問題 5 秒內開口，說滿 30 秒，練反應速度。',shadow:'聽一句、跟一句，系統會標出沒有唸清楚的字。',follow:'整篇文章一句一句播放，正在唸的句子會標出來，每句後面留時間讓你跟著唸。',choose:'對方說一句，你從三個回答裡選一個。選擇不同，對話的發展和結局也不同。',phrase:'電話、會議、簡報、談判等場合的常用句，聽熟並唸順。',role:'系統扮演對方，你看中文提示說出英文。',talk:'看題目準備後計時發表，形式接近多益口說和托福口說。'}[tab]}</p>${tabs('#/speak',tab,TB)}`;
  const priv='<p class="small muted" style="margin-top:22px">語音辨識使用瀏覽器內建功能，Chrome 會把聲音傳到 Google 處理，需要網路。不想傳送的話，可以改用「錄音自己聽」，錄音只留在這個畫面。</p>';
  if(tab==='shadow')view(`${head}${levelBar()}<button class="btn main" id="go">開始跟讀（8 句）</button>${priv}`,'口說');
  if(tab==='quick')view(`${head}${levelBar()}<button class="btn main" id="qg">開始（5 題）</button>${quickTable()}${priv}`,'限時開口'),$('#qg').onclick=()=>startQuick(curLv());
  if(tab==='follow')view(`${head}${levelBar()}<ul class="list">${READINGS.map((r,i)=>r.l===curLv()?`<li><a class="item" href="#/speak/follow/${i}"><span><span class="en">${esc(r.t)}</span><small>${esc(r.k)}，${r.b.flatMap(sentences).length} 句</small></span>${S.done['y'+i]?'<span class="tag ok">練過</span>':'<span class="tag">未練習</span>'}</a></li>`:'').join('')}</ul>${priv}`,'口說');
  if(tab==='phrase')view(`${head}<ul class="list">${PHRASES.map(([n,l],i)=>`<li><button class="item" data-p="${i}"><span>${n}<small>${l.length} 句，例如 <span class="en">${esc(l[0][0])}</span></small></span>${doneTag('p'+i)}</button></li>`).join('')}</ul>${priv}`,'口說');
  if(tab==='choose')view(head+byLevel(CHOICE,c=>c.l,(c,i,own)=>`<li><a class="item" href="#/speak/choose/${i}"><span>${esc(c.t)}<small>${own?'':LEVELS[c.l].n+'：'}${esc(c.s)}</small></span>${doneTag('b'+i)}</a></li>`),'口說');
  if(tab==='role')view(head+byLevel(ROLEPLAYS,r=>r.l,(r,i,own)=>`<li><button class="item" data-r="${i}"><span>${esc(r.t)}${own?'':`<small>${LEVELS[r.l].n}</small>`}</span>${doneTag('o'+i)}</button></li>`)+priv,'口說');
  if(tab==='talk')view(head+byLevel(TALKS,t=>t[0],(t,i,own)=>`<li><a class="item" href="#/speak/talk/${i}"><span><span class="en">${esc(t[1])}</span><small>${own?'':LEVELS[t[0]].n+'：'}${esc(t[2])}</small></span>${S.done['t'+i]?'<span class="tag ok">練過</span>':'<span class="tag">未練習</span>'}</a></li>`),'口說');
  bindTabs();bindLv();if($('#go'))$('#go').onclick=()=>startSent('speak',curLv());
  on('[data-p]',e=>{const i=+e.dataset.p,[n,l]=PHRASES[i];session({title:n+'句型',home:'#/speak/phrase',kind:'speak',key:'p'+i,items:l.map((x,j)=>phraseItem(i,j))})});
  on('[data-r]',e=>{const i=+e.dataset.r,r=ROLEPLAYS[i];session({title:r.t,home:'#/speak/role',kind:'speak',key:'o'+i,items:r.r.map((_,j)=>roleItem(i,j))});})},

read(a){
  if(a===undefined){view(`<h1>閱讀</h1><p class="lead">點文章裡的任何一個字就能查意思，並加入複習。</p><div class="row" style="margin-bottom:16px"><a class="btn" href="#/doc">貼上自己的文章</a></div>${levelBar()}<ul class="list">${READINGS.map((r,i)=>r.l===curLv()?`<li><a class="item" href="#/read/${i}"><span class="en">${esc(r.t)}</span><span class="row" style="gap:18px"><span class="tag">${r.k}</span>${doneTag('r'+i)}</span></a></li>`:'').join('')}</ul>`,'閱讀');return bindLv()}
  const r=READINGS[+a];if(!r)return go('#/read');const n=r.b.join(' ').split(/\s+/).length;
  view(`${back('#/read','閱讀')}<h1 class="en">${esc(r.t)}</h1><p class="muted">${r.k}，${n} 字，${LEVELS[r.l].n}</p><div class="row" style="margin-bottom:16px"><button class="btn" id="pa">${I.play}朗讀全文</button><button class="btn quiet" id="st">停止</button></div><div class="prose en" lang="en">${r.b.map(p=>`<p>${en(p)}</p>`).join('')}</div><h2>回答問題</h2><div id="qs"></div>`,r.t);
  $('#pa').onclick=()=>say(r.b.join(' '));$('#st').onclick=stopSay;
  qform($('#qs'),r.q,{kind:'read',onDone:(p,c,n)=>{markDone('r'+a,p,'read');const ni=nextOf(READINGS,a),nx=READINGS[ni];finishBlock(p,c,n,nx&&['#/read/'+ni,'下一篇：'+nx.t])}})},

write(tab='order',a){const TB=WTAB;if(tab==='change')return setPage('rewrite',a);
  if(tab==='task'&&a!==undefined)return task(+a);
  view(`<h1>寫作</h1><p class="lead">${{order:'把打散的字排成正確的句子，熟悉英文語序。',trans:'看中文寫英文，再和參考答案比對。',task:'從自我介紹、商務書信到議論文，附句型提示、自動檢查和範文。'}[tab]}</p>${tabs('#/write',tab,TB)}${levelBar()}${tab==='task'?`<ul class="list">${WRITINGS.map((w,i)=>w.l===curLv()?`<li><a class="item" href="#/write/task/${i}"><span>${w.t}<small>${w.i}</small></span>${S.done['w'+i]?'<span class="tag ok">完成</span>':S.draft['w'+i]?'<span class="tag">有草稿</span>':'<span class="tag">未練習</span>'}</a></li>`:'').join('')}</ul>`:'<button class="btn main" id="go">開始練習（8 題）</button>'}`,'寫作');
  bindTabs();bindLv();if($('#go'))$('#go').onclick=()=>startSent(tab,curLv())},
roots(a){
  const ids=r=>r.w.map(([w])=>IDX.get(w)).filter(i=>i!==undefined);
  if(a==='pre'||a==='suf'){const m=new Map();for(const [w,p] of PARTS)for(const [t,v,r] of p)if(!r&&t.endsWith('-')===(a==='pre')){const k=t+'|'+v;(m.get(k)||m.set(k,[]).get(k)).push(w)}
    const rows=[...m].filter(([,w])=>w.length>1).sort((x,y)=>y[1].length-x[1].length);
    return view(`${back('#/vocab','單字')}<h1>字首字根與心智圖</h1>${tabs('#/roots',a,RT)}<p class="lead">${a==='pre'?'字首放在前面，改變字的方向或意思。有些字首會隨後面的字母變形，例如 con- 會變成 com-、col-、cor-。':'字尾放在後面，通常決定詞性。認得字尾，就算不知道意思，也能判斷句子裡該放哪一個字，多益很常考。'}</p><table class="words afx"><tbody>${rows.map(([k,w])=>{const [t,v]=k.split('|');return `<tr><td><b class="en" lang="en">${esc(t)}</b></td><td>${esc(v)}</td><td class="en" lang="en">${w.sort((x,y)=>x.length-y.length).slice(0,4).map(x=>`<span class="w">${esc(x)}</span>`).join('　')}</td></tr>`}).join('')}</tbody></table>`,a==='pre'?'字首':'字尾')}
  const R=ROOTS[a];
  if(!R||!/^\d+$/.test(a)){view(`${back('#/vocab','單字')}<h1>字首字根與心智圖</h1>${tabs('#/roots','',RT)}<p class="lead">認識一個字根，就能一次記住整個家族的單字。共 ${ROOTS.length} 個字根。</p><input type="search" id="rq" placeholder="輸入單字、字根或中文意思" aria-label="搜尋字根" autocomplete="off" autocapitalize="off" style="width:100%"><ul class="list roots" id="rl"></ul>`,'字首字根與心智圖');
    const draw=()=>{const q=$('#rq').value.trim().toLowerCase();const L=ROOTS.map((r,k)=>[r,k]).filter(([r])=>!q||r.r.includes(q)||r.v.includes(q)||r.w.some(([w])=>w===q||(q.length>2&&w.startsWith(q))));$('#rl').innerHTML=L.map(([r,k])=>{const n=ids(r);return `<li><a class="item" href="#/roots/${k}"><span><span class="en" lang="en">${esc(r.r)}</span>　${esc(r.v)}<small class="en" lang="en">${esc(r.w.slice(0,4).map(x=>x[0]).join(', '))}</small></span><span class="tag ${learned(n)===n.length?'ok':''}">${learned(n)} / ${n.length}</span></a></li>`}).join('')||'<li class="muted" style="padding:14px 0">找不到。只收錄拆解有把握的單字。</li>'};draw();$('#rq').oninput=draw;return}
  let all=false;const lv=level(),easy=R.w.filter(([w])=>{const i=IDX.get(w);return DB.W[i][6]<=lv||boxOf(i)}),few=easy.length<4;
  const draw=()=>{const L=all||few?R.w:easy,g=new Map();
    for(const [w,p,b] of L){const at=p&&!b?p.findIndex(x=>x[2]):-1,x=at>0?p[at-1]:null,k=x?x.join('|'):at===0?'|字根開頭':'|同家族';(g.get(k)||g.set(k,[]).get(k)).push(w)}
    const B=[...g].sort((x,y)=>(x[0][0]==='|')-(y[0][0]==='|')||y[1].length-x[1].length).map(([k,ws])=>{const [t,m]=k.split('|');return `<li class="br"><div class="pre">${t?`<b lang="en">${esc(t)}</b>`:''}<small>${esc(m)}</small></div><ul>${ws.map(w=>{const i=IDX.get(w);return `<li><button class="leaf w ${boxOf(i)>=4?'b2':boxOf(i)?'b1':''}" lang="en">${esc(w)}</button><small>${esc(g1(i))}</small></li>`}).join('')}</ul></li>`});
    const h=Math.ceil(B.length/2);
    $('#mm').innerHTML=`<ul class="side l">${B.slice(h).join('')}</ul><div class="core"><b lang="en">${esc(R.r)}</b><small>${esc(R.v)}</small></div><ul class="side">${B.slice(0,h).join('')}</ul>`;$('#mm').classList.toggle('one',B.length<2);
    $('#ma').hidden=few||easy.length===R.w.length;$('#ma').textContent=all?`只看我的程度（${easy.length} 字）`:`顯示全部 ${R.w.length} 字`;return L};
  view(`${back('#/roots','所有字根')}<h1><span class="en" lang="en">${esc(R.r)}</span>　${esc(R.v)}</h1><p class="lead">點單字可以看解釋、拆解和聽發音。綠色是熟練的字，黃色是學習中。</p><div class="row"><button class="btn main" id="mp">練習這個家族</button><button class="btn" id="ma"></button></div><div class="mm" id="mm"></div><div class="next" style="justify-content:space-between">${+a?`<a class="btn" href="#/roots/${+a-1}">上一個字根</a>`:'<span></span>'}${ROOTS[+a+1]?`<a class="btn" href="#/roots/${+a+1}">下一個字根</a>`:''}</div>`,R.r+' 字根');
  draw();$('#ma').onclick=()=>{all=!all;draw()};
  $('#mp').onclick=()=>{const L=(all||few?R.w:easy).map(([w])=>IDX.get(w));session({title:R.r+' 字根練習',home:'#/roots/'+a,items:sample(L,12).map((i,k)=>W(['zh','en','spell'][k%3],i,DB.W[i][6])),kind:'vocab'})}},
play(a,b){const l=+a,u=+b,U=UNITS[l]?.[u];if(!U)return go('#/vocab');let k=0,run=false,ex=true,lock=null,gen=0;
  view(`${back(`#/vocab/${l}/${u}`,U.name)}<h1>連續聽單字</h1><p class="lead">自動播放英文、中文和例句，適合通勤時聽。播放時請保持螢幕開啟，鎖定螢幕會停止。</p><div id="pw"></div><div class="row" style="justify-content:center;margin-top:20px"><button class="btn" id="pv">上一個</button><button class="btn main" id="pp" style="min-width:7em">開始播放</button><button class="btn" id="nx">下一個</button></div><p style="text-align:center;margin-top:18px"><label><input type="checkbox" id="xe" checked> 播放例句</label></p>`,'連續聽單字');
  const draw=()=>{const w=DB.W[U.ids[k]],x=DB.X[w[5]];$('#pw').innerHTML=`<p class="muted" style="text-align:center">${k+1} / ${U.ids.length}</p><div class="ruled ${w[0].length>11?'long':''}" lang="en">${esc(w[0])}</div><div class="card-info">${w[1]?`<span class="muted">/${esc(w[1])}/</span>`:''}<p class="g">${esc(w[2])}</p></div>${x?`<div class="ex"><p class="en" lang="en">${en(x[0])}</p><p class="muted">${esc(x[1])}</p></div>`:''}`};
  const nap=ms=>new Promise(r=>setTimeout(r,ms));
  const loop=async()=>{const g=++gen,live=()=>run&&g===gen;while(live()){draw();const w=DB.W[U.ids[k]],x=DB.X[w[5]];const zh=g1(U.ids[k]).replace(/^[a-z]+\. /,'').replace(/（.*?）|\(.*?\)/g,'').split('；').slice(0,2).join('，');
    for(const [t,z] of [[w[0],0],[zh,1],[w[0],0],...(ex&&x?[[x[0],0]]:[])]){if(!live())return;await sayOne(t,z);if(!live())return;await nap(350)}
    await nap(500);if(!live())return;if(k===U.ids.length-1){stop();k=0;draw();toast('這個單元播完了');return}k++}};
  const start=async()=>{run=true;$('#pp').textContent='暫停';try{lock=await navigator.wakeLock?.request('screen')}catch(e){}if(run)loop();else lock?.release()};
  const stop=()=>{run=false;gen++;stopSay();lock?.release?.();lock=null;if($('#pp'))$('#pp').textContent='繼續播放'};
  const jump=d=>{k=(k+d+U.ids.length)%U.ids.length;gen++;stopSay();draw();if(run)loop()};
  draw();$('#pp').onclick=()=>run?stop():start();$('#pv').onclick=()=>jump(-1);$('#nx').onclick=()=>jump(1);$('#xe').onchange=e=>ex=e.target.checked;onLeave(()=>{run=false;gen++;lock?.release?.()})},
wrong(f){const open=wrongOpen(),due=wrongDue(),won=wrongs(r=>r[0]>=3),t=today(),F=Object.hasOwn(TYPES,f)?f:'';
  const has=Object.keys(TYPES).filter(k=>open.some(x=>QOF.get(x).t===k)),L=open.filter(k=>!F||QOF.get(k).t===F);
  const when=d=>d<=t?'今天':d===t+1?'明天':`${d-t} 天後`;
  const by=new Map();open.forEach(k=>{const o=QOF.get(k);if(o.t==='g')by.set(o.i,(by.get(o.i)||0)+S.wrong[k][2])});const top=[...by].sort((a,b)=>b[1]-a[1]).slice(0,3);
  view(`<h1>錯題本</h1><p class="lead">文法、聽力、閱讀和多益答錯的題目會自動收進來，隔 1、3、7 天各考一次，三次都答對就算克服。單字有自己的複習，不在這裡。</p>
   <dl class="facts"><div><dt>今天要複習</dt><dd>${due.length}</dd></div><div><dt>還沒克服</dt><dd>${open.length}</dd></div><div><dt>已克服</dt><dd>${won.length}</dd></div></dl>
   ${open.length?`<div class="row"><button class="btn main" id="wg" ${due.length?'':'disabled'}>${due.length?`複習 ${Math.min(15,due.length)} 題`:'今天沒有要複習的'}</button>${L.length>0&&due.length<open.length?`<button class="btn" id="wa">先練${F?TYPES[F]:''}錯題</button>`:''}</div>${due.length<open.length?'<p class="small muted" style="margin-top:12px">還沒到日期就先練，答對不會提早過關，答錯會重新開始計算。</p>':''}
   ${top.length?`<h2>最常錯的文法</h2><ul class="list">${top.map(([i,n])=>`<li><a class="item" href="#/grammar/${i}"><span>${esc(GRAMMAR[i].t)}</span><span class="tag">錯 ${n} 次，重看這一課</span></a></li>`).join('')}</ul>`:''}
   <h2>題目</h2>${has.length>1?tabs('#/wrong',F,[['','全部'],...has.map(k=>[k,TYPES[k]])]):''}
   <div class="wl">${L.map(k=>{const o=QOF.get(k),r=S.wrong[k],q=o.q,ans=o.t==='a'?q[1]:q[1][0],note=o.t==='a'?q[4]:q[2];return `<details data-w="${k}"><summary><span class="en" lang="en">${esc(q[0])}</span><small>${esc(TYPES[o.t])}${'glrc'.includes(o.t)?'，<span lang="en">'+esc(o.n)+'</span>':'khsixjnquLR'.includes(o.t)?'，'+esc(o.n):''}。錯 ${r[2]} 次，答對 ${r[0]} / 3，${when(r[1])}複習</small></summary><p>正解：<b class="en" lang="en">${esc(ans)}</b></p>${note?`<p>${esc(note)}</p>`:''}<div class="row"><a class="btn quiet" href="${o.h}">看原本的內容</a><button class="btn quiet" data-rm="${k}">我會了，移除</button></div></details>`}).join('')}</div>`
   :`<div class="fb"><p><b>${won.length?'錯題都克服了':'目前沒有錯題'}</b></p><p>${won.length?'之後再答錯的題目，會自動出現在這裡。':'從現在開始，練習時答錯的題目會自動收進來。'}</p></div><div class="row" style="margin-top:16px"><a class="btn main" href="#/grammar">練文法</a><a class="btn" href="#/mock">多益練習</a></div>`}`,'錯題本');
  bindTabs();if($('#wg'))$('#wg').onclick=()=>startWrong();if($('#wa'))$('#wa').onclick=()=>startWrong(shuffle(L));
  on('[data-rm]',e=>{delete S.wrong[e.dataset.rm];save();toast('已從錯題本移除');route()})},
more(){view(`<h1>練習</h1><p class="lead">程度：${LEVELS[level()].n}。每一項都可以在裡面更換程度。</p><form id="hf" class="hf" role="search"><input type="search" aria-label="搜尋英文或中文" placeholder="輸入英文或中文" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">搜尋</button></form>${HUB.map(([t,l])=>`<h2>${t}</h2><ul class="list">${l.map(([k,n,d])=>`<li><a class="item" href="#/${k}"><span>${n}<small>${d}</small></span><span class="go" aria-hidden="true">›</span></a></li>`).join('')}</ul>`).join('')}`,'練習');
  $('#hf').onsubmit=e=>{e.preventDefault();const q=$('#hf input').value.trim();go('#/find'+(q?'/'+encodeURIComponent(q):''))}},
weak:weakPage,ask:askPage,set:settings,sent:sentPage,grow:growPage,can:canPage,story:storyPage,week:weekPage,mock,place,me,find:findPage,doc:docPage,my:myPage,sprint,match,
extra(){view(`<h1>單字加強</h1><p class="lead">字庫以外的單字練習，可以照需要挑著做。</p>${extraList()}`,'單字加強')},
...Object.fromEntries(['collo','phrasal','syn','irreg','conf','err','family','stress'].map(k=>[k,a=>setPage(k,a)])),
cloze(a){const p=/^\d+$/.test(a??'')&&PART6[a];if(!p)return view(`${back('#/mock','多益模擬')}<h1>段落填空</h1><p class="lead">多益 Part 6 的題型：每篇四格，三格選單字或文法，一格選整句。要看前後文才能作答，不計時，選完立刻看解說。</p><ul class="list">${PART6.map((x,i)=>`<li><a class="item" href="#/cloze/${i}"><span><span class="en" lang="en">${esc(x.t)}</span><small>${esc(x.k)}，${esc(x.z)}</small></span>${doneTag('c'+i)}</a></li>`).join('')}</ul>`,'段落填空');
  view(`${back('#/cloze','所有段落填空')}<h1 class="en" lang="en">${esc(p.t)}</h1><p class="lead">${esc(p.k)}，${esc(p.z)}。先看完整篇，再回答四格。點單字可以查意思。</p><div class="prose en" id="cz" lang="en">${clozeHtml(p)}</div><h2>選出答案</h2><div id="qs"></div>`,p.t);const nx=PART6[+a+1];
  qform($('#qs'),p.q,{kind:'cloze',onShow:fillGap($('#cz'),p),onDone:(s,r,n)=>{markDone('c'+a,s,'cloze');finishBlock(s,r,n,nx&&['#/cloze/'+(+a+1),'下一篇：'+nx.t])}})}};

const nextOf=(arr,i)=>{const o=arr.map((x,k)=>k).sort((a,b)=>arr[a].l-arr[b].l||a-b);return o[o.indexOf(+i)+1]};
/* 沒有分程度的主題：先挑還沒做過的，都做過就挑最久沒做的 */
const pickTopic=(arr,k)=>{const ids=arr.map((_,i)=>i);return ids.find(i=>!S.done[k+i])??ids.sort((a,b)=>S.done[k+a].t-S.done[k+b].t)[0]};
/* 首頁每日練習二十四天一輪。use 每三天一次單字加強（易混淆字、改錯、重音、詞性變化、救場句輪流），其他日子是文法；
   ear 是單數天的聽力，雙數天是閱讀；out 是寫作和口說，六種輪流。太難的項目在低程度換成基本練習 */
const dayPlan=(d,l)=>{const c=d%24,use=c%3===2?['conf','err','stress','family','rescue','conf','err','rescue'][(c-2)/3]:'grammar',ear=c%2?['dialog','fill','dialog','link','dialog','fill','lecture','link','dialog','fill','dialog','lecture'][(c-1)/2]:'';
  return {use:l<2&&use==='conf'?'stress':l<2&&use==='family'?'grammar':use,ear:(ear==='link'&&l<2)||(ear==='lecture'&&l<3)?'dialog':ear,out:['write','choose','rewrite','quick','ask','speak'][c%6]}};
const pickNext=(arr,k,l)=>{const ids=arr.map((x,i)=>i).filter(i=>arr[i].l===l);return ids.find(i=>!S.done[k+i])??ids.sort((a,b)=>S.done[k+a].t-S.done[k+b].t)[0]};
function shelf(to){return `<div class="shelf">${[1,2,3,4,5].map(l=>{const ids=stageIds(l),n=learned(ids),p=100*n/ids.length;return `<a class="book ${S.set.level===l?'now':''}" style="--c:${LEVELS[l].c}" href="#/vocab/${l}" data-b="${l}"><div class="lab"><b>${LEVELS[l].n}</b><span>${LEVELS[l].d}</span><span>${LEVELS[l].cefr}</span></div><div class="pct">已學 <span>${n} / ${ids.length}</span><div class="bar"><i style="width:${p}%"></i></div></div></a>`}).join('')}</div>`}
function bindShelf(){on('[data-b]',e=>{if(!S.set.level){S.set.level=+e.dataset.b;save()}})}
const spk=x=>({t:'speak',x,sum:`<span class="en">${esc(x[0])}</span><br><span class="muted small">${esc(x[1])}</span>`,snd:x[0]});
const SKEY={dict:'td',order:'to',trans:'tz'};
const phraseItem=(i,j)=>({...spk(PHRASES[i][1][j]),ref:['p',i,j]});
const roleItem=(i,j)=>{const [a,z,zh,ans]=ROLEPLAYS[i].r[j];return {...spk([ans,zh]),ref:['o',i,j],hide:1,ctx:`<div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1">${en(a)}</p>${sayBtn(a)}</div><p class="muted">${esc(z)}</p></div><p class="muted">輪到你說：</p>`,pre:a}};
const sentItem=(t,x)=>({...spk(x),t,ref:['s',t,x[0]],...(SKEY[t]?{on:ok=>{rec(SKEY[t],ok);save()}}:{})});
function startSent(t,l){const lim={order:[4,11],trans:[3,12],dict:[3,11],speak:[3,13]}[t];const c=pool(l).filter(x=>{const n=x[0].split(' ').length;return n>=lim[0]&&n<=lim[1]&&(t!=='order'||!/[.!?].+[.!?]/.test(x[0]))});
  const kind={order:'write',trans:'write',dict:'listen',speak:'speak'}[t];const home={order:'#/write/order',trans:'#/write/trans',dict:'#/listen/dict',speak:'#/speak/shadow'}[t];
  session({title:{order:'句子重組',trans:'中翻英',dict:'句子聽寫',speak:'跟讀'}[t],home,kind,items:sample(c,8).map(x=>sentItem(t,x)),onEnd:{n:'再練一組',f:()=>startSent(t,l)}})}
const replyItem=Q=>{const [q,a,b,c,h]=Q;return {t:'choice',qk:1,ref:['q',QKEY.get(Q)],on:ok=>markQ(Q,ok),keep:false,oen:1,head:`<p class="ask">聽問題，選出最合適的回答。</p><div class="row"><button class="btn" data-say="${esc(q)}">${I.play}再聽一次</button></div>`,say:q,opts:[a,b,c],why:`<p class="en">${en(q)}</p><p class="small">${h}</p>`,sum:`<span class="en">${esc(q)}</span>`,snd:q}};
/* 段落填空的短文：only 是要考的那一格，其他格直接填好；plain 時單字不能點（模擬考） */
const clozeHtml=(p,only=-1,plain)=>p.b.map(x=>`<p>${x.split(/\[(\d)\]/).map((t,k)=>k%2?only>=0&&t-1!==only?`<span class="gap in">${en(p.q[t-1][1][0])}</span>`:`<span class="gap" data-gap="${t-1}">(${t})</span>`:plain?esc(t):en(t)).join('')}</p>`).join('');
const fillGap=(el,p)=>j=>{const g=$(`[data-gap="${j}"]`,el);g.className='gap in';g.innerHTML=en(p.q[j][1][0])};
/* 對話與閱讀的錯題：連同原本的錄音或文章一起出題，文字稿作答後才顯示 */
const TYPES={g:'文法',l:'聽力對話',a:'應答問題',r:'閱讀',p:'句子填空',c:'段落填空',k:'搭配詞',h:'片語動詞',s:'同義字',i:'不規則動詞',x:'圖表聽力',f:'易混淆字',e:'中式英文改錯',b:'選擇對話',j:'連音弱讀',n:'單字重音',q:'詞性變化',u:'句子改寫',L:'學術講座',R:'救場句',S:'連載故事'};
const srcItem=o=>{const [q,opts]=o.q,base={t:'choice',qk:1,ref:['q',QKEY.get(o.q)],oen:1,opts,on:ok=>markQ(o.q,ok),sum:`<span class="en">${esc(q)}</span>　${esc(opts[0])}`};
  if(o.t==='l'){const d=DIALOGS[o.i];return {...base,head:`<p class="muted">聽力：${esc(d.t)}</p><div class="row" style="margin-bottom:14px"><button class="btn" data-dlg="${o.i}">${I.play}播放</button><button class="btn quiet" data-dlg="${o.i}" data-slow>慢速播放</button></div><p class="ask en" style="font-size:calc(20px*var(--z))">${en(q)}</p>`,why:d.d.map(x=>`<p><span class="en">${en(x[1])}</span><br><span class="small">${esc(x[2])}</span></p>`).join('')}}
  if(o.t==='x'){const d=CHARTS[o.i];return {...base,head:`<p class="muted">圖表聽力：${esc(d.t)}</p>${chartHtml(d)}<div class="row" style="margin:14px 0"><button class="btn" data-dlg="x${o.i}">${I.play}播放</button><button class="btn quiet" data-dlg="x${o.i}" data-slow>慢速播放</button></div><p class="ask en" style="font-size:calc(20px*var(--z))">${en(q)}</p>`,why:`<p>${esc(o.q[2])}</p>`+d.d.map(x=>`<p><span class="en">${en(x[1])}</span><br><span class="small">${esc(x[2])}</span></p>`).join('')}}
  if(o.t==='c'){const p=PART6[o.i];return {...base,head:`<div class="passage"><p class="muted small">${esc(p.k)}：<span class="en">${esc(p.t)}</span></p><div class="prose en" lang="en">${clozeHtml(p,o.j)}</div></div><p class="ask ${o.q[3]===null?'':'en'}" style="font-size:calc(20px*var(--z))">${en(q)}</p>`,why:`<p>${esc(o.q[2])}</p>`}}
  const r=READINGS[o.i];return {...base,head:`<details class="passage" open><summary>${esc(r.k)}：<span class="en">${esc(r.t)}</span></summary><div class="prose en" lang="en">${r.b.map(p=>`<p>${en(p)}</p>`).join('')}</div></details><p class="ask en" style="font-size:calc(20px*var(--z))">${en(q)}</p>`,why:`<p>正解：<span class="en">${esc(opts[0])}</span></p>`}};
/* 搭配詞題目：typed 是自己拼，否則四選一 */
const kItem=(Q,typed)=>{const [q,o,w,zh,p,z,also]=Q,full=q.replace('___',o[0]);return {...fillItem(Q),...(typed?{t:'type',q:Q,also,ref:['q',QKEY.get(Q),1]}:{head:`<p class="ask en" lang="en">${en(q)}</p><p class="muted">${esc(zh)}</p>`}),why:`<p><span class="en" lang="en">${en(full)}</span> ${sayBtn(full)}</p><p>${esc(w)}</p>`,sum:`<b class="en">${esc(p)}</b>　${esc(z)}`,snd:p}};
/* 同義字題目：例句裡標起來的字，選出意思最接近的 */
const synItem=Q=>{const [s,o,w,zh,p,z,[x,m,y]]=Q,alt=x+o[0]+y;return {...fillItem(Q),head:`<p class="ask">哪一個和標起來的字意思最接近？</p><p class="en" style="font-size:calc(21px*var(--z))" lang="en">${en(x)}<span class="gap in">${en(m)}</span>${en(y)}</p>`,why:`<p>${esc(w)}</p><p>${esc(zh)}</p><p><span class="en" lang="en">${en(alt)}</span> ${sayBtn(alt)}</p>`,sum:`<b class="en">${esc(p)} ＝ ${esc(o[0])}</b>　${esc(z)}`,snd:alt}};
/* 不規則動詞題目。read 的過去式拼法相同、唸法不同，朗讀時用 red 代替 */
const forms3=b=>{const v=IRREG.flatMap(g=>g.v).find(x=>x[0]===b);return b==='read'?'read, red, red':v.slice(0,3).join(', ').replace(/\//g,', ')};
const irItem=(Q,typed)=>{const [q,o,w,z,b,k,ok]=Q,r=forms3(b),ask=`${b}（${z}）的${k?'過去分詞':'過去式'}是哪一個？`;return {...fillItem(Q),...(typed?{t:'type',q:['___',o,w,ask.replace('是哪一個？','')],also:[...ok,ok.join('/')],read:r,ref:['q',QKEY.get(Q),1]}:{head:`<p class="ask">${en(ask)}</p>`}),why:`<p>${esc(w)} ${sayBtn(r)}</p>`,sum:`<b class="en">${esc(r==='read, red, red'?'read, read, read':r)}</b>　${esc(z)}`,snd:r}};
/* 四組單字加強教材共用同一套清單頁、主題頁和練習 */
/* 改錯題目：一般是把標起來的部分換成正確說法，find 是自己找出錯在哪裡 */
const eItem=(Q,find)=>{const [q,o,w,z,,,bad]=Q,[x,y]=q.split('___'),full=x+o[0]+y,why=`<p>${esc(z)}</p><p><span class="en" lang="en">${en(full)}</span> ${sayBtn(full)}</p><p>${esc(w)}</p>`;
  return {...fillItem(Q),...(find?{t:'spot',q:Q,ref:['q',QKEY.get(Q),1]}:{head:`<p class="ask">「${esc(z)}」標起來的部分要改成什麼？</p><p class="en" style="font-size:calc(21px*var(--z))" lang="en">${en(x)}<span class="gap err">${en(bad)}</span>${en(y)}</p>`}),why,sum:`<span class="en">${esc(full)}</span>`,snd:full}};
const SETS={
collo:{A:COLLO,k:'k',n:'商務搭配詞',d:'會議、訂單、Email 等 10 個主題，共 120 組',item:kItem,typed:1,lead:'英文有些字習慣放在一起用，例如趕上期限是 <span class="en">meet a deadline</span>，不是 <span class="en">catch</span>。整組記，寫 Email 和考多益都用得到。'},
phrasal:{A:PHRV,k:'h',n:'片語動詞',d:`put off、look into 等 ${PHRV.flatMap(g=>g.c).length} 個常用片語`,item:kItem,typed:1,lead:'動詞加上一個小字，意思就完全不同，例如 <span class="en">give up</span> 是放棄，<span class="en">give back</span> 是歸還。'},
syn:{A:SYN,k:'s',n:'同義字替換',d:`buy 和 purchase 等 ${SYN.flatMap(g=>g.c).length} 組，多益常考換句話說`,item:synItem,lead:'多益的文章和答案常用不同的字說同一件事。看到 <span class="en">buy</span> 就想到 <span class="en">purchase</span>，找答案會快很多。'},
irreg:{A:IRREG,k:'i',n:'不規則動詞',d:`go、went、gone 等 ${IRREG.flatMap(g=>g.v).length} 個動詞變化`,item:irItem,typed:1,lead:'不規則動詞依變化方式分成四類，同一類一起記比較快。'},
conf:{A:CONF,k:'f',n:'易混淆字',d:`affect 和 effect 等 ${CONF.flatMap(g=>g.c).length} 組`,item:kItem,lead:'有些字長得像，或中文意思接近，用法卻不同。兩個字放在一起比較，就不容易選錯。'},
err:{A:ERR,k:'e',n:'中式英文改錯',d:`「開燈」不是 open the light，共 ${ERR.flatMap(g=>g.c).length} 句`,item:eItem,typed:1,alt:['找出錯誤的地方','隨機 10 題，找出錯誤','換成找出錯誤'],lead:'這些句子都是從中文直接翻過來的常見錯誤。先找出哪裡不自然，再換成英文的說法。'},
family:{A:FAMILY,k:'q',n:'詞性變化',d:`economy、economic、economical 等 ${FAMILY.flatMap(g=>g.c).length} 組，多益常考`,item:famItem,typed:1,lead:'同一個字根會變成名詞、動詞、形容詞和副詞。多益句子填空常把整組放在選項裡，要看空格的位置和意思來選。'},
stress:{A:STRESS,k:'n',n:'單字重音',d:`PHO·to·graph 和 pho·TOG·ra·pher，共 ${STRESS.flatMap(g=>g.c).length} 題`,item:stressItem,go:'聽發音，點出重音',lead:'重音放錯位置，對方常常會聽不懂。先聽發音，再點出唸得最重的音節。'},
rescue:{A:RESCUE,k:'R',h:'speak/rescue',top:['口說','#/speak','rescue',STAB],n:'救場句',d:'',item:kItem,typed:1,lead:'聽不懂、說不出來、想插話的時候，先用這些句子撐住對話。母語者自己也常說，用了不會失禮。'},
rewrite:{A:REWRITE,k:'u',h:'write/change',top:['寫作','#/write','change',WTAB],n:'句子改寫',d:'',item:rwItem,go:'開始改寫',lead:'用不同的句型說同一件事。題目會給開頭，接著把句子寫完，程式會檢查答案。'},
link:{A:LINKS,k:'j',h:'listen/link',top:['聽力','#/listen','link',LTAB],n:'連音與弱讀',d:'',item:linkItem,typed:1,alt:['聽寫空格裡的字','隨機 10 題，聽寫','換成聽寫'],go:'聽句子，選出答案',lead:'每個字都認得，連在一起卻聽不懂，多半是因為連音和弱讀。這裡用例句對照分開唸和連起來唸的差別。語音由裝置內建，連讀的明顯程度會因裝置而不同。'}};
function startSet(id,i,typed){const s=SETS[id],g=s.A[i],all=g?g.q:s.A.filter(x=>!x.l||x.l<=Math.max(1,level())).flatMap(x=>x.q),n=g?Math.min(12,g.q.length):10;
  session({title:g?g.t:s.n+'綜合練習',home:g?`#/${s.h||id}/${i}`:'#/'+(s.h||id),kind:id,key:g?s.k+i:undefined,items:sample(all,Math.min(n,all.length)).map(q=>s.item(q,typed)),
    onEnd:!g?{n:'再練一組',f:()=>startSet(id,undefined,typed)}:s.typed&&!typed?{n:s.alt?.[2]||'換成自己拼',f:()=>startSet(id,i,true)}:s.A[i+1]?{n:'下一個主題',f:()=>go(`#/${s.h||id}/${i+1}`)}:null})}
const startCollo=(i,typed)=>startSet('collo',i,typed);
function setPage(id,a){const s=SETS[id],at=s.h||id,g=/^\d+$/.test(a??'')?s.A[a]:null;
  if(!g){view(`${s.top?`<h1>${s.top[0]}</h1>`:`${back('#/extra','單字加強')}<h1>${s.n}</h1>`}<p class="lead">${s.lead}</p>${s.top?tabs(...s.top.slice(1)):''}<div class="row" style="margin-bottom:20px"><button class="btn main" id="cm">綜合練習（隨機 10 題）</button>${s.typed?`<button class="btn" id="ct">${s.alt?.[1]||'隨機 10 題，自己拼'}</button>`:''}</div><ul class="list">${s.A.map((x,i)=>`<li><a class="item" href="#/${at}/${i}"><span>${esc(x.t)}<small>${x.l?LEVELS[x.l].n+'：':''}${esc(x.d||x.c.slice(0,2).map(c=>id==='family'?c[0].split('|').slice(0,3).map(w=>w.split(' ')[0]).join('、'):id==='syn'?c[0]+' ＝ '+c[1]:id==='conf'?c[0]+' / '+c[2]:c[0]).join(', '))}</small></span>${doneTag(s.k+i)}</a></li>`).join('')}</ul>`,s.n);
    $('#cm').onclick=()=>startSet(id);if($('#ct'))$('#ct').onclick=()=>startSet(id,undefined,true);return bindTabs()}
  const i=+a,row=id==='syn'?([w,y,z],j)=>{const [st,,,sz,,,[x,m,r]]=g.q[j];return `<li>${sayBtn(st,'播放例句')}<div><b class="en" lang="en">${esc(w)} ＝ ${esc(y)}</b> <span>${esc(z)}</span><p class="en" lang="en">${en(x)}<span class="gap in">${en(m)}</span>${en(r)}</p><p class="muted small">${esc(sz)}</p></div></li>`}
    :id==='link'?([p,z,,sz,like,,n],j)=>{const q=g.q[j],[x,y]=q[0].split('___');return `<li><div><p><b class="en" lang="en">${en(p)}</b> <span>${esc(z)}</span></p><p>聽起來像 <span class="en">${esc(like)}</span></p><p class="en" lang="en">${en(x)}<span class="gap in">${en(q[1][0])}</span>${en(y)}</p><p class="muted small">${esc(sz)}</p><p class="small">${esc(n)}</p>${linkPair(p,q[6])}</div></li>`}
    :id==='stress'?([,,z,n,ex],j)=>{const q=g.q[j];return `<li>${sayBtn(q[6])}<div><p>${sylHtml(q[4],q[5])} <span>${esc(z)}</span></p>${ex?`<p class="en" lang="en">${en(ex)}</p>`:''}${n?`<p class="small">${esc(n)}</p>`:''}</div></li>`}
    :id==='family'?(c,j)=>{const q=g.q[2*j];return `<li><div>${famRow(q[7])}${[q,g.q[2*j+1]].map(([t,o,w,sz])=>{const [x,y]=t.split('___');return `<p class="en" lang="en">${en(x)}<span class="gap in">${en(o[0])}</span>${en(y)}</p><p class="muted small">${esc(sz)}</p>`}).join('')}</div></li>`}
    :id==='rewrite'?(c,j)=>{const [t,o,w,z,d]=g.q[j];return `<li><div><p class="en" lang="en">${en(t)}</p><p class="small">${esc(d)}</p><details><summary>看答案</summary><p class="en" lang="en">${en(o[0])} ${sayBtn(o[0])}</p><p class="muted small">${esc(z)}</p>${c[5]?`<p class="small">${esc(w)}</p>`:''}</details></div></li>`}
    :id==='conf'?([p,pz,r,rz,tip,x,y])=>`<li><div><p><b class="en" lang="en">${en(p)}</b>${sayBtn(p)} <span>${esc(pz)}</span></p><p><b class="en" lang="en">${en(r)}</b>${sayBtn(r)} <span>${esc(rz)}</span></p><p class="small">${esc(tip)}</p>${[x,y].map(([s,sz])=>{const m=s.match(/^(.*)\{(.+?)\}(.*)$/);return `<p class="en" lang="en">${en(m[1])}<span class="gap in">${en(m[2])}</span>${en(m[3])}</p><p class="muted small">${esc(sz)}</p>`}).join('')}</div></li>`
    :id==='err'?([z,,,,n],j)=>{const [q,o,,,,,w]=g.q[j],[x,y]=q.split('___');return `<li>${sayBtn(x+o[0]+y,'播放正確的句子')}<div><p>${esc(z)}</p><p class="en" lang="en"><span class="sr">錯誤：</span>${en(x)}<s class="bad">${en(w)}</s>${en(y)}</p><p class="en" lang="en"><span class="sr">正確：</span>${en(x)}<span class="gap in">${en(o[0])}</span>${en(y)}</p><p class="small">${esc(n)}</p></div></li>`}
    :([p,z,,sz,,n],j)=>{const [q,o]=g.q[j],[x,y]=q.split('___');return `<li>${sayBtn(q.replace('___',o[0]),'播放例句')}<div><b class="en" lang="en">${en(p)}</b> <span>${esc(z)}</span><p class="en" lang="en">${en(x)}<span class="gap in">${en(o[0])}</span>${en(y)}</p><p class="muted small">${esc(sz)}</p>${n?`<p class="small">${esc(n)}</p>`:''}</div></li>`};
  view(`${back('#/'+at,s.n)}<h1>${esc(g.t)}</h1><p class="lead">${g.r?esc(g.r)+'</p><p class="muted">':''}${id==='rewrite'?'先看改寫的規則，再自己寫寫看。':'先看過一遍、聽聽發音，再開始練習。'}共 ${(g.c||g.v).length} ${g.v?'個，每次練習隨機出 12 題':id==='conf'||id==='family'?'組，每次練習隨機出 12 題':id==='err'||id==='rewrite'?'句':id==='stress'?'個，每次練習最多 12 題':'組'}。</p>${id==='stress'&&a==='0'?'<p class="muted small">這一組要看詞性，所以會唸整句。少數語音會唸錯重音，請以標示為準。</p>':''}<div class="row"><button class="btn main" id="k1">${s.go||(id==='syn')?s.go||'開始練習':id==='err'?'改成正確的說法':'選出正確的字'}</button>${s.typed?`<button class="btn" id="k2">${s.alt?.[0]||'自己拼出來'}</button>`:''}${id==='rescue'?'<button class="btn" id="k3">整組加入整句複習</button>':''}</div>
   <h2>${s.n}</h2>${g.v?`<div class="tw"><table class="words irr"><thead><tr><th>原形</th><th>過去式</th><th>過去分詞</th></tr></thead><tbody>${g.v.map(([b,p,pp,z,n])=>`<tr><td><b class="en" lang="en">${esc(b)}</b><small>${esc(z)}${sayBtn(forms3(b),'播放 '+b+' 的三種變化')}</small></td><td class="en" lang="en">${esc(p).replace('/',' / ')}</td><td class="en" lang="en">${esc(pp).replace('/',' / ')}</td></tr>${n?`<tr class="nt"><td colspan="3" class="small muted">${esc(n)}</td></tr>`:''}`).join('')}</tbody></table></div>`:`<ul class="list co">${g.c.map(row).join('')}</ul>`}`,g.t);
  $('#k1').onclick=()=>startSet(id,i);if($('#k2'))$('#k2').onclick=()=>startSet(id,i,true);if($('#k3'))$('#k3').onclick=()=>rescueRow(i)}
/* 圖表聽力 */
const chartHtml=c=>`<figure class="gph"><figcaption class="en" lang="en">${esc(c.k)}</figcaption><div class="tw"><table lang="en"><thead><tr>${c.h.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${c.r.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`;
function graphPage(tb,a){const d=/^\d+$/.test(a??'')?CHARTS[a]:null;
  if(!d){view(`<h1>聽力</h1><p class="lead">先看圖表，再聽對話。答案要把聽到的和表上的資料合起來看，這是多益聽力的常見題型。</p>${tb}<ul class="list">${CHARTS.map((c,i)=>`<li><a class="item" href="#/listen/graph/${i}"><span>${esc(c.t)}<small lang="en">${esc(c.k)}</small></span>${doneTag('x'+i)}</a></li>`).join('')}</ul>`,'圖表聽力');return bindTabs()}
  const two=d.d.length>1,lines=d.d.map(x=>[x[0],x[1]]);
  view(`${back('#/listen/graph','圖表聽力')}<h1>${esc(d.t)}</h1><p class="lead">先花幾秒看懂圖表在比較什麼，再播放。</p>${chartHtml(d)}<div class="row"><button class="btn main" id="pa">${I.play}播放</button><button class="btn" id="ps">慢速播放</button><button class="btn quiet" id="st">停止</button><button class="btn quiet" id="tr" aria-expanded="false">顯示文字稿</button></div><div id="sc" class="block" hidden>${d.d.map(x=>`<div class="line"><span class="who">${two?'AB'[x[0]]:''}</span><div><p class="en" style="margin:0;font-size:calc(19px*var(--z))">${en(x[1])} ${two?sayBtn(x[1]):''}</p><p class="muted small" style="margin:0">${esc(x[2])}</p></div></div>`).join('')}</div><h2>回答問題</h2><div id="qs"></div>`,d.t);
  const tr=()=>{const s=$('#sc');s.hidden=!s.hidden;$('#tr').textContent=s.hidden?'顯示文字稿':'隱藏文字稿';$('#tr').setAttribute('aria-expanded',!s.hidden)};
  $('#pa').onclick=()=>say(lines);$('#ps').onclick=()=>say(lines,.72);$('#st').onclick=stopSay;$('#tr').onclick=tr;
  qform($('#qs'),d.q,{kind:'listen',onDone:(p,r,n)=>{markDone('x'+a,p,'listen');if($('#sc').hidden)tr();const ni=+a+1,nx=CHARTS[ni];finishBlock(p,r,n,nx&&['#/listen/graph/'+ni,'下一段：'+nx.t])}})}
const wrongItem=k=>{const o=QOF.get(k),s=Object.values(SETS).find(x=>x.k===o.t);return s?s.item(o.q):o.t==='g'||o.t==='p'?fillItem(o.q,o.n):o.t==='a'?replyItem(o.q):o.t==='b'?bItem(o.q):o.t==='L'?lecItem(o):o.t==='S'?storyItem(o):srcItem(o)};
function startWrong(keys){const all=Array.isArray(keys)?keys:wrongDue(),d=all.slice(0,15).sort((a,b)=>QOF.get(a).t.localeCompare(QOF.get(b).t)||QOF.get(a).i-QOF.get(b).i);if(!d.length){toast('目前沒有要複習的錯題');return}
  session({title:'錯題複習',home:'#/wrong',kind:'wrong',items:d.map(wrongItem),onEnd:!Array.isArray(keys)&&all.length>d.length?{n:'繼續複習',f:()=>startWrong()}:null})}
const fillItem=(Q,t)=>{const [q,o,w]=Q;return {t:'choice',qk:1,ref:['q',QKEY.get(Q)],on:ok=>markQ(Q,ok),oen:1,head:`<p class="ask en">${en(q)}</p>`,opts:o,why:`<p>${esc(w)}</p>${t?`<p class="small muted">${esc(t)}</p>`:''}`,sum:`<span class="en">${esc(q.replace('___',o[0]))}</span>`,snd:q.replace('___',o[0])}};
function startMix(l){session({title:'文法綜合練習',home:'#/grammar',kind:'grammar',items:sample(GRAMMAR.filter(g=>g.l===l).flatMap(g=>g.q.map(q=>[q,g.t])),10).map(([q,t])=>fillItem(q,t)),onEnd:{n:'再練一組',f:()=>startMix(l)}})}
function startFill(){session({title:'句子填空',home:'#/mock',kind:'grammar',items:sample(PART5,10).map(q=>fillItem(q)),onEnd:{n:'再練一組',f:startFill}})}
function startReply(){session({title:'應答問題',home:'#/listen/reply',kind:'listen',items:sample(RESPONSES,8).map(replyItem),onEnd:{n:'再練一組',f:startReply}})}
function startPairs(){session({title:'分辨發音',home:'#/listen/pairs',kind:'listen',items:sample(PAIRS,12).map(p=>pairItem(...shuffle(p))),onEnd:{n:'再練一組',f:startPairs}})}
function pairItem(a,b){const m=w=>{const i=find(w);return `<b class="en">${w}</b> ${i!==undefined?esc(g1(i)):''} ${sayBtn(w)}`};return{t:'choice',ref:['b',a,b],oen:1,head:`<p class="ask">你聽到哪一個字？</p><div class="row"><button class="btn" data-say="${a}">${I.play}再聽一次</button></div>`,say:a,opts:[a,b],why:`<p>${m(a)}</p><p>${m(b)}</p>`,sum:`<b class="en">${a}</b>，容易聽成 <span class="en">${b}</span>`,snd:a}}

/* 自由發表 */
function talk(i){const t=TALKS[i];if(!t)return go('#/speak/talk');view(`${back('#/speak/talk','自由發表')}<h1 class="en">${en(t[1])}</h1><p class="lead">${esc(t[2])}</p><div class="ex"><p class="muted small">可用句型</p>${t[5].map(x=>`<p class="en">${esc(x)}</p>`).join('')}</div><div class="row"><button class="btn main" id="tm">開始準備（${t[3]} 秒）</button><span id="clock" class="ask" style="margin:0" role="timer"></span></div><div id="mic" class="block"></div><div id="res"></div><div class="next" style="justify-content:flex-start"><button class="btn" id="mo">看範例</button><button class="btn" id="fi">完成這題</button></div><div id="mod" class="ex" hidden><p class="en">${en(t[6])}</p><div style="margin-top:8px"><button class="btn quiet" data-say="${esc(t[6])}">${I.play}聽範例</button></div></div>`,'自由發表');
  let iv;const count=(s,lab,cb)=>{clearInterval(iv);const end=Date.now()+s*1000;const tick=()=>{const r=Math.ceil((end-Date.now())/1000);const c=$('#clock');if(!c)return clearInterval(iv);c.textContent=r>0?`${lab}，剩 ${r} 秒`:'';if(r<=0){clearInterval(iv);cb()}};tick();iv=setInterval(tick,250)};onLeave(()=>clearInterval(iv));
  $('#tm').onclick=()=>count(t[3],'準備',()=>{toast('開始說');count(t[4],'作答',()=>{$('#clock').textContent='時間到'})});
  micBox($('#mic'),a=>{const n=a[0].trim().split(/\s+/).length;$('#res').innerHTML=`<div class="fb"><p><b>系統聽到 ${n} 個字</b></p><p class="en">${esc(a[0])}</p><p class="small">停頓較久時辨識會自動結束，可以分段說。</p></div>`});
  $('#mo').onclick=()=>$('#mod').hidden=false;$('#fi').onclick=()=>{logAnswer('speak',true);markDone('t'+i,100,'speak');toast('已記錄');go('#/speak/talk')}}

/* 寫作任務：只檢查規則明確的錯誤 */
const LINT=[[/\balthough\b[^.!?]*,?\s+but\b/i,'although 和 but 不能一起用，擇一即可。'],[/\bbecause\b[^.!?]*,\s*so\b/i,'because 和 so 不能一起用，擇一即可。'],[/\bvery (like|love|enjoy|want)\b/i,'「很喜歡」要說 like ... very much 或 really like。'],[/\b(am|is|are) agree\b/i,'agree 是動詞，直接說 I agree。'],[/\b(informations|advices|furnitures|equipments|homeworks|luggages|knowledges)\b/i,'這個名詞不可數，不加 s。'],[/\bpeoples\b/i,'people 已是複數，通常不加 s。'],[/\bmore (better|worse|easier|cheaper|faster|bigger)\b/i,'比較級重複了，拿掉 more。'],[/\bdiscuss about\b/i,'discuss 是及物動詞，不加 about。'],[/(?<!\b(does|did|do|can|will|would|could|should|must|may|might|let|make|made|makes|help|helps|that|and) )\b(he|she|it) (don't|have|go|like|want|need)\b/i,'主詞是 he、she、it 時，現在式動詞要變化。'],[/\b(can|could|will|would|should|must|might) (to|(?!bring|sing|ring|swing|spring|cling|king)\w+ing)\b/i,'助動詞後面接動詞原形。'],[/\blook(ing)? forward to (hear|see|meet|work|receive)\b/i,'look forward to 後面接 V-ing。'],[/\b(didn't|did not|doesn't|does not|don't|do not) (went|saw|had|has|was|were|got|made|came|took|bought)\b/i,'助動詞 do 後面用動詞原形。'],[/\ba (?!one|once|eu)[aeio]\w+/i,'母音開頭的字前面通常用 an。'],[/\ban (b|c|d|f|g|j|k|l|m|n|p|q|r|s|t|v|w|z)\w{2,}/i,'子音開頭的字前面用 a。'],[/\bmarried with\b/i,'「和某人結婚」用 married to。'],[/\bthere (have|has) (a|an|many|some|no)\b/i,'「某處有」用 there is 或 there are。'],[/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,'星期幾前面用 on。'],[/\bopen the (light|tv|computer|phone)\b/i,'開電器用 turn on。'],[/\bclose the (light|tv|computer|phone)\b/i,'關電器用 turn off。']];
function check(t){const o=[];LINT.forEach(([r,m])=>{const x=t.match(r);if(x)o.push([x[0],m])});const x=t.match(/(^|[\s(])i([\s,.']|$)/);if(x)o.push(['i','「我」的 I 永遠大寫。']);t.split(/(?<=[.!?])\s+|\n+/).forEach(s=>{s=s.trim();if(/^[a-z]/.test(s)&&s.split(' ').length>2)o.push([s.slice(0,24),'句子開頭要大寫。'])});const d=t.match(/\b(\w+) \1\b/i);if(d&&!/^(that|had)$/i.test(d[1]))o.push([d[0],'同一個字重複了。']);const e=t.match(/[^\x00-\x7F’‘“”—–éÉ€£\s]+/);if(e)o.push([e[0].slice(0,12),'出現全形字或中文，英文寫作請用半形標點。']);return o}
function task(i){const w=WRITINGS[i];if(!w)return go('#/write/task');view(`${back('#/write/task','寫作任務')}<h1>${w.t}</h1><p class="lead">${w.i}</p><div class="ex"><p class="muted small">可用句型</p>${w.h.map(x=>`<p class="en">${esc(x)}</p>`).join('')}</div><textarea id="tx" lang="en" style="min-height:260px" aria-label="你的文章"></textarea><p class="muted small" id="wc"></p><div class="row"><button class="btn main" id="ck">檢查</button><button class="btn" id="mo">看範文</button><button class="btn quiet" id="cp">複製給 AI 批改</button></div><div id="res"></div><div id="mod" class="block" hidden><h3>範文</h3><div class="prose en" style="margin-top:10px"><p>${en(w.a)}</p></div></div>`,w.t);
  const tx=$('#tx');tx.value=S.draft['w'+i]||'';const cnt=()=>(tx.value.match(/[A-Za-z0-9'’\-]+/g)||[]).length;const wc=()=>$('#wc').textContent=`${cnt()} 字，建議至少 ${w.w} 字。草稿會自動儲存。`;wc();let tm;tx.oninput=()=>{wc();clearTimeout(tm);tm=setTimeout(()=>{S.draft['w'+i]=tx.value;save()},400)};onLeave(()=>{clearTimeout(tm);S.draft['w'+i]=tx.value;save()});
  $('#ck').onclick=()=>{const t=tx.value;if(!t.trim()){toast('先寫一點內容');return}const low=t.toLowerCase(),k=w.k.map(([n,v])=>[n,v.some(s=>low.includes(s))]),len=cnt()>=w.w,er=check(t);const ok=len&&k.every(x=>x[1]);
    $('#res').innerHTML=`<div class="block"><h3>內容</h3><ul class="checks"><li class="${len?'y':''}">字數達到 ${w.w} 字</li>${k.map(([n,y])=>`<li class="${y?'y':''}">${n}</li>`).join('')}</ul><h3>常見錯誤</h3>${er.length?`<ul class="list" style="margin-top:10px">${er.map(([a,m])=>`<li style="padding:10px 4px"><span class="diff" style="font-size:calc(18px*var(--z))"><span class="m">${esc(a)}</span></span>　${m}</li>`).join('')}</ul>`:'<p>沒有發現規則內的錯誤。</p>'}<p class="small muted" style="margin-top:12px">自動檢查只認得一部分常見錯誤，也可能誤判，不能代替老師批改。請再對照範文，或把文章複製給 AI 工具取得完整建議。</p></div>`;
    if(ok&&!S.done['w'+i]){toast('這篇寫作完成了')}if(ok){logAnswer('write',true);markDone('w'+i,100,'write')}$('#res').scrollIntoView({block:'nearest'})};
  $('#mo').onclick=()=>{$('#mod').hidden=!$('#mod').hidden;$('#mo').textContent=$('#mod').hidden?'看範文':'隱藏範文'};
  $('#cp').onclick=async()=>{const s=`請擔任英文老師，用繁體中文批改以下文章。題目：${w.i}\n程度：${LEVELS[w.l].cefr}\n請依序提供：1. 逐句修正與原因 2. 更自然的說法 3. 整體評語與下一步建議。\n\n${tx.value}`;try{await navigator.clipboard.writeText(s);toast('已複製，貼到你常用的 AI 工具即可')}catch(e){toast('無法自動複製，請手動選取文章複製')}}}

/* ============ 單字加強：各項練習的清單 ============ */
const extraList=()=>`<ul class="list">${[...Object.entries(SETS).filter(([,s])=>!s.h).map(([k,s])=>[k,s.n,s.d]),['roots','字首字根與心智圖','用拆解的方式記單字'],['sprint','限時挑戰','60 秒內答對越多越好'],['match','配對遊戲','翻牌找出意思相同的英文和中文']].map(([k,n,d])=>`<li><a class="item" href="#/${k}"><span>${n}<small>${d}</small></span><span class="go" aria-hidden="true">›</span></a></li>`).join('')}</ul>`;

/* ============ 我的單字本 ============ */
const noPos=z=>z.replace(/^[a-z]+\. /,'');
/* 自訂單字的題目：等級是單數時四選一，雙數時自己拼 */
function mItem(m){const [w,z,e]=m,ex=e&&new RegExp('(^|[^A-Za-z])'+w.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')+'(?![A-Za-z])','i'),has=ex&&ex.test(e);
  const why=`<p><b class="en" style="font-size:calc(22px*var(--z))">${esc(w)}</b> ${sayBtn(w,'播放',1)}<br>${esc(z)}</p>${e?`<p class="en">${en(e)}</p>`:''}`;
  const base={on:ok=>gradeMine(w,ok),ref:['m',w],why,sum:`<b class="en">${esc(w)}</b>　${esc(z)}`,snd:w,own:1};
  if(m[3]%2===0)return {...base,t:'type',q:[has?e.replace(ex,(x,a)=>a+'___'):'___',[w],'',z]};
  const o=[...new Set([...shuffle(S.mine.filter(x=>x!==m).map(x=>noPos(x[1]))),...sample(stageIds(level()),12).map(i=>noPos(g1(i)))])].filter(x=>x!==noPos(z)).slice(0,3);
  return {...base,t:'choice',head:`<div class="ruled ${w.length>11?'long':''}" lang="en">${esc(w)}</div>`,say:w,opts:[noPos(z),...o]}}
function startMine(all){const d=all?sample(S.mine,15):mineDue().slice(0,30);if(!d.length){toast('目前沒有要複習的字');return}session({title:'我的單字本',home:'#/my',kind:'mine',items:d.map(m=>mItem(m)),onEnd:!all&&mineDue().length>d.length?{n:'繼續複習',f:()=>startMine()}:null})}
/* 貼上多個：每行一個字，用逗號、Tab、冒號或等號隔開中文；字庫有的字可以只寫英文 */
function parseMine(t){const r=[];for(const l of t.split(/\r?\n/)){const s=l.trim();if(!s)continue;const m=s.match(/^([^\t,，:：=]+?)\s*(?:[\t,，:：=]\s*(.*))?$/);if(m)r.push([m[1].trim(),(m[2]||'').trim(),s]);else r.push(['','',s])}return r}
const fromDB=w=>{const i=IDX.get(w)??IDX.get(w.toLowerCase());return i===undefined?null:[DB.W[i][2],DB.X[DB.W[i][5]]?.[0]||'']};
function myPage(a){let pre='';try{pre=decodeURIComponent(a||'')}catch(e){}if(!MWORD.test(pre))pre='';let edit=null;const d=mineDue().length;
  view(`<h1>我的單字本</h1><p class="lead">把工作、看影片或考題遇到的字記下來，會和其他單字一起排進每天的複習。</p>
   ${S.mine.length?`<div class="row"><button class="btn main" id="mr" ${d?'':'disabled'}>${d?`複習 ${d} 個到期的字`:'今天沒有到期的字'}</button><button class="btn" id="ma">隨機練習</button></div>`:''}
   <h2 id="mt">加入單字</h2><form class="set mform" id="mf"><label for="mw">英文單字或片語</label><input type="text" id="mw" lang="en" maxlength="60" autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(pre)}"><label for="mz">中文意思</label><input type="text" id="mz" maxlength="200" autocomplete="off"><label for="mx">例句（可不填）</label><input type="text" id="mx" lang="en" maxlength="300" autocomplete="off"><span></span><div class="row"><button class="btn main" id="ms">加入</button><button type="button" class="btn quiet" id="mc" hidden>取消修改</button></div></form><p class="small muted" id="mh" role="status"></p>
   <details class="bulk"><summary>一次貼上多個</summary><p class="muted small" style="margin-top:8px">每行一個字，英文和中文用逗號隔開，例如「deadline, 截止期限」。字庫裡有的字可以只寫英文。</p><textarea id="mb" aria-label="貼上多個單字"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="mp">全部加入</button></div></details>
   <h2>單字（${S.mine.length}）</h2>${S.mine.length>15?'<input type="search" id="mq" aria-label="搜尋我的單字" placeholder="搜尋英文或中文" autocomplete="off">':''}<div id="ml"></div>`,'我的單字本');
  const list=()=>{const q=($('#mq')?.value||'').trim().toLowerCase(),L=S.mine.filter(m=>!q||m[0].toLowerCase().includes(q)||m[1].includes(q)),t=today();
    $('#ml').innerHTML=L.length?`<ul class="list co">${L.map(m=>`<li>${sayBtn(m[0],'播放單字',1)}<div><b class="en" lang="en">${esc(m[0])}</b> <span>${esc(m[1])}</span>${m[2]?`<p class="en" lang="en">${en(m[2])}</p>`:''}<p class="small muted">${m[3]>=4?'熟練':'學習中'}，${m[4]<=t?'今天複習':m[4]===t+1?'明天複習':`${m[4]-t} 天後複習`}</p><div class="row"><button class="btn quiet" data-me="${esc(m[0])}">修改</button><button class="btn quiet" data-md="${esc(m[0])}">刪除</button></div></div></li>`).join('')}</ul>`:`<p class="muted">${S.mine.length?'找不到符合的字。':'還沒有單字。加入第一個字，明天的複習就會出現。'}</p>`;
    on('[data-md]',e=>{const w=e.dataset.md;if(!confirm(`要刪除「${w}」嗎？複習紀錄也會一起刪除。`))return;S.mine.splice(mineAt(w),1);save();toast('已刪除');route()});
    on('[data-me]',e=>{const m=S.mine[mineAt(e.dataset.me)];edit=m;$('#mw').value=m[0];$('#mz').value=m[1];$('#mx').value=m[2];$('#mt').textContent='修改單字';$('#ms').textContent='儲存';$('#mc').hidden=false;$('#mh').textContent='';$('#mt').scrollIntoView({block:'start'});$('#mz').focus({preventScroll:true})})};
  list();if($('#mq'))$('#mq').oninput=list;
  const fill=()=>{const w=$('#mw').value.trim(),x=!edit&&!$('#mz').value.trim()&&fromDB(w);if(x){$('#mz').value=x[0];if(!$('#mx').value.trim())$('#mx').value=x[1];$('#mh').textContent='字庫裡有這個字，已帶入解釋和例句，可以改成自己的。'}};
  $('#mw').onchange=fill;if(pre)fill();$('#mc').onclick=()=>route();
  $('#mf').onsubmit=e=>{e.preventDefault();fill();const w=oneLine($('#mw').value,60),z=oneLine($('#mz').value,200),x=oneLine($('#mx').value,300),h=$('#mh');
    if(!MWORD.test(w)){h.textContent='英文請用英文字母開頭，可以有空格、連字號和撇號。';$('#mw').focus();return}if(!z){h.textContent='請填中文意思。';$('#mz').focus();return}
    if(edit){const k=mineAt(w);if(k>=0&&S.mine[k]!==edit){h.textContent='單字本裡已經有這個字。';return}edit[0]=w;edit[1]=z;edit[2]=x;save();toast('已儲存');return go('#/my')}
    const r=addMine(w,z,x);if(r!=='ok'){h.textContent=r==='dup'?'單字本裡已經有這個字。':`單字本最多 ${MMAX} 個字，請先刪除不需要的。`;return}save();toast('已加入「'+w+'」');go('#/my')};
  $('#mp').onclick=()=>{const L=parseMine($('#mb').value);if(!L.length){toast('先貼上單字，每行一個');return}let n=0;const left=[];for(const [w,z,src] of L){const x=fromDB(w),r=addMine(w,z||x?.[0]||'',x?.[1]||'');if(r==='ok')n++;else if(r!=='dup')left.push(src)}save();route();if(left.length){$('.bulk').open=true;$('#mb').value=left.join('\n')}toast(left.length?`加入 ${n} 個，${left.length} 行沒有成功，留在欄位裡`:`加入 ${n} 個字`)};
  if($('#mr'))$('#mr').onclick=()=>startMine();if($('#ma'))$('#ma').onclick=()=>startMine(true)}

/* ============ 限時挑戰 ============ */
const SPRINT=60;
function sprint(){const own=Object.keys(S.w).filter(w=>S.w[w][0]&&IDX.has(w)).map(w=>IDX.get(w)),best=k=>S.done[k]?`，最佳 ${S.done[k].s} 題`:'';
  view(`${back('#/extra','單字加強')}<h1>限時挑戰</h1><p class="lead">${SPRINT} 秒內看英文選中文，答對越多越好。答錯會停一下顯示正解。不影響複習排程，結束後可以把答錯的字加入複習。</p><ul class="list"><li><button class="item" id="s0" ${own.length<20?'disabled':''}><span>我學過的字<small>${own.length<20?`目前 ${own.length} 字，學滿 20 字就能玩`:`${own.length} 字${best('z0')}`}</small></span><span class="go">${own.length<20?'':'開始'}</span></button></li><li><button class="item" id="s1"><span>${LEVELS[level()].n}<small>從整個字庫出題${best('z1')}</small></span><span class="go">開始</span></button></li></ul>`,'限時挑戰');
  $('#s0').onclick=()=>runSprint(own,'z0');$('#s1').onclick=()=>runSprint(stageIds(level()),'z1')}
function runSprint(ids,key){let q=shuffle(ids),k=0,right=0,n=0,over=false,tm=0;const miss=[],end=Date.now()+SPRINT*1000;
  view(`<div class="top"><button class="btn quiet" id="quit">離開</button><div class="bar" aria-hidden="true"><i id="sb" style="width:100%"></i></div><span id="sc" role="timer">${SPRINT} 秒</span></div><p class="muted" style="text-align:center">答對 <b id="sr">0</b> 題</p><div class="q" id="q"></div>`,'限時挑戰');
  const stop=()=>{over=true;clearInterval(iv);clearTimeout(tm);T.keys=null};
  const fin=()=>{if(over)return;stop();const old=S.done[key]?.s||0,sc=Math.min(100,right);markDone(key,sc,'sprint');const bad=[...new Set(miss)];
    view(`<div class="q"><h1>時間到</h1><p class="lead">答對 ${right} 題，共作答 ${n} 題。${sc>old?'這是新的最佳紀錄。':`最佳紀錄是 ${old} 題。`}</p>${bad.length?`<h2>答錯的字</h2><table class="words"><tbody>${bad.map(i=>`<tr><td style="width:52px">${sayBtn(DB.W[i][0])}</td><td><span class="wd">${esc(DB.W[i][0])}</span></td><td>${esc(DB.W[i][2])}</td><td><button class="btn quiet" data-add="${i}" ${boxOf(i)?'disabled':''}>${boxOf(i)?'已在複習':'加入複習'}</button></td></tr>`).join('')}</tbody></table>`:''}<div class="next" style="justify-content:flex-start"><button class="btn main" id="again">再挑戰一次</button><a class="btn" href="#/sprint">返回</a></div></div>`,'限時挑戰');$('#again').onclick=()=>runSprint(ids,key);window.scrollTo(0,0)};
  const iv=setInterval(()=>{const s=Math.max(0,end-Date.now());if(!$('#sb'))return stop();$('#sb').style.width=s/SPRINT/10+'%';$('#sc').textContent=Math.ceil(s/1000)+' 秒';if(!s)fin()},200);onLeave(stop);$('#quit').onclick=()=>go('#/sprint');
  const ask=()=>{if(over)return;if(k>=q.length){q=shuffle(ids);k=0}const i=q[k++],w=DB.W[i],o=shuffle([i,...distract(i,w[6])]);
    $('#q').innerHTML=`<div class="ruled ${w[0].length>11?'long':''}" lang="en">${esc(w[0])}</div><div class="opts">${o.map((x,j)=>`<button class="opt" data-i="${x}"><kbd>${j+1}</kbd><span>${esc(noPos(g1(x)))}</span></button>`).join('')}</div>`;const bs=$$('#q .opt');
    const pick=b=>{if(over||bs[0].disabled)return;const ok=+b.dataset.i===i;n++;if(ok)right++;else miss.push(i);logAnswer('sprint',ok);$('#sr').textContent=right;bs.forEach(x=>{x.disabled=true;if(+x.dataset.i===i)x.classList.add('yes')});if(!ok)b.classList.add('no');tm=setTimeout(ask,ok?180:1100)};
    bs.forEach(b=>b.onclick=()=>pick(b));T.keys=e=>{const b=bs[+e.key-1];if(b){e.preventDefault();pick(b)}}};ask()}

/* ============ 不同口音 ============ */
const ACCW=[['schedule','時程表','ˈskedʒuːl','ˈʃedjuːl'],['advertisement','廣告','ˌædvərˈtaɪzmənt','ədˈvɜːtɪsmənt'],['laboratory','實驗室','ˈlæbrətɔːri','ləˈbɒrətri'],['garage','車庫','ɡəˈrɑːʒ','ˈɡærɑːʒ'],['tomato','番茄','təˈmeɪtoʊ','təˈmɑːtəʊ'],['water','水','ˈwɔːtər','ˈwɔːtə'],['leisure','休閒','ˈliːʒər','ˈleʒə'],['privacy','隱私','ˈpraɪvəsi','ˈprɪvəsi'],['route','路線','ruːt；raʊt','ruːt'],['can\'t','不能','kænt','kɑːnt']];
const ACCS=[['The meeting has been moved to half past three.','會議改到三點半。'],['Could you park the car behind the building?','你可以把車停在大樓後面嗎？'],['I can\'t find the schedule for tomorrow.','我找不到明天的時程表。'],['Please turn right after the supermarket.','過了超市請右轉。'],['The new laboratory opens in January.','新的實驗室一月啟用。'],['We ordered forty bottles of water.','我們訂了四十瓶水。']];
const accOpts=()=>[['auto','自動'],['mix','輪流（每句不同）'],...accents().map(a=>[a,ACC[a]+'口音'])].map(([v,n])=>`<option value="${v}" ${v===S.set.accent?'selected':''}>${n}</option>`).join('');
function setAccent(v){S.set.accent=v;if(v!=='auto')S.set.voice='';save()}
function accentPage(tb){const A=accents(),b=t=>A.slice(0,4).map(a=>`<button class="tile" data-ac="${a}" data-t="${esc(t)}" aria-label="${ACC[a]}口音：${esc(t)}">${ACC[a]}</button>`).join('');
  view(`<h1>聽力</h1><p class="lead">多益聽力會出現美國、英國、澳洲等口音。先比較同一個字的差別，再用輪流口音做聽寫。</p>${tb}
   ${A.length>1?'':'<div class="fb no"><p><b>這台裝置目前只有'+(A.length?ACC[A[0]]+'口音':'系統預設的英文語音')+'</b></p><p>口音來自手機或電腦內建的語音。到系統的語音設定下載其他英文語音，重新開啟後就會出現。</p></div>'}
   <div class="row" style="margin:16px 0"><button class="btn main" id="ag" ${A.length>1?'':'disabled'}>輪流口音聽寫（8 題）</button></div><div class="row"><label for="ac">平常練習使用</label><select id="ac">${accOpts()}</select></div>
   <h2>唸法不同的字</h2><p class="muted small">音標前面是美式，後面是英式。</p><ul class="list co">${ACCW.map(([w,z,u,g])=>`<li><div><b class="en" lang="en">${esc(w)}</b> <span>${z}</span><p class="small muted">/${u}/　/${g}/</p><div class="row" style="gap:8px;margin-top:6px">${b(w)}</div></div></li>`).join('')}</ul>
   <h2>整句比較</h2><ul class="list co">${ACCS.map(([s,z])=>`<li><div><p class="en" lang="en" style="margin:0">${en(s)}</p><p class="small muted">${z}</p><div class="row" style="gap:8px;margin-top:6px">${b(s)}</div></div></li>`).join('')}</ul>`,'不同口音');
  bindTabs();on('[data-ac]',e=>say(e.dataset.t,1,null,null,e.dataset.ac));$('#ac').onchange=e=>{setAccent(e.target.value);toast('已更新，所有練習都會使用')};
  $('#ag').onclick=()=>{mixNow=true;onLeave(()=>{mixNow=false});startSent('dict',level())}}

/* ============ 整篇跟讀 ============ */
function follow(a){const r=READINGS[a];if(!r)return go('#/speak/follow');followView(r,{h:'#/speak/follow',n:'整篇跟讀',key:'y'+a})}
function followView(r,{h,n,key}){const P2=r.b.map(sentences),L=P2.flat();let k=0,run=false,gen=0,c=0;
  view(`${back(h,n)}<h1 class="en" lang="en">${esc(r.t)}</h1><p class="lead">共 ${L.length} 句。標起來的是目前這一句。</p><div class="row"><button class="btn main" id="fp">${I.play}開始</button><button class="btn" id="f1">上一句</button><button class="btn" id="f2">下一句</button></div><div class="row" style="margin:12px 0 18px;gap:6px 20px"><label><input type="checkbox" id="fw" checked> 每句後留時間跟讀</label><label><input type="checkbox" id="fs"> 慢速</label></div>
   <div class="prose en" id="ft" lang="en">${P2.map(x=>`<p>${x.map(s=>`<span class="sn" data-s="${c++}">${en(s)}</span>`).join(' ')}</p>`).join('')}</div>${key?'<h2>唸這一句，看看清不清楚</h2><p class="en" id="fc" lang="en"></p><div id="mic"></div><div id="res"></div>':''}`,r.t);
  const draw=()=>{$$('.sn').forEach((e,j)=>e.classList.toggle('cur',j===k));if(key){$('#fc').innerHTML=en(L[k]);$('#res').innerHTML=''}if(run)$('.sn.cur').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
  const halt=()=>{run=false;gen++;stopSay();if($('#fp'))$('#fp').innerHTML=I.play+'繼續'};
  const loop=async()=>{const g=++gen,live=()=>run&&g===gen&&$('#ft');while(live()){draw();const slow=$('#fs').checked?.72:1;await sayOne(L[k],0,slow);if(!live())return;if($('#fw').checked){$('#fp').innerHTML='輪到你唸，按這裡暫停';await new Promise(z=>setTimeout(z,900+L[k].length*75/slow));if(!live())return;$('#fp').innerHTML='暫停'}else{await new Promise(z=>setTimeout(z,350));if(!live())return}
      if(k===L.length-1){halt();k=0;draw();logAnswer('speak',true);if(key)markDone(key,100,'speak');$('#fp').innerHTML=I.play+'再來一次';toast('整篇跟讀完成');return}k++}};
  $('#fp').onclick=()=>{if(run)return halt();if(noVoice())return;run=true;stopSay();$('#fp').innerHTML='暫停';loop()};
  const jump=d=>{k=(k+d+L.length)%L.length;if(run){gen++;stopSay();$('#fp').innerHTML='暫停';loop()}else{draw();say(L[k],$('#fs').checked?.72:1)}};$('#f1').onclick=()=>jump(-1);$('#f2').onclick=()=>jump(1);draw();onLeave(()=>{run=false;gen++});
  if(!key)return; // 自己貼的文章不做語音辨識，聲音不會傳出去
  micBox($('#mic'),alts=>{const b=alts.map(t=>[compare(L[k],t),t]).sort((x,y)=>y[0].pct-x[0].pct)[0];$('#res').innerHTML=`<div class="fb ${b[0].pct>=75?'':'no'}" role="status"><p><b>${b[0].pct>=75?'說得很清楚':'再試一次，或繼續下一句'}</b>，辨識相符 ${b[0].pct}%</p><p class="diff">${b[0].html}</p></div>`});
  $('#mic').addEventListener('click',e=>{if(run&&e.target.closest('button'))halt()},true)}

/* ============ 弱點分析 ============ */
const SMIN=5; // 至少答過幾題才拿來比較
const SKILL={tS:['連載故事',()=>{const s=storyNow();go(s?`#/story/${s.s}${s.open?'/'+s.e:''}`:'#/story')}],tR:['救場句',()=>startSet('rescue')],tL:['學術講座',()=>go('#/listen/lecture/'+pickLec(level()))],tq:['詞性變化',()=>startSet('family')],tu:['句子改寫',()=>startSet('rewrite')],tm:['文章聽力填空',()=>go('#/listen/fill/'+pickNext(READINGS,'d',level()))],tj:['連音與弱讀',()=>startSet('link')],tn:['單字重音',()=>startSet('stress')],tb:['選擇對話',()=>go('#/speak/choose/'+pickNext(CHOICE,'b',level()))],tf:['易混淆字',()=>startSet('conf')],te:['中式英文改錯',()=>startSet('err')],tl:['聽力對話',()=>go('#/listen/dialog/'+pickNext(DIALOGS,'l',level()))],ta:['應答問題',()=>startReply()],td:['句子聽寫',()=>startSent('dict',level())],tr:['閱讀',()=>go('#/read/'+pickNext(READINGS,'r',level()))],tp:['多益句子填空',()=>startFill()],tc:['多益段落填空',()=>go('#/cloze/'+pickNext(PART6,'c',4))],to:['句子重組',()=>startSent('order',level())],tz:['中翻英',()=>startSent('trans',level())],tk:['商務搭配詞',()=>startCollo()],th:['片語動詞',()=>startSet('phrasal')],ts:['同義字替換',()=>startSet('syn')],ti:['不規則動詞',()=>startSet('irreg')],tx:['圖表聽力',()=>go('#/listen/graph/'+pickNext(CHARTS,'x',4))],
  vz:['看英文選中文',()=>startMode('zh')],ve:['看中文選英文',()=>startMode('en')],va:['聽發音選意思',()=>startMode('ear')],vs:['看中文拼單字',()=>startMode('spell')]};
/* 同一個文法重點：課文題目加上考同一重點的多益填空 */
function startTopic(i){const qs=[...GRAMMAR[i].q,...PART5.filter((_,k)=>P5TOPIC[k]===i)];session({title:GRAMMAR[i].t,home:'#/weak',kind:'grammar',items:sample(qs,10).map(q=>fillItem(q))})}
/* 某一種單字題型：從學過的字出題，錯越多的字越容易出現 */
function startMode(m){const d=Object.entries(S.w).filter(([w,r])=>r[0]&&IDX.has(w)).sort((a,b)=>b[1][3]-a[1][3]).slice(0,40).map(([w])=>IDX.get(w));if(!d.length){toast('先學幾個單字，再來練這一項');return}session({title:SKILL[VKEY[m]][0],home:'#/weak',kind:'vocab',items:sample(d,12).map(i=>W(m,i,DB.W[i][6]))})}
const rates=()=>[...GRAMMAR.map((g,i)=>({k:'g'+i,name:g.t,g:i})),...Object.entries(SKILL).map(([k,[name]])=>({k,name}))].map(x=>({...x,...statOf(x.k)}));
/* 首頁的 7 天回顧：沒有練習紀錄時不顯示 */
function weekBox(){const t=today(),sum=o=>{const r={d:0,a:0,c:0,w:0};for(let i=0;i<7;i++){const l=dayAll(t-o-i);if(l.a)r.d++;r.a+=l.a;r.c+=l.c;r.w+=l.k.new||0}return r},x=sum(0),y=sum(7);if(!x.a)return '';
  const w=rates().filter(r=>r.n>=SMIN&&r.p<80).sort((a,b)=>a.p-b.p||b.n-a.n)[0],diff=x.a-y.a;
  return `<h2>這 7 天</h2><dl class="facts"><div><dt>練習</dt><dd>${x.d} 天</dd></div><div><dt>新單字</dt><dd>${x.w}</dd></div><div><dt>作答題數</dt><dd>${x.a}</dd></div><div><dt>答對率</dt><dd>${Math.round(100*x.c/x.a)}%</dd></div></dl>${y.a?`<p class="muted">${diff>0?`比前 7 天多做 ${diff} 題。`:diff<0?`比前 7 天少做 ${-diff} 題。`:'和前 7 天一樣多。'}</p>`:''}${w?`<p>目前最弱的是<b>${esc(w.name)}</b>，答對率 ${w.p}%。</p><a class="btn" href="#/weak">加強弱點</a>`:''}`}
function weakPage(){
  const all=rates();
  const low=(a,b)=>a.p-b.p||b.n-a.n,L=all.filter(x=>x.n>=SMIN).sort(low),few=all.filter(x=>x.n&&x.n<SMIN).length,top=L.filter(x=>x.p<80).slice(0,3);
  /* 各程度單字：用單字紀錄累計；按「早就會了」的字沒有真的作答，不算 */
  const lv=[1,2,3,4,5].map(l=>({l,name:LEVELS[l].n,r:0,n:0}));for(const [w,r] of Object.entries(S.w)){const i=IDX.get(w);if(i===undefined||(r[0]===5&&r[2]===1&&!r[3]))continue;const o=lv[DB.W[i][6]-1];o.r+=r[2];o.n+=r[2]+r[3]}
  const LV=lv.filter(o=>o.n>=SMIN).map(o=>({...o,p:Math.round(100*o.r/o.n)}));
  const row=x=>`<li><div class="nm">${x.g!==undefined?`<a href="#/grammar/${x.g}">${esc(x.name)}</a>`:esc(x.name)}<small>答對 ${x.r} / ${x.n} 題${x.p<60?'，<b>需要加強</b>':''}</small><div class="bar" aria-hidden="true"><i style="width:${x.p}%"></i></div></div><span class="pc">${x.p}%</span>${x.l?`<a class="btn" href="#/vocab/${x.l}" aria-label="前往${x.name}">前往</a>`:`<button class="btn" data-pr="${x.k}" aria-label="練習${esc(x.name)}">練習</button>`}</li>`;
  const sec=(t,a,note='')=>a.length?`<h2>${t}</h2>${note?`<p class="muted">${note}</p>`:''}<ul class="mt">${a.map(row).join('')}</ul>`:'';
  view(`<h1>弱點分析</h1><p class="lead">每一項看最近 20 題的答對率，進步後數字會跟著變。答過 ${SMIN} 題以上才會列出。</p>
   ${L.length?top.length?sec('先練這幾項',top):'<div class="fb"><p><b>目前沒有明顯的弱點</b></p><p>列出的項目答對率都在 80% 以上，可以試試更高的程度。</p></div>':`<div class="fb"><p><b>還沒有足夠的作答紀錄</b></p><p>做完一課文法或一組多益句子填空，這裡就會開始分析。</p></div><div class="row" style="margin-top:16px"><a class="btn main" href="#/grammar">練文法</a><button class="btn" data-pr="tp">多益句子填空</button></div>`}
   ${sec('文法重點',L.filter(x=>x.g!==undefined),'由低到高排列，包含多益句子與段落填空考的重點。點名稱可以重看那一課。')}
   ${sec('各種題型',L.filter(x=>x.k[0]==='t'))}${sec('單字題型',L.filter(x=>x.k[0]==='v'))}${sec('各程度單字',LV,'從開始使用到現在的累計答對率。')}
   ${weak().length?'<div class="row" style="margin-top:16px"><button class="btn" id="ww">練常錯的單字</button></div>':''}
   ${few?`<p class="muted" style="margin-top:22px">另外有 ${few} 項還不到 ${SMIN} 題，繼續練習就會出現。</p>`:''}`,'弱點分析');
  on('[data-pr]',e=>{const k=e.dataset.pr;k[0]==='g'?startTopic(+k.slice(1)):SKILL[k][1]()});if($('#ww'))$('#ww').onclick=startWeak}

/* 多益模擬 */
function mock(){view(`<h1>多益模擬練習</h1><p class="lead">縮小版的多益聽讀練習，約 44 題，限時 30 分鐘，每次隨機出題。題目為自行編寫，結果只看答對率，不能換算成正式多益分數。</p><ul class="lesson"><li>應答問題 8 題</li><li>對話與獨白 2 段，共 6 題</li><li>句子填空 16 題</li><li>段落填空 2 篇，共 8 題</li><li>短文閱讀 2 篇，共 6 到 8 題</li></ul>${Resume.box('m')}<button class="btn main" id="go">開始模擬</button><h2>分項練習</h2><p class="muted">不計時，每題作答後立刻看解說。</p><div class="row"><button class="btn" id="g5">句子填空 10 題</button><a class="btn" href="#/cloze">段落填空</a><a class="btn" href="#/listen/graph">圖表聽力</a><a class="btn" href="#/syn">同義字替換</a><a class="btn" href="#/collo">商務搭配詞</a><button class="btn" id="g2">應答問題 8 題</button><a class="btn" href="#/listen" data-l4>商務對話</a><a class="btn" href="#/read" data-l4>商務閱讀</a></div>${S.log&&S.mock?.length?`<h2>過去的結果</h2><table class="res"><tbody>${S.mock.slice(-8).reverse().map(m=>`<tr><td>${new Date(m.t).toLocaleDateString('zh-TW')}</td><td>聽力 ${m.l}%</td><td>閱讀 ${m.r}%</td><td>總計 ${m.a}%</td></tr>`).join('')}</tbody></table>`:''}`,'多益模擬');$('#go').onclick=()=>{if(Resume.get().m&&!confirm('上次的模擬還沒做完，要放棄並重新開始嗎？'))return;Resume.drop('m');runMock()};Resume.bind();$('#g5').onclick=startFill;$('#g2').onclick=startReply;on('[data-l4]',()=>{lvSel=4})}
function runMock(old){const pickQ=(A,n,f,k)=>old?old.q[k].map(i=>A[i]):sample(A.filter(f),n),any=()=>true,rs=pickQ(RESPONSES,8,any,0),ds=pickQ(DIALOGS,2,d=>d.l===4,1),p5=pickQ(PART5,16,any,2),p6=pickQ(PART6,2,any,3),rd=pickQ(READINGS,2,r=>r.l===4,4);
  const ids=[[RESPONSES,rs],[DIALOGS,ds],[PART5,p5],[PART6,p6],[READINGS,rd]].map(([A,x])=>x.map(y=>A.indexOf(y)));let keep=()=>{};const onPick=()=>keep();
  view(`<div class="top" style="position:sticky;top:0;background:var(--paper);padding:12px 0;z-index:5"><b>多益模擬</b><span id="clock" role="timer" style="margin-left:auto"></span><button class="btn main" id="sub">交卷</button></div><h2>第一部分：應答問題</h2><p class="muted">按播放聽問題，選出最合適的回答。</p><div id="s1"></div><h2>第二部分：對話與獨白</h2>${ds.map((d,k)=>`<div class="row" style="margin-top:18px"><button class="btn" data-d="${k}">${I.play}播放第 ${k+1} 段</button></div><div id="d${k}"></div>`).join('')}<h2>第三部分：句子填空</h2><div id="s3"></div><h2>第四部分：段落填空</h2>${p6.map((p,k)=>`<div class="block"><div class="prose en" id="cz${k}" lang="en">${clozeHtml(p,-1,true)}</div><div id="c${k}"></div></div>`).join('')}<h2>第五部分：閱讀</h2>${rd.map((r,k)=>`<div class="block"><div class="prose en">${r.b.map(p=>`<p>${esc(p)}</p>`).join('')}</div><div id="r${k}"></div></div>`).join('')}<div id="res"></div>`,'多益模擬');
  const f1=qform($('#s1'),rs.map(r=>{const [q,a,b,c]=r,x=['播放問題',[a,b,c],q];QKEY.set(x,QKEY.get(r));return x}),{kind:'mock',instant:false,oen:false,onPick});$$('#s1 [data-q]').forEach((b,j)=>$('.ask',b).innerHTML=`${j+1}. <button class="btn" data-say="${esc(rs[j][0])}">${I.play}播放問題</button>`);
  on('[data-d]',e=>say(ds[+e.dataset.d].d.map(x=>[x[0],x[1]])));const fd=ds.map((d,k)=>qform($('#d'+k),d.q,{kind:'mock',instant:false,onPick})),f3=qform($('#s3'),p5,{kind:'mock',instant:false,onPick}),fc=p6.map((p,k)=>qform($('#c'+k),p.q,{kind:'mock',instant:false,onPick,onShow:fillGap($('#cz'+k),p)})),fr=rd.map((r,k)=>qform($('#r'+k),r.q,{kind:'mock',instant:false,onPick}));
  const nd=ds.reduce((s,d)=>s+d.q.length,0),nr=rd.reduce((s,r)=>s+r.q.length,0);const nc=p6.reduce((s,p)=>s+p.q.length,0),nR=16+nc+nr,all=[f1,...fd,f3,...fc,...fr];let over=false;const end=Date.now()+(old?old.left:30*60e3);
  if(old)old.a.forEach((a,k)=>all[k]?.set(a));
  keep=()=>{if(!over&&all.some(f=>f.get().some(x=>x!=null)))Resume.put('m',{q:ids,a:all.map(f=>f.get()),left:Math.max(1000,end-Date.now())})};
  const fin=()=>{if(over)return;over=true;Resume.drop('m');clearInterval(iv);stopSay();const L=f1.submit()+fd.reduce((s,f)=>s+f.submit(),0),R=f3.submit()+fc.reduce((s,f)=>s+f.submit(),0)+fr.reduce((s,f)=>s+f.submit(),0),pl=Math.round(100*L/(8+nd)),pr=Math.round(100*R/nR),pa=Math.round(100*(L+R)/(8+nd+nR));(S.mock??=[]).push({t:Date.now(),l:pl,r:pr,a:pa});markDone('mock',pa,'mock');$('#sub').remove();$('#clock').textContent='已交卷';
    $('#res').innerHTML=`<div class="fb"><p><b>聽力答對 ${L} / ${8+nd}（${pl}%），閱讀答對 ${R} / ${nR}（${pr}%）</b></p><p>${pl<pr-10?'聽力比閱讀弱，建議多做句子聽寫和應答問題。':pr<pl-10?'閱讀比聽力弱，建議加強文法第四級和多益單字。':'兩邊程度相近，繼續均衡練習。'}往上捲可以看每一題的正解，選錯的題目已收進錯題本。</p></div><div class="next" style="justify-content:flex-start"><a class="btn main" href="#/weak">看弱點分析</a><a class="btn" href="#/home">今天的練習</a></div>`;$('#res').scrollIntoView()};
  const iv=setInterval(()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=$('#clock');if(!c)return clearInterval(iv);c.textContent=`剩 ${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)fin();else if(s%5===0)keep()},500);onLeave(()=>{clearInterval(iv);keep()});
  $('#sub').onclick=()=>{const n=all.reduce((s,f)=>s+f.left(),0);if(n&&!confirm(`還有 ${n} 題沒有作答，確定要交卷嗎？`))return;fin()};window.scrollTo(0,0)}

/* 程度檢測：逐級往上，低於標準就停 */
function place(){view(`<h1>程度檢測</h1><p class="lead">從簡單的單字和文法開始，答對夠多就往上一級，答不出來就停。不會的題目請按「不知道」，不要用猜的，結果才準。</p><button class="btn main" id="go">開始檢測</button>`,'程度檢測');$('#go').onclick=()=>stage(1,[]);
  const stage=(l,hist)=>{const ws=sample(stageIds(l).filter(i=>!(l>1&&DB.W[i][6]!==l)),6).map(i=>({h:`<div class="ruled ${DB.W[i][0].length>11?'long':''}">${esc(DB.W[i][0])}</div>`,o:[i,...distract(i,l)].map(g1),s:DB.W[i][0]}));const gs=sample(GRAMMAR.filter(g=>g.l===l).flatMap(g=>g.q),3).map(q=>({h:`<p class="ask en">${en(q[0])}</p>`,o:q[1],en:1}));const qs=[...ws,...gs];let k=0,r=0;
    const step=()=>{if(k===qs.length)return next();const q=qs[k],o=shuffle(q.o.map((t,j)=>[t,j]));view(`<div class="top"><button class="btn quiet" id="quit">離開</button><div class="bar"><i style="width:${100*k/qs.length}%"></i></div><span class="muted">第 ${l} 級，${k+1} / ${qs.length}</span></div><div class="q">${q.h}<div class="opts">${o.map(([t],j)=>`<button class="opt" data-k="${j}"><kbd>${j+1}</kbd><span class="${q.en?'en':''}">${esc(t)}</span></button>`).join('')}<button class="opt" data-k="x"><kbd>5</kbd><span>不知道</span></button></div></div>`,'程度檢測');$('#quit').onclick=()=>go('#/home');const bs=$$('.opt',main);const pick=b=>{if(b.dataset.k!=='x'&&o[+b.dataset.k][1]===0)r++;k++;step()};bs.forEach(b=>b.onclick=()=>pick(b));T.keys=e=>{const b=bs[+e.key-1];if(b){e.preventDefault();pick(b)}}};
    const next=()=>{T.keys=null;hist.push(r);if(r>=7&&l<5)return stage(l+1,hist);const rec=l,prev=S.place.at(-1);S.place=[...S.place,{t:today(),l:rec,h:[...hist]}].slice(-60);save();view(`<h1>${S.set.level===rec?`適合「${LEVELS[rec].n}」`:`建議從「${LEVELS[rec].n}」開始`}</h1>${prev?`<p><b>${placeDiff(prev,S.place.at(-1))}</b></p>`:''}<p class="lead">${LEVELS[rec].cefr}。這是用少量題目估計的起點，覺得太難或太簡單，隨時可以更換。</p><table class="res" style="max-width:460px"><tbody>${hist.map((h,j)=>`<tr><td>${LEVELS[j+1].n}</td><td>答對 ${h} / 9</td></tr>`).join('')}</tbody></table><div class="next" style="justify-content:flex-start"><button class="btn main" id="ok">${S.set.level===rec?'維持這個程度':'從這裡開始'}</button>${S.set.level&&S.set.level!==rec?'<a class="btn" href="#/home">先不更換</a>':''}<button class="btn" id="re">重新檢測</button></div>`,'檢測結果');$('#ok').onclick=()=>{S.set.level=rec;lvSel=null;save();go('#/home')};$('#re').onclick=place};step()}}

/* 我的紀錄 */
function me(){const ids=Object.values(S.w),ln=ids.filter(r=>r[0]).length,ms=ids.filter(r=>r[0]>=4).length;let a=0,c=0;allDays().forEach(d=>{const l=dayAll(d);a+=l.a;c+=l.c});const t=today(),wd=new Date().getDay();const start=t-wd-28;
  view(`<h1>我的紀錄</h1><dl class="facts"><div><dt>學過的單字</dt><dd>${ln}</dd></div><div><dt>熟練的單字</dt><dd>${ms}</dd></div><div><dt>作答題數</dt><dd>${a}</dd></div><div><dt>答對率</dt><dd>${a?Math.round(100*c/a)+'%':'尚無'}</dd></div><div><dt>連續練習</dt><dd>${streak()} 天</dd></div></dl><div class="row"><a class="btn" href="#/weak">看弱點分析</a><a class="btn" href="#/set">設定與備份</a></div>${placeTable()}
   <h2>最近五週</h2><div class="cal">${'日一二三四五六'.split('').map(d=>`<span class="muted">${d}</span>`).join('')}${Array.from({length:35},(_,k)=>{const d=start+k,dt=new Date(d*864e5),n=dayAll(d).a;return d>t?'<span></span>':`<div class="${n?'on':''}" title="${dt.getUTCMonth()+1}/${dt.getUTCDate()}：${n} 題">${dt.getUTCDate()}</div>`}).join('')}</div>
   <div class="next" style="justify-content:flex-start"><a class="btn quiet" href="#/place">重新檢測程度</a></div>`,'我的紀錄')}

/* 設定與備份 */
function settings(){
  view(`${back('#/me','我的紀錄')}<h1>設定與備份</h1><h2>畫面</h2><div class="set"><label for="th">顏色</label><select id="th">${[['auto','跟隨裝置設定'],['light','淺色'],['dark','深色']].map(([v,n])=>`<option value="${v}" ${v===S.set.theme?'selected':''}>${n}</option>`).join('')}</select><label for="sz">字體大小</label><select id="sz">${[[1,'標準'],[2,'大'],[3,'特大']].map(([v,n])=>`<option value="${v}" ${v===S.set.size?'selected':''}>${n}</option>`).join('')}</select></div>
   <h2>設定</h2><div class="set"><label for="lv">我的程度</label><select id="lv">${[1,2,3,4,5].map(l=>`<option value="${l}" ${l===level()?'selected':''}>${LEVELS[l].n}</option>`).join('')}</select><label for="dl">每次學幾個新字</label><select id="dl">${[5,10,15,20].map(n=>`<option ${n===S.set.daily?'selected':''}>${n}</option>`).join('')}</select><label for="gl">每日單字目標</label><select id="gl">${[5,10,15,20,30,50].map(n=>`<option value="${n}" ${n===goal()?'selected':''}>${n} 個新字</option>`).join('')}</select><label for="vo">朗讀語音</label><select id="vo"><option value="">自動選擇</option>${VOICES.map(v=>`<option ${v.name===S.set.voice?'selected':''} value="${esc(v.name)}">${esc(v.name)}（${v.lang}）</option>`).join('')}</select><label for="ac">口音</label><select id="ac">${accOpts()}</select><label for="ra">朗讀速度</label><select id="ra">${[[.7,'慢'],[.8,'稍慢'],[.9,'標準'],[1,'接近母語者'],[1.15,'快']].map(([v,n])=>`<option value="${v}" ${v===S.set.rate?'selected':''}>${n}</option>`).join('')}</select><span></span><button class="btn" data-say="Hello! Let's learn English together." style="width:fit-content">${I.play}試聽</button></div>
   ${standalone?'':`<h2>加到手機主畫面</h2><p class="muted">${IOS?'用 Safari 開啟，按分享按鈕，選「加入主畫面」。':'在 Chrome 選單選「加到主畫面」或「安裝應用程式」。'}之後從圖示開啟，沒有網路也能練習。${IOS?'加到主畫面後會有自己的一份進度，如果已經開始練習，請先匯出再到主畫面版匯入。':''}</p>`}
   <h2>每日提醒</h2><p class="muted">把提醒加進手機行事曆，每天固定時間通知你，活動裡附有開啟連結。要改時間或停用，先到行事曆刪除「練習英文」這個活動。</p><div class="row"><label for="rt">提醒時間</label><select id="rt" style="width:auto">${Array.from({length:36},(_,i)=>{const m=360+i*30,h=String(m/60|0).padStart(2,'0'),n=m%60?'30':'00';return `<option value="${h+n}" ${h+n===S.set.remind?'selected':''}>${h}:${n}</option>`}).join('')}</select></div><div class="row" style="margin-top:12px"><a class="btn" id="ri" target="_blank" rel="noopener">加入 iPhone 行事曆</a><a class="btn" id="rg" target="_blank" rel="noopener noreferrer">加入 Google 日曆</a></div>
   ${Sync.box()}
   <h2>備份</h2><p class="muted">進度存在這個瀏覽器裡，清除瀏覽資料會一併刪除。建議定期匯出，換裝置時再匯入。${Sync.enabled()?'':'手機和電腦的進度各自獨立，不會自動同步。'}</p><div class="row"><button class="btn" id="ex">匯出進度</button><button class="btn" id="im">匯入進度</button><input type="file" id="fi" accept="application/json" hidden><button class="btn quiet" id="rs">清除所有進度</button></div>
   <h2>資料來源</h2><p class="small muted">單字釋義與音標：ECDICT（MIT 授權），經 OpenCC 轉為繁體並部分改寫。多益與常用字表：TOEIC Service List 1.2、New General Service List 1.2，Browne, C.、Culligan, B.、Phillips, J.（CC BY-SA 4.0）。部分例句：Tatoeba 貢獻者（CC BY 2.0），經 manythings.org 整理。字庫依字頻與考試標記分級，不是官方公布的字表。TOEIC 與 TOEFL 為 ETS 的註冊商標，本程式與 ETS 無關。詳見資料夾內的「說明.md」。</p>`,'設定與備份');
  const rm=()=>{const t=S.set.remind,d=new Date(Date.now()+864e5).toLocaleDateString('sv').replace(/-/g,''),e=t.slice(0,2)+(t.slice(2)==='30'?'45':'15');$('#ri').href=`remind/${t}.ics`;$('#rg').href='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:'練習英文',details:'開啟英文自學簿：https://howardsec.github.io/english-notebook/',dates:`${d}T${t}00/${d}T${e}00`,recur:'RRULE:FREQ=DAILY'})};rm();$('#rt').onchange=e=>{S.set.remind=e.target.value;save();rm()};$('#gl').onchange=e=>{S.set.goal=+e.target.value;save();toast('每日目標已更新')};
  $('#th').onchange=e=>{S.set.theme=e.target.value;save();applyLook(S.set)};$('#sz').onchange=e=>{S.set.size=+e.target.value;save();applyLook(S.set)};
  Sync.bind();$('#lv').onchange=e=>{S.set.level=+e.target.value;lvSel=null;save();drawNav('set')};$('#dl').onchange=e=>{S.set.daily=+e.target.value;save()};$('#vo').onchange=e=>{S.set.voice=e.target.value;if(e.target.value){S.set.accent='auto';$('#ac').value='auto'}save()};$('#ac').onchange=e=>{setAccent(e.target.value);if(!S.set.voice)$('#vo').value=''};$('#ra').onchange=e=>{S.set.rate=+e.target.value;save()};
  $('#ex').onclick=async()=>{const n=`英文自學簿進度-${new Date().toLocaleDateString('sv')}.json`,b=JSON.stringify(S);if(standalone||IOS){try{const f=new File([b],n,{type:'application/json'});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}}
    const u=URL.createObjectURL(new Blob([b],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download=n;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
  $('#im').onclick=()=>$('#fi').click();$('#fi').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>5e6)throw 0;const o=importProgress(JSON.parse(await f.text()));if(!o)throw 0;if(!confirm('匯入後會取代目前的進度，確定嗎？'))return;S=o;Resume.drop();save();applyLook(S.set);toast('進度已匯入');route()}catch(x){toast('這個檔案不是匯出的進度檔')}e.target.value=''};
  $('#rs').onclick=()=>{if(confirm('確定要清除所有進度嗎？口說錄音和貼上的文章也會一起刪除，清除後無法復原。建議先匯出備份（錄音和文章不在匯出檔裡）。'+(Sync.enabled()?'這台裝置會停用同步，雲端的進度不會刪除。':''))){Sync.off();S=blank();Resume.drop();Docs.clear();Voice.clear();save();applyLook(S.set);toast('進度已清除');go('#/home')}}}

/* ============ 路由與全域事件 ============ */
const HOMEOF={doc:'read',play:'vocab',roots:'vocab',cloze:'mock',collo:'extra',phrasal:'extra',syn:'extra',irreg:'extra',conf:'extra',err:'extra',family:'extra',stress:'extra',sprint:'extra',match:'extra'}; // 這些頁面在選單上算哪一項
function route(){leave.forEach(f=>f());leave=[];stopSay();T.keys=null;hidePop();const[k,...a]=(location.hash.replace(/^#\/?/,'')||'home').split('/');const f=Object.hasOwn(P,k)?P[k]:P.home;drawNav(Object.hasOwn(HOMEOF,k)?HOMEOF[k]:k in P?k:'home');f(...a);window.scrollTo(0,0)}
function hidePop(){$('#pop').hidden=true}
addEventListener('hashchange',route);
document.addEventListener('click',e=>{const q=e.target.closest('a[href^="#go-"]')?.getAttribute('href');if(q&&GO[q]){e.preventDefault();GO[q]();return}
  const h=e.target.closest('a[href^="#/"]');if(h&&h.getAttribute('href')===location.hash){e.preventDefault();route();return} // 練習不會改網址，回到同一頁時要重畫
  const dg=e.target.closest('[data-dlg]');if(dg){say((dg.dataset.dlg[0]==='x'?CHARTS[+dg.dataset.dlg.slice(1)]:DIALOGS[+dg.dataset.dlg]).d.map(x=>[x[0],x[1]]),'slow' in dg.dataset?.72:1);return}
  const s=e.target.closest('[data-say]');if(s){e.preventDefault();('own' in s.dataset?sayOwn:say)(s.dataset.say,'slow' in s.dataset?.72:1);return}
  const ad=e.target.closest('[data-add]');if(ad){addReview(+ad.dataset.add);ad.disabled=true;ad.textContent='已在複習';return}
  const w=e.target.closest('.w');const wb=e.target.closest('button');if(w&&(!wb||wb===w)){const t=w.textContent,i=find(t),p=$('#pop');p.innerHTML=i===undefined?`<b>${esc(t)}</b> ${sayBtn(t,'播放',1)}<p class="muted">字庫裡沒有這個字，可能是人名或專有名詞。</p>${document.body.classList.contains('busy')||!MWORD.test(t)?'':mineAt(t)>=0?`<p>${esc(S.mine[mineAt(t)][1])}</p>`:`<a class="btn quiet" href="#/my/${encodeURIComponent(t)}">加到我的單字本</a>`}`:`<b>${esc(DB.W[i][0])}</b> ${sayBtn(DB.W[i][0])}<p>${esc(DB.W[i][2])}</p>${parts(DB.W[i][0])}${FAM.has(DB.W[i][0])&&!document.body.classList.contains('busy')&&location.hash!=='#/roots/'+FAM.get(DB.W[i][0])?`<p><a href="#/roots/${FAM.get(DB.W[i][0])}">看 ${esc(ROOTS[FAM.get(DB.W[i][0])].r)} 心智圖</a></p>`:''}<button class="btn quiet" data-add="${i}" ${boxOf(i)?'disabled':''}>${boxOf(i)?'已在複習':'加入複習'}</button>`;p.hidden=false;const r=w.getBoundingClientRect();p.style.left=Math.max(8,Math.min(r.left+scrollX,scrollX+innerWidth-302))+'px';p.style.top=r.bottom+scrollY+8+'px';return}
  if(!e.target.closest('#pop'))hidePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePop();if(T.keys&&/^[1-5]$/.test(e.key)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.metaKey&&!e.ctrlKey&&!e.altKey)T.keys(e)});
route();
/* 離線使用與加到主畫面 */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('新內容已下載，下次開啟就會更新')})}
navigator.storage?.persist?.().catch?.(()=>{});
