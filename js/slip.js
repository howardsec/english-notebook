/* 個人弱點課、唸不清楚的字。畫面函式在 app.js 載入後才會執行 */

/* ---------- 個人弱點課。S.slip[代號]=[總次數, 上次通過後的次數, 最近犯錯日, 通過日, [[原句, 改好的句子]…最多 5 句]] ---------- */
const slipOf=why=>SLIPS.find(s=>s.m.test(why)),SLIPK=new Map(SLIPS.map(s=>[s.k,s]));
/* 記下一次批改找到的錯誤。同一個主題在同一段文字裡只算一次 */
function addSlips(edits,pairs){const seen=new Map();for(const e of edits){if(e.soft)continue;const s=slipOf(e.why);if(s&&!seen.has(s.k))seen.set(s.k,e)}
  for(const [k,e] of seen){const f=e.from.toLowerCase(),p=pairs.find(([x])=>x.toLowerCase().includes(f))||(pairs.length===1?pairs[0]:null);if(p&&S.slip[k]?.[4].some(x=>plain(x[0])===plain(p[0])&&S.slip[k][1]))continue;
    const r=S.slip[k]??=[0,0,0,0,[]];r[0]++;r[1]++;r[2]=today();
    if(p&&p[0].length<=200&&p[1].length<=200&&SENT.test(p[1])&&!r[4].some(x=>plain(x[0])===plain(p[0])))r[4]=[[oneLine(p[0],200),oneLine(p[1],200)],...r[4]].slice(0,5)}
  if(seen.size)save();return [...seen.keys()]}
/* 要加強的主題：上次通過後又犯過。次數多的排前面 */
const slipTodo=()=>Object.keys(S.slip).filter(k=>SLIPK.has(k)&&S.slip[k][1]>0).sort((a,b)=>S.slip[b][1]-S.slip[a][1]||S.slip[b][2]-S.slip[a][2]);
const slipDone=()=>Object.keys(S.slip).filter(k=>SLIPK.has(k)&&!S.slip[k][1]);
const ago=d=>{const n=today()-d;return n<=0?'今天':n===1?'昨天':`${n} 天前`};
const slipHint=ks=>{const k=ks.filter(k=>S.slip[k]?.[1]>1).sort((a,b)=>S.slip[b][1]-S.slip[a][1])[0];return k?`<p>「${esc(SLIPK.get(k).t)}」最近出現 ${S.slip[k][1]} 次。<a href="#/slip/${k}">練這一課</a></p>`:''};
function slipPage(k){const s=SLIPK.get(k);if(s)return slipLesson(s);const A=slipTodo(),D=slipDone(),free=SLIPS.filter(x=>!S.slip[x.k]);
  const li=(x,sub,tag)=>`<li><a class="item" href="#/slip/${x.k}"><span>${esc(x.t)}<small>${sub}</small></span><span class="tag ${tag==='已改善'?'ok':''}">${tag}</span></a></li>`;
  view(`<h1>個人弱點課</h1><p class="lead">問答批改、寫作任務、限時開口和 AI 對話找到的錯誤，會依主題整理在這裡。每一課用你寫過的句子來練。</p>
   ${A.length?`<div class="row"><a class="btn main" href="#/slip/${A[0]}">先練：${esc(SLIPK.get(A[0]).t)}</a></div><h2>需要加強</h2><ul class="list">${A.map(k=>li(SLIPK.get(k),`最近一次：${ago(S.slip[k][2])}`,S.slip[k][1]+' 次')).join('')}</ul>`:`<div class="ex"><p>${D.length?'目前沒有需要加強的主題。':'還沒有紀錄。先回答幾個問題，就會知道自己常犯哪些錯。'}</p><a class="btn main" href="#/ask">去回答問題</a></div>`}
   ${D.length?`<h2>已改善</h2><p class="muted">練習通過後沒有再犯。再犯時會回到上面的清單。</p><ul class="list">${D.map(k=>li(SLIPK.get(k),`一共犯過 ${S.slip[k][0]} 次`,'已改善')).join('')}</ul>`:''}
   ${free.length?`<h2>其他常見錯誤</h2><ul class="list">${free.map(x=>li(x,esc(x.p[0]),'')).join('')}</ul>`:''}<p class="small muted" style="margin-top:20px">每個主題最多留 5 句你寫過的句子，只存在這台裝置，可以隨時刪除。匯出進度時會一起匯出。</p>`,'個人弱點課')}
function slipLesson(s){const r=S.slip[s.k],own=r?.[4]||[],G=GRAMMAR[s.g];
  view(`${back('#/slip','個人弱點課')}<h1>${esc(s.t)}</h1><p class="lead">${r?`一共犯過 ${r[0]} 次，最近一次是${ago(r[2])}。`:'這一類錯誤你還沒有犯過，可以先練起來。'}</p>
   <h2>重點</h2><ul>${s.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
   ${own.length?`<h2>你寫過的句子</h2><ul class="edits">${own.map(([a,b],i)=>`<li><p class="en" lang="en"><s>${esc(a)}</s></p><p class="en diff" lang="en">${compare(b,a).html} ${sayBtn(b,'播放',1)}</p><button class="btn quiet" data-xs="${i}">刪除這一句</button></li>`).join('')}</ul>`:`<h2>例子</h2><ul class="edits">${s.x.slice(0,2).map(([a,b,z])=>`<li><p class="en" lang="en"><s>${esc(a)}</s></p><p class="en diff" lang="en">${compare(b,a).html} ${sayBtn(b)}</p><p class="muted">${esc(z)}</p></li>`).join('')}</ul>`}
   <div class="next" style="justify-content:flex-start"><button class="btn main" id="sl1">開始練習</button><a class="btn" href="#/grammar/${s.g}">文法課：${esc(G.t)}</a>${r?'<button class="btn quiet" id="sl2">刪除這個主題的紀錄</button>':''}</div>`,s.t);
  $('#sl1').onclick=()=>startSlip(s);
  on('[data-xs]',e=>{r[4].splice(+e.dataset.xs,1);save();route()});
  if($('#sl2'))$('#sl2').onclick=()=>{if(!confirm(`要刪除「${s.t}」的紀錄嗎？刪除後無法復原。`))return;delete S.slip[s.k];save();go('#/slip')}}
/* 4 題選擇、2 題自己改，再加最多 2 句自己寫過的。答對八成算通過 */
function startSlip(s){const X=shuffle(s.x),own=shuffle(S.slip[s.k]?.[4]||[]).slice(0,2);let n=0,ok=0;
  const why=([,b,z])=>`<p><span class="en" lang="en">${en(b)}</span> ${sayBtn(b)}</p>${z?`<p>${esc(z)}</p>`:''}<p>${esc(s.p[0])}</p>`,grade=r=>{n++;if(r)ok++;if(n===L.length&&ok/n>=.8&&S.slip[s.k]){S.slip[s.k][1]=0;S.slip[s.k][3]=today();save()}};
  const L=[...X.slice(0,4).map(x=>({t:'choice',head:`<p class="ask">哪一句是對的？</p><p class="muted">${esc(x[2])}</p>`,opts:[x[1],x[0]],oen:true,why:why(x),sum:`<span class="en">${esc(x[1])}</span>`,snd:x[1],on:grade})),
    ...X.slice(4,6).map(x=>({t:'sent',x:[x[1],x[0],'f'],sum:`<span class="en">${esc(x[1])}</span>`,snd:x[1],on:grade})),
    ...own.map(x=>({t:'sent',x:[x[1],x[0],'f'],sum:`<span class="en">${esc(x[1])}</span>`,snd:x[1],own:1,on:grade}))];
  session({title:s.t,home:'#/slip',kind:'slip',items:L,onEnd:{n:'再練一次',f:()=>startSlip(s)}})}

/* ---------- 唸不清楚的字。S.hard[單字]=[沒聽清楚的次數, 連續聽清楚的次數, 最近日期]，連續 3 次聽清楚就移除 ---------- */
const HMAX=300,HOK=3,WEAKW=new Set('the and for are was were has had have that this with from you your they them their his her him she its our but not can will would could should been did does than then there here who what when where why how all any some out into'.split(' '));
/* 句子裡要記的字：字庫查得到、不是虛詞和人名 */
const hardWord=t=>{const w=t.toLowerCase().replace(/’/g,"'").replace(/^[^a-z]+|[^a-z]+$/g,'');return w.length>2&&/^[a-z]+$/.test(w)&&!WEAKW.has(w)&&!(w in {})&&find(w)!==undefined?w:''};
const ipa=w=>{const i=find(w);return i!==undefined&&DB.W[i][0].toLowerCase()===w?DB.W[i][1]:''};
/* 比對辨識結果：任何一個候選有這個字，或聽成同音字，都算聽清楚。辨識不到四成視為收音問題，不記錄 */
function heardWords(target,alts){const A=alts.map(t=>norm(t).split(' ').filter(Boolean)),all=new Set(A.flat()),same=w=>ipa(w).replace(/[ˈˌ']/g,'').replace(/^hw/,'w'),snd=new Set([...all].map(same).filter(Boolean));if(Math.max(0,...alts.map(t=>compare(target,t).pct))<40)return null;
  const good=[],bad=[];for(const t of target.split(/\s+/)){if(/^[^A-Za-z]*[A-Z]/.test(t)&&target.indexOf(t)>0&&!/[.!?]["”’']?\s+$/.test(target.slice(0,target.indexOf(t))))continue;const w=hardWord(t);if(!w||good.includes(w)||bad.includes(w))continue;(all.has(norm(w))||snd.has(same(w))?good:bad).push(w)}return {good,bad}}
/* 記錄一次跟讀。每個句子只記第一次 */
function addHard(target,alts){const r=heardWords(target,alts);if(!r)return null;
  for(const w of r.bad){const h=S.hard[w]??=[0,0,0];h[0]++;h[1]=0;h[2]=today()}
  for(const w of r.good)if(Object.hasOwn(S.hard,w)){const h=S.hard[w];h[1]++;h[2]=today();if(h[1]>=HOK)delete S.hard[w]}
  const K=Object.keys(S.hard);if(K.length>HMAX)K.sort((a,b)=>S.hard[a][0]-S.hard[b][0]||S.hard[a][2]-S.hard[b][2]).slice(0,K.length-HMAX).forEach(k=>delete S.hard[k]);save();return r}
const hardList=()=>Object.keys(S.hard).filter(w=>find(w)!==undefined).sort((a,b)=>S.hard[b][0]-S.hard[a][0]||S.hard[b][2]-S.hard[a][2]);
/* 依音標提示容易唸錯的音 */
const TIPS=[[/θ/,'th','舌尖輕放在上下牙齒之間吹氣，不要唸成「ㄙ」。'],[/ð/,'th（有聲）','舌尖放在牙齒之間，喉嚨要振動，不要唸成「ㄌ」或 d。'],[/v/,'v','上排牙齒碰下唇，喉嚨振動，不要唸成 w 或 f。'],[/r/,'r','舌頭往後捲，不要碰到上顎；l 才需要碰到。'],[/l$/,'字尾 l','舌尖要頂住上排牙齒後面，不要省略或唸成「ㄡ」。'],[/(?<!t)ʃ/,'sh','嘴唇往前噘，不要唸成 s。'],[/æ/,'短音 a','嘴巴張大往兩邊拉，不要唸成「ㄟ」。'],[/i:|iː/,'長音 ee','嘴角往兩邊拉，音要拉長。'],[/ʌ/,'短音 u','嘴巴放鬆，短短的「ㄜ」，不要唸成「ㄚ」。']];
const wordTips=w=>{const i=find(w);if(i===undefined)return [];const p=DB.W[i][1];return [...TIPS.filter(t=>t[0].test(p)).slice(0,2),...(/[^aeiou]ed$/.test(w)?[[0,'字尾 -ed','很容易漏掉，最後的 t 或 d 要輕輕唸出來。']]:/[^s]s$/.test(w)?[[0,'字尾 -s','很容易漏掉，最後的 s 或 z 要唸出來。']]:/[ptkbdg]$/.test(w)?[[0,'字尾子音','最後的子音要收尾，但不要多加一個母音。']]:[])].slice(0,2)};
function clearPage(){const L=hardList(),cnt=new Map();L.forEach(w=>wordTips(w).forEach(t=>cnt.set(t[1],(cnt.get(t[1])||0)+1)));const top=[...cnt].filter(x=>x[1]>2).sort((a,b)=>b[1]-a[1]).slice(0,3);
  view(`<h1>唸不清楚的字</h1><p class="lead">跟讀時系統沒有聽出來的字會記在這裡。之後連續 ${HOK} 次聽清楚，就會自動移除。</p>
   ${L.length?`<div class="row"><button class="btn main" id="cl1">練習 ${Math.min(6,L.length)} 個字</button><a class="btn" href="#/speak/shadow">去跟讀</a></div>${top.length?`<div class="ex" style="margin-top:20px"><p>這些字裡最常出現的音：${top.map(([t,n])=>`<b>${esc(t)}</b>（${n} 個字）`).join('、')}。</p><a class="btn quiet" href="#/sounds/cons">看發音方法</a></div>`:''}
   <h2>單字（${L.length}）</h2><ul class="list co">${L.slice(0,100).map(w=>{const i=find(w),d=DB.W[i],h=S.hard[w];return `<li>${sayBtn(w)}<div><p><b class="en" lang="en">${esc(w)}</b> <span class="muted">${ipa(w)?'/'+esc(ipa(w))+'/':''}</span></p><p class="muted small">${esc(d[2])}</p><p class="small muted">${h[0]} 次沒聽清楚${h[1]?`，已連續 ${h[1]} 次聽清楚`:''}</p><button class="btn quiet" data-xh="${esc(w)}">移除</button></div></li>`}).join('')}</ul>`
   :`<div class="ex"><p>${SR?'目前沒有紀錄。跟讀幾個句子，沒聽清楚的字就會出現。':'這個瀏覽器沒有語音辨識，無法判斷哪些字不清楚。可以用 Chrome 開啟，或在跟讀時錄音自己聽。'}</p><a class="btn main" href="#/speak/shadow">去跟讀</a></div>`}
   <p class="small muted" style="margin-top:20px">語音辨識也會聽錯，環境吵雜時更明顯，結果請當作參考。只記錄單字，不會儲存聲音。</p>`,'唸不清楚的字');
  if($('#cl1'))$('#cl1').onclick=()=>startClear();on('[data-xh]',e=>{delete S.hard[e.dataset.xh];save();route()})}
/* 找一個含有這個字的短句 */
function lineFor(w){const re=new RegExp('\\b'+w+'\\b','i');const c=DB.X.filter(x=>x[0].length<70&&re.test(x[0])&&x[0].split(' ').length>2);return c.length?c.sort((a,b)=>a[0].length-b[0].length)[Math.floor(Math.random()*Math.min(5,c.length))]:[`I said ${w} again.`,`我又說了一次 ${w}。`]}
function startClear(){const L=hardList().slice(0,6);session({title:'唸清楚',home:'#/clear',kind:'speak',items:L.map(w=>({t:'clear',w,x:lineFor(w),redo:false,sum:`<b class="en">${esc(w)}</b>　${esc(DB.W[find(w)][2])}`,snd:w})),onEnd:{n:'再練一次',f:()=>hardList().length?startClear():go('#/clear')}})}
function clearBox(box,it,done){const w=it.w,d=DB.W[find(w)],[a,z]=it.x;let first=true;
  box.innerHTML=`<p class="ask">先練單字，再唸整句。</p><div class="ruled ${w.length>11?'long':''}" lang="en">${esc(w)}</div><div class="card-info">${ipa(w)?`<span class="muted">/${esc(ipa(w))}/</span>`:''}<p class="g">${esc(d[2])}</p></div><div class="row"><button class="btn" id="p1">${I.play}播放單字</button><button class="btn" id="p2">慢速播放</button></div><div style="margin-top:16px">${wordTips(w).map(t=>`<p><b>${esc(t[1])}</b>：${esc(t[2])}</p>`).join('')}</div>
   <div class="ex"><div class="row" style="flex-wrap:nowrap"><p class="en" style="flex:1" lang="en">${en(a)}</p>${sayBtn(a,'播放句子')}</div><p class="muted">${esc(z)}</p></div><div id="mic" style="margin-top:16px"></div><div id="res"></div><div class="next" id="sk"><button class="btn quiet" id="skip">跳過</button></div>`;
  say(w);$('#p1').onclick=()=>say(w);$('#p2').onclick=()=>say(w,.6);$('#skip').onclick=()=>done(false,{auto:true});
  micBox($('#mic'),alts=>{const r=first?addHard(a,alts):heardWords(a,alts);if(r)first=false;const ok=!!r&&r.good.includes(w),best=alts.map(t=>compare(a,t)).sort((x,y)=>y.pct-x.pct)[0];
    $('#res').innerHTML=`<div class="fb ${ok?'':'no'}" role="status"><p><b>${ok?`「${esc(w)}」聽清楚了`:r?`「${esc(w)}」還沒聽出來`:'收音不清楚，這次不列入紀錄'}</b></p><p class="diff">${best.html}</p><p class="small">系統聽到：<span class="en">${esc(alts[0])}</span></p></div>`;
    $('#res').scrollIntoView({block:'center',behavior:'instant'});if(ok){$('#sk')?.remove();done(true)}else $('#skip').textContent='繼續下一個'},()=>{$('#sk')?.remove();done(true)})}

/* 首頁的一行：依最近的錯誤建議 */
function slipRow(){const k=slipTodo().find(k=>S.slip[k][1]>1),h=hardList().filter(w=>S.hard[w][0]>1).length;
  return (k?`<li><a class="item" href="#/slip/${k}"><span>個人弱點課：${esc(SLIPK.get(k).t)}<small>你最近犯過 ${S.slip[k][1]} 次</small></span><span class="go" aria-hidden="true">›</span></a></li>`:'')+(h>2?`<li><a class="item" href="#/clear"><span>唸不清楚的字<small>${h} 個字重複沒有聽清楚</small></span><span class="go" aria-hidden="true">›</span></a></li>`:'')}
