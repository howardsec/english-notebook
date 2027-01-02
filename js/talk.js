/* 問答批改、限時開口、整句複習、AI 對話練習包。畫面函式在 app.js 載入後才會執行 */

/* ---------- 整句複習：[英文, 提示, 種類, 等級 1-7, 下次日期, 答對, 答錯]。種類 z 看中文、f 看寫錯的句子 ---------- */
const sentAt=e=>{const k=plain(e);return S.sent.findIndex(x=>plain(x[0])===k)};
const sentDue=()=>{const t=today();return S.sent.filter(x=>x[4]<=t).sort((a,b)=>a[4]-b[4])};
function addSent(e,cue,kind){e=oneLine(e,300);cue=oneLine(cue,300);if(!SENT.test(e)||!cue)return 'bad';if(sentAt(e)>=0)return 'dup';if(S.sent.length>=SMAX)return 'full';S.sent.unshift([e,cue,kind,1,today(),0,0]);save();return 'ok'}
const SAYS={ok:'已加入整句複習',dup:'這句已經在整句複習裡',full:`最多 ${SMAX} 句，請先刪除不需要的`,bad:'這句無法加入，請確認是完整的英文句子'};
function gradeSent(x,ok){const t=today();if(ok&&x[4]<=t){x[3]=Math.min(7,x[3]+1);x[4]=t+GAP[x[3]]}else if(!ok){x[3]=1;x[4]=t+1}x[ok?5:6]++;save()}
const sItem=x=>({t:'sent',x,ref:['e',x[0]],on:ok=>gradeSent(x,ok),sum:`<span class="en">${esc(x[0])}</span>`,snd:x[0],own:1});
function sentBox(box,it,done){const [a,cue,k]=it.x;
  box.innerHTML=`<p class="ask">${k==='f'?'這句要怎麼說才對？':'用英文說出整句。'}</p><div class="ex"><p class="${k==='f'?'en':''}" ${k==='f'?'lang="en"':''}>${esc(cue)}</p></div><form><textarea id="sx" lang="en" rows="2" aria-label="輸入整句英文" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><div id="dm"></div><div class="next"><button type="button" class="btn quiet" id="idk">想不起來，看答案</button><button class="btn main">檢查</button></div></form>`;
  const f=$('form',box),ta=$('#sx'),model=`<p><span class="en" lang="en">${en(a)}</span> ${sayBtn(a,'播放',1)}</p>`,end=()=>{ta.disabled=true;$('#dm').remove();$('.next',f).remove()};
  dictBox($('#dm'),t=>{ta.value=t});if(!IOS)ta.focus({preventScroll:true});
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();f.requestSubmit()}};
  $('#idk').onclick=()=>{end();add(box,fb(false,model));sayOwn(a);done(false)};
  f.onsubmit=e=>{e.preventDefault();if(!ta.value.trim()){toast('先說出或寫下這個句子');return}const v=ta.value,c=compare(a,v);end();
    if(plain(a)===plain(v)||c.exact){add(box,fb(true,model));sayOwn(a);return done(true)}
    add(box,`<div class="fb mid"><p><b>和原本的句子不同</b></p>${model}<p class="diff">${c.html}</p><p class="small">畫線的是漏掉或寫得不一樣的字。意思和文法都對的話，可以算對。</p></div><div class="next" id="self"><button class="btn" data-s="0">要再練</button><button class="btn main" data-s="1">我說的也對</button></div>`);
    $$('[data-s]',box).forEach(b=>b.onclick=()=>{$('#self').remove();done(b.dataset.s==='1',{auto:true})});$('#self').scrollIntoView({block:'nearest'})}}
function startSents(all){const d=all?sample(S.sent,10):sentDue().slice(0,15);if(!d.length){toast('目前沒有要複習的句子');return}
  session({title:'整句複習',home:'#/sent',kind:'sent',items:d.map(sItem),onEnd:!all&&sentDue().length>d.length?{n:'繼續複習',f:()=>startSents()}:null})}
/* 挑適合程度的例句：長度適中，優先選字都學過的 */
function freshSents(n){const l=level(),max=[0,7,9,11,12,14][l],have=new Set(S.sent.map(x=>plain(x[0]))),c=pool(l).filter(x=>{const w=x[0].split(' ').length;return w>3&&w<=max&&!/["“]|[.!?] /.test(x[0])&&SENT.test(x[0])&&!have.has(plain(x[0]))});
  const known=x=>(x[0].match(/[A-Za-z']+/g)||[]).some(w=>{const i=find(w);return i!==undefined&&DB.W[i][6]===l&&boxOf(i)});const a=shuffle(c.filter(known)),b=shuffle(c.filter(x=>!known(x)));return [...a,...b].slice(0,n)}
function sentPage(){const d=sentDue().length,t=today();
  view(`<h1>整句複習</h1><p class="lead">看中文說出整句英文，練到不用想就能開口。記得越牢，隔越久才再考你；忘了就隔天再練。</p>
   <div class="row"><button class="btn main" id="sg" ${d?'':'disabled'}>${d?`複習 ${Math.min(15,d)} 句`:'今天沒有到期的句子'}</button><button class="btn" id="sn">加入 5 句適合我的例句</button>${S.sent.length&&!d?'<button class="btn" id="sa">先隨機練 10 句</button>':''}</div>
   <p class="small muted" style="margin-top:12px">問答批改、救場句和 AI 對話糾正的句子，也可以加到這裡。</p>
   <h2>自己加入句子</h2><form id="sf" class="set mform"><label for="se">英文句子</label><input type="text" id="se" lang="en" maxlength="300" autocomplete="off"><label for="sz">中文意思</label><input type="text" id="sz" maxlength="300" autocomplete="off"><span></span><button class="btn" style="width:fit-content">加入</button></form>
   <h2>句子（${S.sent.length}）</h2>${S.sent.length?`<ul class="list co">${S.sent.slice(0,200).map((x,i)=>`<li>${sayBtn(x[0],'播放',1)}<div><p class="en" lang="en">${en(x[0])}</p><p class="muted small">${x[2]==='f'?'原本寫成：':''}${esc(x[1])}</p><p class="small muted">${x[3]>=4?'熟練':'學習中'}，${x[4]<=t?'今天複習':x[4]===t+1?'明天複習':`${x[4]-t} 天後複習`}</p><button class="btn quiet" data-sd="${i}">刪除</button></div></li>`).join('')}</ul>`:'<p class="muted">還沒有句子。按上面的「加入 5 句適合我的例句」就能開始。</p>'}`,'整句複習');
  $('#sg').onclick=()=>startSents();if($('#sa'))$('#sa').onclick=()=>startSents(true);
  $('#sn').onclick=()=>{const L=freshSents(5);L.forEach(x=>addSent(x[0],x[1],'z'));toast(L.length?`已加入 ${L.length} 句，現在就能練`:'這個程度的例句都加入了');route()};
  $('#sf').onsubmit=e=>{e.preventDefault();const r=addSent($('#se').value,$('#sz').value,'z');toast(r==='bad'&&!$('#sz').value.trim()?'請填上中文意思':SAYS[r]);if(r==='ok')route()};
  on('[data-sd]',e=>{const x=S.sent[+e.dataset.sd];if(!x||!confirm(`要刪除「${x[0]}」嗎？`))return;S.sent.splice(+e.dataset.sd,1);save();route()})}

/* ---------- 較長的語音輸入：停頓後自動接著聽，直到時間到或按下說完了 ---------- */
function hear(sec,{end,fail}){const all=[],t0=Date.now();let live=true,over=false,on=false,r=null,lim;
  const finish=()=>{if(over)return;over=true;live=false;clearTimeout(lim);end(all.join(' ').replace(/\s+/g,' ').trim(),(Date.now()-t0)/1000)};
  const bad=m=>{if(over)return;over=true;live=false;clearTimeout(lim);fail(m)};
  const start=()=>{r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;r.continuous=!/Android/.test(navigator.userAgent);
    r.onresult=e=>{for(let i=e.resultIndex||0;i<e.results.length;i++)if(e.results[i].isFinal!==false){const t=e.results[i][0].transcript.trim();if(t&&t!==all.at(-1))all.push(t)}};
    r.onerror=e=>{if(!/^(no-speech|aborted)$/.test(e.error)&&!(all.length&&e.error==='network'))bad(srErr(e.error))};
    r.onend=()=>{on=false;if(live&&Date.now()-t0<sec*1000-1500)setTimeout(()=>{if(live)start()},120);else finish()};
    try{r.start();on=true}catch(e){bad('語音辨識無法啟動，請再試一次。')}};
  const stop=()=>{if(over)return;live=false;if(!on)return finish();try{r.stop()}catch(e){}setTimeout(finish,1500)};
  lim=setTimeout(stop,sec*1000);start();
  return {stop,abort(){over=true;live=false;clearTimeout(lim);try{r.abort()}catch(e){}}}}
/* 用說的填入文字 */
const PRIV='語音辨識由瀏覽器處理，Chrome 會把聲音傳到 Google。';
function dictBox(el,put){if(!SR){el.innerHTML='<p class="small muted">這個瀏覽器沒有語音辨識。想用說的，可以按手機鍵盤上的麥克風輸入。</p>';return}
  el.innerHTML=`<div class="row"><button type="button" class="btn" id="dk">${I.mic}用說的</button></div><p class="small muted" id="ds" role="status">${PRIV}</p>`;let h=null;const b=$('#dk',el),s=$('#ds',el);
  const off=()=>{h=null;b.classList.remove('rec');b.innerHTML=I.mic+'用說的'};
  b.onclick=()=>{if(h){h.stop();s.textContent='整理中…';return}stopSay();b.classList.add('rec');b.innerHTML=I.mic+'說完了';s.textContent='正在聽，說完請按「說完了」。';
    h=hear(60,{end:t=>{if(!el.isConnected)return;off();s.textContent=t?'可以先修改辨識錯的字，再按檢查。':'沒有聽到聲音，請再說一次。';if(t)put(t)},fail:m=>{if(!el.isConnected)return;off();s.textContent=m}})};
  onLeave(()=>h?.abort())}

/* ---------- 批改結果 ---------- */
const copyText=async(s,ok)=>{try{await navigator.clipboard.writeText(s);toast(ok);return true}catch(e){toast('無法自動複製，請手動選取文字複製');return false}};
const pretty=(s,voice)=>voice?Mend.cap(s.trim())+(/[.!?]$/.test(s.trim())?'':Mend.isQ(s.trim())?'?':'.'):s.trim();
/* 一段話拆成一句一句，只收有改過的句子；對不起來時整段收 */
function pairsOf(a,b,voice){const A=sentences(pretty(a,voice)),B=sentences(b);const L=A.length===B.length?A.map((x,i)=>[x,B[i]]):[[a,b]];return L.filter(([x,y])=>plain(x)!==plain(y)&&y.length<=300)}
const edList=L=>`<ul class="edits">${L.map(e=>`<li><p class="en" lang="en"><s>${esc(e.from)}</s> <span aria-hidden="true">→</span> <b>${e.to?esc(e.to):'刪除'}</b></p><p>${esc(e.why)}</p>${e.note?`<p class="small muted" lang="en">${esc(e.note)}</p>`:''}</li>`).join('')}</ul>`;
/* 在 el 裡顯示批改結果。回傳規則找到的錯誤數 */
function showMend(el,text,{voice,past,min=0}={}){const src=pretty(text,voice),r=Mend.run(text,{voice,past}),n=(text.match(/[A-Za-z][A-Za-z'’-]*/g)||[]).length,tips=[...r.tips];
  if(min&&n<min&&!r.tips.length)tips.push(`這次寫了 ${n} 個字。再加一個原因（because …）或例子（for example, …），對話會更容易接下去。`);
  const P=pairsOf(text,r.fixed,voice),ks=el.dataset.rec?[]:addSlips(r.edits,P);el.dataset.rec=1;
  el.innerHTML=`<div class="fb ${r.hard?'mid':''}" role="status"><p><b>${r.hard?`建議修改 ${r.hard} 個地方`:'沒有找到常見的錯誤'}</b></p>${r.edits.length?edList(r.edits):''}${slipHint(ks)}${ks.length?'<p class="small muted">有錯誤的句子會記到<a href="#/slip">個人弱點課</a>，只存在這台裝置，可以隨時刪除。</p>':''}${tips.map(t=>`<p>${esc(t)}</p>`).join('')}</div>
   ${r.hard?`<div class="ex"><p class="muted small">改好的句子，畫線的是改過的地方</p><p class="en diff" lang="en">${compare(r.fixed,src).html}</p><div class="row" style="margin-top:8px"><button type="button" class="btn quiet" data-own data-say="${esc(r.fixed)}">${I.play}聽一次</button>${P.length?`<button type="button" class="btn quiet" id="ks">加入整句複習</button>`:''}</div></div>`:''}
   <div id="lt"><button type="button" class="btn quiet" id="lb1">用線上文法檢查再看一次</button><p class="small muted">內建規則只認得常見的錯誤，不能代替老師。線上檢查會把這段文字傳到國外的 <a href="https://languagetool.org" target="_blank" rel="noopener noreferrer">LanguageTool</a>，請不要放入個人資料或公司機密。${r.fixed.length>2000?'文章較長，線上只會檢查前 2000 個字元。':''}</p></div>`;
  const keep=(b,L)=>{if(b)b.onclick=()=>{const k=L.map(([x,y])=>addSent(y,x,'f'));b.disabled=true;toast(k.includes('ok')?SAYS.ok:SAYS[k[0]])}};keep($('#ks',el),P);
  $('#lb1',el).onclick=async e=>{const b=e.currentTarget,box=$('#lt',el);b.disabled=true;b.textContent='檢查中…';const o=await Mend.online(r.fixed);if(!box.isConnected)return;
    if(o.error){b.disabled=false;b.textContent='再試一次線上檢查';toast(o.error);return}addSlips(o.edits.filter(e=>!ks.includes(slipOf(e.why)?.k)),pairsOf(text,o.fixed,voice));
    box.innerHTML=o.edits.length?`<div class="fb mid"><p><b>線上檢查另外找到 ${o.edits.length} 個地方</b></p>${edList(o.edits)}</div><div class="ex"><p class="en" lang="en">${esc(o.fixed)} ${sayBtn(o.fixed,'播放',1)}</p><button type="button" class="btn quiet" id="k2s">加入整句複習</button></div><p class="small muted">由 <a href="https://languagetool.org" target="_blank" rel="noopener noreferrer">LanguageTool</a> 檢查，建議不一定都對，請自己判斷。</p>`:`<div class="fb"><p><b>線上檢查沒有再找到錯誤</b></p></div><p class="small muted">由 <a href="https://languagetool.org" target="_blank" rel="noopener noreferrer">LanguageTool</a> 檢查。</p>`;keep($('#k2s',box),pairsOf(text,o.fixed,voice))};
  return r}
const aiPrompt=(L,l)=>`請擔任有耐心的英文老師，用繁體中文批改我的回答。我的程度約 ${LEVELS[l].cefr.replace('約 ','')}。\n每一題請提供：1. 修正後的句子 2. 每一處修改的原因 3. 母語者更自然的說法。\n最後整理出我最常犯的兩種錯誤，並各出一題讓我練習。\n\n${L.map((x,i)=>`${i+1}. ${x.q?'問題：'+x.q+'\n我的回答：':''}${x.a}`).join('\n\n')}`;

/* ---------- 問答批改 ---------- */
const askMin=l=>[0,4,8,12,15,18][l];
function askPage(a){
  if(a==='free')return askRun(null);const T0=/^\d+$/.test(a??'')?ASK[a]:null;if(T0)return askRun(T0,+a);
  view(`<h1>問答批改</h1><p class="lead">程式用英文問你問題，你用打字或說的回答。它會指出哪裡要改、為什麼，再給你參考回答。</p><div class="row" style="margin-bottom:8px"><a class="btn main" href="#/ask/${pickNext(ASK,'A',level())}">開始回答</a><a class="btn" href="#/ask/free">批改我自己寫的句子</a></div>${byLevel(ASK,x=>x.l,(x,i,own)=>`<li><a class="item" href="#/ask/${i}"><span>${esc(x.t)}<small>${own?'':LEVELS[x.l].n+'：'}${esc(x.d)}</small></span>${doneTag('A'+i)}</a></li>`)}`,'問答批改')}
function askRun(g,gi){const log=[];let i=0;
  const step=()=>{stopSay();const Q=g?.q[i],l=g?.l||level();let spoken='',tried=false;
    view(`${back('#/ask','問答批改')}<h1>${g?esc(g.t):'批改我自己寫的句子'}</h1>${Q?`<p class="muted">第 ${i+1} 題，共 ${g.q.length} 題</p><div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1" lang="en">${en(Q[0])}</p>${sayBtn(Q[0])}</div><details class="zhd"><summary>看中文</summary><p class="muted">${esc(Q[1])}</p></details></div><p>可以這樣開頭：<span class="en" lang="en">${esc(Q[2])}</span></p>`:'<p class="lead">寫下任何想說的話，一次一句到十句都可以。</p>'}
     <form id="af"><label class="nl" for="at">你的回答</label><textarea id="at" lang="en" rows="4" maxlength="2000" autocapitalize="sentences" autocomplete="off" spellcheck="false"></textarea><div id="dm" style="margin-top:10px"></div><div class="row"><button class="btn main" id="ck">檢查</button>${Q?'<button type="button" class="btn quiet" id="md">看參考回答</button>':''}</div></form>
     <div id="rs1"></div><div id="mo1" class="ex" hidden>${Q?`<p class="muted small">參考回答</p><p class="en" lang="en">${en(Q[3])} ${sayBtn(Q[3])}</p><p class="muted">${esc(Q[4])}</p><button type="button" class="btn quiet" id="km">加入整句複習</button>`:''}</div><div class="next" id="nx1" hidden><button class="btn main" id="nb">${Q&&i<g.q.length-1?'下一題':g?'看總結':'再寫一段'}</button></div>`,g?g.t:'批改我自己寫的句子');
    const ta=$('#at');dictBox($('#dm'),t=>{const v=ta.value.trim();ta.value=v?v+' '+pretty(t,true):pretty(t,true);spoken=ta.value});if(Q){say(Q[0]);
      $('#md').onclick=()=>{$('#mo1').hidden=false;$('#nx1').hidden=false;$('#mo1').scrollIntoView({block:'nearest'})};
      $('#km').onclick=e=>{const A=sentences(Q[3]),r=A.length>1&&Q[3].length>140?'bad':addSent(Q[3],Q[4],'z');e.target.disabled=true;toast(r==='bad'?'這段太長，先挑一句自己說說看':SAYS[r])}}
    $('#af').onsubmit=e=>{e.preventDefault();const v=ta.value.trim();if(!/[A-Za-z]{2}/.test(v)){toast('先用英文寫下或說出你的回答');return}
      const r=showMend($('#rs1'),v,{voice:spoken===ta.value,past:!!Q&&/\bdid\b/i.test(Q[0])&&!/how did/i.test(Q[0]),min:Q?askMin(l):0});
      if(!tried){tried=true;logAnswer('ask',!r.hard);log.push({q:Q?.[0],a:v,f:r.fixed,n:r.hard})}else Object.assign(log.at(-1),{a:v,f:r.fixed});
      $('#ck').textContent='改好了，再檢查';$('#nx1').hidden=false;if(Q)$('#mo1').hidden=false;if(!g)markDone('_',0,'ask');$('#rs1').scrollIntoView({block:'start',behavior:'instant'})};
    $('#nb').onclick=()=>{if(!g){return step()}i++;if(i<g.q.length)step();else end()};window.scrollTo(0,0)};
  const end=()=>{const ok=log.filter(x=>!x.n).length,ni=nextOf(ASK,gi),nx=ASK[ni];if(log.length)markDone('A'+gi,Math.round(100*ok/g.q.length),'ask');
    view(`${back('#/ask','問答批改')}<h1>${esc(g.t)}完成</h1><p class="lead">${log.length?`回答了 ${log.length} 題，其中 ${ok} 題沒有找到錯誤。`:'這次只看了參考回答。下次試著先說說看，說錯也沒關係。'}</p>${log.length?`<ul class="list">${log.map(x=>`<li style="padding:12px 4px"><p class="muted small en" lang="en">${esc(x.q)}</p><p class="en" lang="en" style="margin:4px 0">${esc(x.f)} ${sayBtn(x.f,'播放',1)}</p></li>`).join('')}</ul><div class="ex"><p>想要更完整的講解，可以把這次的回答貼到 ChatGPT、Claude 或 Gemini。貼上前，請先拿掉個人資料。</p><button class="btn" id="ca">複製給 AI 批改</button></div>`:''}<div class="next" style="justify-content:flex-start">${nextToday()}<button class="btn quiet" id="re">再練一次</button>${nx?`<a class="btn" href="#/ask/${ni}">下一個主題：${esc(nx.t)}</a>`:''}</div>`,g.t);
    if($('#ca'))$('#ca').onclick=()=>copyText(aiPrompt(log,g.l),'已複製，貼到你常用的 AI 工具即可');$('#re').onclick=route;window.scrollTo(0,0)};
  step()}

/* ---------- 限時開口：聽完問題，5 秒內開口，說滿 30 秒 ---------- */
const avg=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0;
const qkItem=(i,j)=>({t:'quick',i,j,ref:['k',i,j],redo:false,sum:`<span class="en">${esc(ASK[i].q[j][0])}</span>`,snd:ASK[i].q[j][0]});
function startQuick(l){const c=ASK.flatMap((g,i)=>g.l===l||g.l===l-1?g.q.map((_,j)=>[i,j,g.l===l]):[]);const a=shuffle(c.filter(x=>x[2])),b=shuffle(c.filter(x=>!x[2]));session({title:'限時開口',home:'#/speak/quick',kind:'speak',items:shuffle([...a.slice(0,b.length?4:5),...b.slice(0,1)]).map(x=>qkItem(x[0],x[1])),onEnd:{n:'再練 5 題',f:()=>startQuick(l)}})}
function quickTable(){const D=[...new Set(S.fast.map(x=>x[0]))].slice(-7).reverse();if(!D.length)return '';
  return `<h2>反應紀錄</h2><div class="tw"><table class="words fast"><thead><tr><th>日期</th><th>平均幾秒開口</th><th>平均說幾個字</th></tr></thead><tbody>${D.map(d=>{const L=S.fast.filter(x=>x[0]===d),w=L.filter(x=>x[2]);return `<tr><td>${new Date(d*864e5).toLocaleDateString('zh-TW',{month:'numeric',day:'numeric',timeZone:'UTC'})}</td><td>${avg(L.map(x=>x[1]/10)).toFixed(1)} 秒</td><td>${w.length?Math.round(avg(w.map(x=>x[2])))+' 字':'錄音'}</td></tr>`}).join('')}</tbody></table></div>`}
function quickBox(box,it,done){const g=ASK[it.i],[q,zh,st0,model,mz]=g.q[it.j];let iv,t0=0,h=null,rc=null,late=0,url=null,over=false;
  box.innerHTML=`<p class="muted">聽問題，5 秒內開口，想到什麼就說什麼。</p><div class="row"><button class="btn" id="qp">${I.play}再聽一次</button><button class="btn quiet" id="qt">看題目</button></div><div class="ex" id="qx" hidden><p class="en" lang="en">${en(q)}</p><p class="muted">${esc(zh)}</p></div><p class="clock" id="qc" role="timer" aria-live="off">先聽問題</p><div class="row" id="qb">${SR?`<button class="btn main" id="qs1">${I.mic}開始說</button>`:''}<button class="btn ${SR?'quiet':'main'}" id="qr">${I.mic}${SR?'改用錄音':'開始說（錄音）'}</button><button class="btn quiet" id="qk">跳過，看參考</button></div><p class="small muted" id="qm" role="status">${SR?PRIV+'不想傳送就改用錄音，錄音只留在這個畫面。':'這個瀏覽器沒有語音辨識，會改成錄音，說完自己對照。'}</p>`;
  const C=$('#qc'),tick=f=>{clearInterval(iv);f();iv=setInterval(()=>C.isConnected?f():clearInterval(iv),200)};
  const wait=()=>{if(t0||over)return;t0=Date.now();tick(()=>{const s=(Date.now()-t0)/1000;C.textContent=s<5?`${Math.ceil(5-s)} 秒內開口`:`已經 ${Math.floor(s)} 秒，先開口再說`;C.classList.toggle('red',s>=5)})};
  say(q,1,null,wait);const safe=setTimeout(wait,2500+q.length*110);$('#qp').onclick=()=>say(q,1,null,wait);$('#qt').onclick=()=>$('#qx').hidden=false;
  const clean=()=>{clearInterval(iv);clearTimeout(safe)};onLeave(()=>{over=true;clean();h?.abort();if(rc&&rc.state!=='inactive'){rc.onstop=()=>rc.stream.getTracks().forEach(t=>t.stop());rc.stop()}if(url)URL.revokeObjectURL(url)});
  const talking=stop=>{if(!t0)t0=Date.now();late=Math.max(0,(Date.now()-t0)/1000);stopSay();clearTimeout(safe);const s0=Date.now();tick(()=>{const r=Math.ceil(30-(Date.now()-s0)/1000);C.textContent=r>0?`正在聽，還有 ${r} 秒`:'時間到';C.classList.remove('red');if(r<=0){clearInterval(iv);stop()}});$('#qb').innerHTML=`<button class="btn main rec" id="qe">${I.mic}說完了</button>`;$('#qe').onclick=()=>{$('#qe').disabled=true;stop()};$('#qm').textContent='停頓沒關係，繼續說下去。'};
  const ref=`<div class="ex"><p class="en" lang="en">${en(q)}</p><p class="muted">${esc(zh)}</p></div><div class="ex"><p class="muted small">參考回答</p><p class="en" lang="en">${en(model)} ${sayBtn(model)}</p><p class="muted">${esc(mz)}</p></div>`;
  const shut=()=>{over=true;clean();C.remove();$('#qb').remove();$('#qm').remove();$('#qx').remove();$('#qp').parentNode.remove()};
  const keep=w=>{S.fast.push([today(),Math.min(600,Math.round(late*10)),Math.min(999,w),g.l]);S.fast=S.fast.slice(-FMAX);save()};
  const react=()=>late<=5?`${late.toFixed(1)} 秒就開口，反應很快。`:`${late.toFixed(1)} 秒後開口。下次先說 Let me think 墊著，再繼續。`;
  const self=()=>{add(box,`<div class="next" id="self"><button class="btn" data-s="0">要再練</button><button class="btn main" data-s="1">說得出來</button></div>`);$$('[data-s]',box).forEach(b=>b.onclick=()=>{$('#self').remove();done(b.dataset.s==='1',{auto:true})})};
  const text=t=>{if(!box.isConnected)return;if(!t){clearInterval(iv);t0=Date.now();$('#qm').textContent='沒有聽到聲音，請再說一次，或改用錄音。';C.textContent='再試一次';$('#qb').innerHTML=`<button class="btn main" id="qs1">${I.mic}開始說</button><button class="btn quiet" id="qr">${I.mic}改用錄音</button><button class="btn quiet" id="qk">跳過，看參考</button>`;return bind()}
    shut();const n=t.split(' ').length,min=askMin(g.l),ok=n>=min;keep(n);add(box,`<div class="fb ${ok?'':'mid'}" role="status"><p><b>${ok?'說得不錯':'再多說一點'}</b></p><p>${react()}說了 ${n} 個字${ok?'':`，這個程度建議至少 ${min} 個字`}。</p></div><p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(t,true))}</p><div id="qz"></div>${ref}`);showMend($('#qz'),t,{voice:true});done(ok)};
  const record=async()=>{if(!navigator.mediaDevices||!window.MediaRecorder){$('#qm').textContent='這個瀏覽器不支援錄音，直接大聲說出來，再看參考回答。';return}let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){if($('#qm'))$('#qm').textContent='無法使用麥克風。請允許瀏覽器使用麥克風後再試。';return}
    if(!box.isConnected||over){s.getTracks().forEach(t=>t.stop());return}const ch=[];rc=new MediaRecorder(s);rc.ondataavailable=e=>ch.push(e.data);rc.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(!box.isConnected)return;url=URL.createObjectURL(new Blob(ch,{type:rc.mimeType}));shut();keep(0);add(box,`<div class="fb"><p><b>錄好了</b></p><p>${react()}</p><audio controls src="${url}" style="width:100%"></audio><p class="small">對照參考回答，想想有沒有漏掉重點。</p></div>${ref}`);self()};rc.start();talking(()=>{if(rc.state!=='inactive')rc.stop()})};
  const bind=()=>{if($('#qs1'))$('#qs1').onclick=()=>{h=hear(32,{end:text,fail:m=>{if(!box.isConnected)return;text('');$('#qm').textContent=m}});talking(()=>h.stop())};$('#qr').onclick=record;$('#qk').onclick=()=>{stopSay();shut();add(box,ref);done(false)}};bind()}

/* ---------- AI 對話練習包 ---------- */
let scene=null;
function aiPack(i,min){const [,role,goal]=SCENES[i],l=level(),w=[...new Set([...weak().slice(0,6),...shuffle(Object.keys(S.w).filter(k=>IDX.has(k)&&S.w[k][0]>0&&S.w[k][0]<4).map(k=>IDX.get(k)))])].slice(0,8).map(k=>DB.W[k][0]);
  return `Let's practice spoken English with a role-play.\n\nYour role: ${role}\nMy goal: ${goal}\nMy level: ${LEVELS[l].cefr.replace('約 ','').replace('到','to')} (CEFR)\n\nRules:\n- Speak only English. Use short, natural sentences that fit my level.\n- Ask one question at a time, then wait for my answer.\n- If I pause or make a mistake, keep the conversation going. Do not correct me yet.\n- If I say "help", give me a simple sentence I can use.\n${w.length?`- Try to use some of these words: ${w.join(', ')}.\n`:''}- Keep going for about ${min} minutes.\n\nWhen I say "finish", stop the role-play and list my 5 most important mistakes. Use exactly this format, one per line, with the reason in Traditional Chinese (Taiwan):\nwhat I said => corrected sentence => 原因\n\nStart now with your first line.`}
/* 貼回來的糾正：每行「原句 => 改正 => 原因」 */
function parseFix(t){const r=[];for(const l of String(t).slice(0,20000).split(/\r?\n/)){const p=l.replace(/^\s*(?:[-*•]|\d+[.)、])\s*/,'').split(/\s*(?:=+>|→|⇒|➜|->|\|)\s*/).map(x=>x.replace(/^[\s"“”'`*「]+|[\s"“”`*」]+$/g,'').trim()).filter(Boolean);
    if(p.length<2||!SENT.test(p[1])||!/[A-Za-z]/.test(p[0])||p[1].split(' ').length<2||plain(p[0])===plain(p[1])||/^(what i said|corrected)/i.test(p[0]))continue;r.push([p[1],oneLine(p[0],300),oneLine(p[2]||'',200)])}return r.slice(0,30)}
function aiPage(tb){const l=level();if(scene===null)scene=SCENES.findIndex(s=>s[3]===l);let min=5;
  view(`<h1>口說</h1><p class="lead">挑一個情境，把準備好的指令貼到 AI 工具，用語音真的聊一場。聊完把糾正的句子貼回來，排進複習。</p>${tb}
   <h2>1. 選情境</h2><div class="set"><label for="sc1">情境</label><select id="sc1">${SCENES.map((s,i)=>`<option value="${i}" ${i===scene?'selected':''}>${esc(s[0])}（${LEVELS[s[3]].n}）</option>`).join('')}</select><label for="sm">時間</label><select id="sm">${[3,5,10].map(n=>`<option value="${n}" ${n===5?'selected':''}>${n} 分鐘</option>`).join('')}</select></div><p class="muted" id="sg1"></p>
   <h2>2. 複製指令</h2><textarea id="sp" readonly rows="8" lang="en" aria-label="給 AI 的指令"></textarea><div class="row" style="margin-top:10px"><button class="btn main" id="sc2">複製指令</button></div>
   <ul><li>打開 ChatGPT、Claude 或 Gemini，貼上指令，再切換到語音模式。</li><li>聽不懂就說 <span class="en">Could you say that again?</span>，卡住就說 <span class="en">help</span>。</li><li>想結束時說 <span class="en">finish</span>，它會列出要改的句子。</li></ul>
   <p class="small muted">指令裡只有情境、你的程度和幾個要複習的單字。對話內容會傳到你使用的 AI 服務，請不要說出個人資料或公司機密。</p>
   <h2>3. 貼回糾正的句子</h2><textarea id="sb" rows="5" maxlength="20000" aria-label="貼上 AI 糾正的句子" placeholder="I go there yesterday. => I went there yesterday. => 過去的事用過去式"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="sv">整理句子</button></div><div id="so"></div>`,'AI 對話');
  bindTabs();const draw=()=>{$('#sg1').textContent='你的任務：'+SCENES[scene][2]+'。';$('#sp').value=aiPack(scene,min)};draw();
  $('#sc1').onchange=e=>{scene=+e.target.value;draw()};$('#sm').onchange=e=>{min=+e.target.value;draw()};
  $('#sc2').onclick=async()=>{if(!await copyText($('#sp').value,'已複製，貼到 AI 工具就能開始')){$('#sp').focus();$('#sp').select()}};
  $('#sv').onclick=()=>{const L=parseFix($('#sb').value);$('#so').innerHTML=L.length?`<div class="fb"><p><b>找到 ${L.length} 句</b></p>${edList(L.map(([y,x,w])=>({from:x,to:y,why:w||'對照兩句，看看差在哪裡。'})))}</div><div class="row"><button class="btn main" id="sy">全部加入整句複習</button></div>`:'<p class="muted">沒有找到可以整理的句子。每一行要有原句和改正後的句子，中間用 =&gt; 隔開。</p>';
    if($('#sy'))$('#sy').onclick=e=>{L.forEach(([y,x])=>addSlips(Mend.run(x,{voice:true}).edits,[[x,y]]));const n=L.filter(([y,x])=>addSent(y,x,'f')==='ok').length;e.target.disabled=true;logAnswer('speak',true);markDone('_',0,'speak');toast(n?`已加入 ${n} 句`:'這些句子都已經加入過了')}}}
/* 救場句整組加入複習 */
const rescueRow=i=>{let n=0;RESCUE[i].q.forEach(q=>{if(addSent(q[0].replace('___',q[1][0]),q[3],'z')==='ok')n++});toast(n?`已加入 ${n} 句到整句複習`:'這一組都已經加入了')};
