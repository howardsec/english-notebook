/* 托福模擬考。一次一個畫面，照考試順序走；每科有自己的時間。畫面函式在 app.js 載入後才會執行 */

/* 題型：[名稱, 科別, 編號起點, 模擬考幾份, 單獨練習幾份, 說明]。編號用在成績（T 加數字）和錯題本（T 數字.第幾題） */
const TTYPE={cw:['補字母','r',600,2,1,'短文裡有十個字少了後半，把字母補完'],rd:['生活閱讀','r',0,3,2,'公告、電子郵件、訊息等短文，每篇 2 到 3 題'],ap:['學術短文','r',100,2,1,'約 200 字的學術文章，每篇 5 題'],
  lr:['聽後選回應','l',200,10,8,'聽一句話，選出最合適的回應'],lc:['對話','l',300,2,2,'校園裡的兩人對話，每段 2 題'],la:['公告','l',400,2,2,'課堂或校園廣播，每段 2 題'],lt:['學術演講','l',500,1,1,'教授講解一個主題，每段 4 題'],
  bs:['造句','w',700,10,8,'把打散的字塊排成通順的回答'],em:['寫電子郵件','w',800,1,1,'照情境寫一封信，7 分鐘，要寫到三個重點'],ad:['課堂討論','w',900,1,1,'讀教授的問題和兩位同學的看法，寫出自己的意見，10 分鐘'],
  sr:['聽後複述','s',1000,1,1,'聽一句說一句，共 7 句，越來越長'],si:['訪談','s',1100,1,1,'回答 4 個問題，每題最多說 45 秒']};
const TSEC={r:['閱讀','read'],l:['聽力','listen'],w:['寫作','write'],s:['口說','speak']},TMIN={r:11,r2:9,l:7,l2:8,bs:6,em:7,ad:10},TWORD={em:80,ad:100};
/* 閱讀和聽力分兩段：[題型, 份數]。第一段用一般難度，答對六成以上第二段出較難的，否則出較簡單的 */
const TMOD={r:[[['cw',1],['rd',2],['ap',1]],[['cw',1],['rd',1],['ap',1]]],l:[[['lr',5],['lc',1],['la',1]],[['lr',5],['lc',1],['la',1],['lt',1]]]},TCUT=60,TLN={1:'較簡單',2:'較難'};
/* 計時的單位：寫作照題型，閱讀和聽力照第幾段（清單第三個值是 1 就是第二段） */
const tGrp=([t,,j])=>{const s=TTYPE[t][1];return s==='w'?t:TMOD[s]&&j===1?s+'2':s},tMin=(q,g)=>(TMIN[g]||0)+(TMOD[g]&&!q.some(x=>tGrp(x)===g+'2')?TMIN[g+'2']:0),tHas=(t,i)=>Object.hasOwn(TTYPE,t)&&!!TOEFL[t][i],tQs=(t,i)=>t==='lr'?[TOEFL.lr[i]]:TOEFL[t][i].q,tMC=t=>/^(rd|ap|l.)$/.test(t);
for(const t of ['rd','ap','lr','lc','la','lt'])TOEFL[t].forEach((_,i)=>tQs(t,i).forEach((q,j)=>regQ(`T${TTYPE[t][2]+i}.${j}`,q,{t:'T',i:TTYPE[t][2]+i,y:t,x:i,n:TTYPE[t][0],h:'#/toefl/'+t})));
/* 沒考過的先出，都考過就挑最久以前的 */
const tPick=(t,n,lv,skip=[])=>{const k=i=>S.done['T'+(TTYPE[t][2]+i)]?.t||0,d=i=>+TLV[t][i],ok=i=>!skip.some(x=>x[0]===t&&x[1]===i)&&(lv===undefined||d(i)===0||d(i)===lv);
  return shuffle(TOEFL[t].map((_,i)=>i).filter(ok)).sort((a,b)=>k(a)-k(b)||(lv?d(b)-d(a):0)).slice(0,n)};
const tPart=(s,n,lv,skip)=>TMOD[s][n].flatMap(([t,c])=>tPick(t,c,lv,skip).map(i=>n?[t,i,1]:[t,i]));
const tMock=secs=>[...secs].flatMap(s=>{if(!TMOD[s])return tSteps(Object.keys(TTYPE).filter(t=>TTYPE[t][1]===s));const a=tPart(s,0,0);return [...a,...tPart(s,1,0,a)]});
const tSteps=(types,prac)=>types.flatMap(t=>tPick(t,TTYPE[t][prac?4:3]).flatMap(i=>t==='sr'||t==='si'?(t==='sr'?TOEFL.sr[i].l:TOEFL.si[i].q).map((_,j)=>[t,i,j]):[[t,i]]));
/* 選項順序每次考試固定，往回看時不會跑掉 */
const tOrder=(n,seed)=>{let h=seed*7919+13;const a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){h=(h*1103515245+12345)%2147483648;const j=Math.floor(h/65536)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const tGaps=b=>b.match(/\{.+?\}/g).map(x=>x.slice(1,-1)),tCut=w=>Math.floor(w.length/2),tFit=(w,v)=>{v=String(v||'').trim().toLowerCase();const a=w.toLowerCase();return v===a||v===a.slice(tCut(a))};
const tLines=(t,x)=>t==='lc'?x.d.map(d=>[d[0],d[1]]):x.p.map(p=>[x.v||0,p]);
const bsSay=(x,order)=>{const s=order.map(k=>x[1].split('|')[k]).join(' ');return s?s[0].toUpperCase()+s.slice(1):''},bsFull=x=>bsSay(x,x[1].split('|').map((_,k)=>k))+x[2],bsOk=(x,a)=>!!a?.length&&[bsFull(x).slice(0,-1),...(x[4]||[])].some(s=>plain(s)===plain(bsSay(x,a)));
const tWords=s=>(String(s||'').match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g)||[]).length;
const tChecks={em:i=>TOEFL.em[i].b.map(x=>'有寫到：'+x[1]),ad:()=>['清楚說出自己的立場','有具體的理由或例子','有回應同學的看法'],si:()=>['有直接回答問題','有說出理由或例子']};
/* 一個畫面的成績：[得分, 滿分]。寫作和訪談有一部分是自己勾選的 */
function tScore([t,i,j],a){if(t==='cw'){const g=tGaps(TOEFL.cw[i].b);return [g.filter((w,k)=>tFit(w,a?.[k])).length,g.length]}
  if(tMC(t)){const q=tQs(t,i);return [q.filter((_,k)=>a?.[k]===0).length,q.length]}if(t==='bs')return [bsOk(TOEFL.bs[i],a)?1:0,1];if(t==='sr')return [Number.isInteger(a)?a:0,100];
  const c=(a?.c||[]).filter(Boolean).length;if(t==='si')return [c+((a?.s||0)>=30?1:0),3];const n=tWords(a?.t);return [n<10?0:c+(n>=TWORD[t]?1:0)+(Mend.run(a.t.slice(0,6000)).hard<=2?1:0),5]}
const tPct=L=>{const a=L.reduce((s,x)=>s+x[0],0),b=L.reduce((s,x)=>s+x[1],0);return b?Math.round(100*a/b):0};
/* 閱讀和聽力照題數算；寫作和口說先算各題型，再平均 */
function tResult(q,a){const r={};for(const s in TSEC){const L=q.map((x,k)=>[x,a[k]]).filter(([x])=>TTYPE[x[0]][1]===s);if(!L.length)continue;const P=L=>tPct(L.map(([x,v])=>tScore(x,v)));r[s]=s==='r'||s==='l'?P(L):Math.round(avg([...new Set(L.map(([x])=>x[0]))].map(t=>P(L.filter(([x])=>x[0]===t)))))}return r}

/* ---------- 首頁 ---------- */
const tDate=m=>new Date(m.t).toLocaleDateString('zh-TW',{month:'numeric',day:'numeric'});
function toeflPage(a){if(Object.hasOwn(TTYPE,a??''))return runToefl({q:tSteps([a],true),k:0,a:[],left:0,on:1,p:a});
  const of=s=>Object.keys(TTYPE).filter(t=>TTYPE[t][1]===s),what={r:'補字母 2 篇、生活閱讀 3 篇、學術短文 2 篇，兩段共 20 分鐘',l:'選回應 10 題、對話、公告和學術演講，兩段共 15 分鐘',w:'造句 10 題、電子郵件、課堂討論，23 分鐘',s:'複述 7 句、訪談 4 題，約 8 分鐘'};
  const seen=t=>{const A=TOEFL[t],n=A.filter((_,i)=>S.done['T'+(TTYPE[t][2]+i)]).length;return n?`<span class="tag ${n===A.length?'ok':''}">練過 ${n} / ${A.length}</span>`:'<span class="tag">未練習</span>'};
  view(`<h1>托福模擬</h1><p class="lead">照 2026 年 1 月改版後的題型出題，四科 12 種題型的縮小版。題目為自行編寫，結果只看完成度，不能換算成正式托福分數。</p>${Resume.box('t')}
   <button class="btn main" id="go">考完整四科（約 65 分鐘）</button><p class="small muted" style="margin-top:12px">中途離開會記住進度，7 天內可以接著考。題庫至少可以考四次不重複。閱讀和聽力各分兩段，第二段的難度會依第一段的表現調整。</p>
   <h2>只考一科</h2><ul class="list">${Object.entries(TSEC).map(([s,[n]])=>`<li><button class="item" data-ts="${s}"><span>${n}<small>${what[s]}</small></span><span class="go" aria-hidden="true">›</span></button></li>`).join('')}</ul>
   <h2>單練一種題型</h2><p class="muted">不計時，聽力可以重播，做完馬上看解說。</p>${Object.entries(TSEC).map(([s,[n]])=>`<h3 class="th">${n}</h3><ul class="list">${of(s).map(t=>`<li><a class="item" href="#/toefl/${t}"><span>${TTYPE[t][0]}<small>${TTYPE[t][5]}</small></span>${seen(t)}</a></li>`).join('')}</ul>`).join('')}
   ${S.toefl.length?`<h2>過去的結果</h2><div class="tw"><table class="res"><thead><tr><th>日期</th>${Object.values(TSEC).map(x=>`<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${S.toefl.slice(-8).reverse().map(m=>`<tr><td>${tDate(m)}</td>${Object.keys(TSEC).map(s=>`<td>${m[s]==null?'沒有考':m[s]+'%'+(m[s.toUpperCase()]?`<small>${TLN[m[s.toUpperCase()]]}</small>`:'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}
   <h2>正式考試</h2><p class="muted">正式考試約 90 分鐘，閱讀約 50 題、聽力約 47 題、寫作 12 題、口說 11 題。閱讀和聽力會依照作答情況調整後半段的難度。各科和總分都是 1 到 6 分，每 0.5 分一級。規定可能調整，報名前請看官方公告。</p>`,'托福模擬');
  const start=s=>{if(Resume.get().t&&!confirm('上次的托福模擬還沒考完，要放棄並重新開始嗎？'))return;Resume.drop('t');const q=tMock(s);runToefl({q,k:0,a:[],left:tMin(q,tGrp(q[0]))*6e4,on:0})};
  $('#go').onclick=()=>start('rlws');on('[data-ts]',e=>start(e.dataset.ts));Resume.bind()}

/* ---------- 考試進行。st={q:畫面清單, k:第幾個, a:答案, left:這一段剩餘毫秒, on:這科開始了沒, p:單練的題型, m:第二段的難度} ---------- */
function runToefl(st){const N=st.q.length,prac=!!st.p,seed=st.q[0][1]+N;let iv,end=0,over=false,grab=()=>{},stop=()=>{};
  const sec=k=>TTYPE[st.q[k][0]][1],grp=k=>tGrp(st.q[k]),timed=()=>!prac&&tMin(st.q,grp(st.k));
  const keep=()=>{if(over||prac||(!st.k&&!st.on))return;grab();if(end)st.left=Math.max(1000,end-Date.now());Resume.put('t',{q:st.q,k:st.k,a:st.a.slice(0,N).map(x=>x??null),left:Math.round(st.left),on:st.on,...(st.m?{m:st.m}:{})})};
  const halt=()=>{clearInterval(iv);stop();stop=()=>{};stopSay()};
  const mark=()=>{const [t,i]=st.q[st.k],key='T'+(TTYPE[t][2]+i);if(st.a[st.k]==null)return;const L=st.q.map((x,k)=>[x,st.a[k]]).filter(([x,v])=>x[0]===t&&x[1]===i&&v!=null);S.done[key]={s:tPct(L.map(([x,v])=>tScore(x,v))),t:today()};save()};
  const score=k=>{const [t,i]=st.q[k],a=st.a[k],kind=TSEC[TTYPE[t][1]][1];if(a==null)return;
    if(tMC(t))tQs(t,i).forEach((q,j)=>{if(a[j]==null)return;logAnswer(kind,a[j]===0);markQ(q,a[j]===0)});
    else if(t==='cw')tGaps(TOEFL.cw[i].b).forEach((w,j)=>{if(a[j])logAnswer(kind,tFit(w,a[j]))});
    else if(t==='bs'){if(a.length)logAnswer(kind,bsOk(TOEFL.bs[i],a))}else{const [x,y]=tScore(st.q[k],a);logAnswer(kind,x/y>=.6)}};
  /* 往前或跳到第 n 個畫面；換一段就重新計時，換一科先看說明 */
  const move=n=>{if(end)st.left=Math.max(1000,end-Date.now());halt();grab=()=>{};end=0;const g=grp(st.k),s=sec(st.k);if(n>st.k)mark();if(n<N&&grp(n)===g+'2')level(s,n);st.k=n;if(n>=N)return finish();if(grp(n)!==g)st.left=tMin(st.q,grp(n))*6e4;if(sec(n)!==s||grp(n)===g+'2')st.on=0;keep();step()};
  /* 依第一段的答對率決定第二段的題目 */
  const level=(s,n)=>{const A=st.q.map((x,k)=>[x,st.a[k]]).filter(([x])=>tGrp(x)===s),lv=tPct(A.map(([x,v])=>tScore(x,v)))>=TCUT?2:1;(st.m??={})[s]=lv;const P=tPart(s,1,lv,A.map(([x])=>x));st.q.splice(n,P.length,...P)};
  const timeUp=()=>{const t=st.q[st.k][0];grab();toast('時間到');if(t==='em'||t==='ad'){st.a[st.k]={...(st.a[st.k]||{t:''}),d:1};halt();end=0;st.left=0;return step()}let n=st.k+1;while(n<N&&grp(n)===grp(st.k))n++;move(n)};
  const next=()=>{grab();if(!prac)return move(st.k+1);/* 單練：先看解說再往下 */halt();mark();score(st.k);grab=()=>{};const k=st.k;frame(`<div id="rv">${tReview(st.q[k],st.a[k],0,st.h?.[k])}</div><div class="next"><button class="btn main" id="nx">${k+1<N?'下一題':'完成'}</button></div>`);tBind($('#rv'));$('#nx').onclick=()=>{st.k++;if(st.k>=N)finish();else step()};$('#nx').focus({preventScroll:true});window.scrollTo(0,0)};
  const frame=h=>{const t=st.q[st.k][0],s=sec(st.k),A=st.q.map((_,k)=>k).filter(k=>prac||(TMOD[s]?grp(k)===grp(st.k):sec(k)===s)),at=A.indexOf(st.k);
    view(`<div class="top tft"><button class="btn quiet" id="quit">離開</button><b>${TTYPE[t][0]}</b><span id="clock" role="timer"></span><span class="muted">${at+1} / ${A.length}</span></div><div class="q" id="q">${h}</div>`,'托福模擬');
    $('#quit').onclick=()=>{keep();if(!prac)toast('已記住進度，可以從首頁接著考');go('#/toefl')}};
  const tick=()=>{if(!timed())return;end=Date.now()+(st.left||1000);const C=$('#clock'),f=()=>{if(!C.isConnected)return clearInterval(iv);const s=Math.max(0,Math.ceil((end-Date.now())/1000));C.textContent=`剩 ${s/60|0}:${String(s%60).padStart(2,'0')}`;C.classList.toggle('red',s<=60);if(!s){clearInterval(iv);timeUp()}else if(s%5===0)keep()};f();iv=setInterval(f,500)};
  const nextBtn=(l,back)=>`<div class="next">${back?'<button class="btn quiet" id="pv">上一頁</button>':''}<button class="btn main" id="nx">${l||'下一題'}</button></div>`;
  const bindNext=()=>{$('#nx').onclick=next;if($('#pv'))$('#pv').onclick=()=>{grab();grab=()=>{};halt();st.left=Math.max(1000,end-Date.now());end=0;st.k--;keep();step()}};

  const intro=s=>{const two=TMOD[s]&&grp(st.k)!==s,T1=[...new Set(st.q.filter(x=>TMOD[s]?tGrp(x)===grp(st.k):TTYPE[x[0]][1]===s).map(x=>x[0]))],half=TMOD[s]&&(two||st.q.some(x=>tGrp(x)===s+'2')),name=TSEC[s][0]+(half?two?'第二段':'第一段':''),mi=tMin(st.q,grp(st.k)),tip=two?'這一段的難度依照第一段的表現調整。開始以後不能回到第一段。':{r:'可以回上一頁修改。時間到會自動交卷。',l:'每段只播放一次，播完才會出現題目。建議戴耳機，準備紙筆做筆記。',w:'三種題型各自計時，時間到會自動往下。',s:'說完自動往下一題。請找安靜的地方，第一次使用時要允許瀏覽器使用麥克風。'+(SR?PRIV+'也可以改用錄音，錄音只留在這個畫面。':'')}[s];
    view(`<div class="top"><button class="btn quiet" id="quit">離開</button><b style="margin-left:auto">托福模擬</b></div><div class="q" id="q"><h1>${name}</h1><p class="lead">${tip}</p><ul class="lesson">${T1.map(t=>`<li><b>${TTYPE[t][0]}</b>${TMIN[t]?`（${TMIN[t]} 分鐘）`:''}：${TTYPE[t][5]}</li>`).join('')}</ul>${TMOD[s]?`<p>${half?'這一段':'這一科'}共 ${mi} 分鐘。</p>`:''}<div class="next"><button class="btn main" id="nx">開始${name}</button></div></div>`,'托福模擬');
    $('#quit').onclick=()=>{keep();go('#/toefl')};$('#nx').onclick=()=>{st.on=1;keep();step()};window.scrollTo(0,0)};

  /* 選擇題：題目在 qs，答案存原本的選項位置，0 是正解 */
  const mc=(t,i)=>{const qs=tQs(t,i);return qs.map((q,j)=>`<div class="block" data-q="${j}">${t==='lr'?'':`<p class="ask en" lang="en">${j+1}. ${esc(q[0])}</p>`}<div class="opts">${tOrder(4,seed+TTYPE[t][2]+i*11+j).map(o=>`<button class="opt ${st.a[st.k]?.[j]===o?'sel':''}" data-o="${o}" aria-pressed="${st.a[st.k]?.[j]===o}"><span class="en" lang="en">${esc(q[1][o])}</span></button>`).join('')}</div></div>`).join('')};
  const bindMc=n=>{const v=Array.from({length:n},(_,j)=>st.a[st.k]?.[j]??null);grab=()=>{if(v.some(x=>x!=null))st.a[st.k]=v};$$('[data-q]',main).forEach(b=>$$('.opt',b).forEach(o=>o.onclick=()=>{v[+b.dataset.q]=+o.dataset.o;$$('.opt',b).forEach(x=>{x.classList.toggle('sel',x===o);x.setAttribute('aria-pressed',x===o)});keep()}))};
  const prev=()=>!prac&&st.k>0&&sec(st.k)==='r'&&grp(st.k-1)===grp(st.k),fin=()=>!prac&&sec(st.k)==='r'&&(st.k+1>=N||grp(st.k+1)!==grp(st.k))?'交出這一段':'';

  const show={
    cw(i){const x=TOEFL.cw[i],v=st.a[st.k]||[];let n=-1;
      frame(`<p class="muted">把每個字的後半部補完。</p><div class="prose en cwp" lang="en"><p>${x.b.split(/(\{.+?\})/).map(p=>{if(p[0]!=='{')return esc(p);n++;const w=p.slice(1,-1),c=tCut(w),m=w.length-c;return `<span class="cwg">${esc(w.slice(0,c))}<input data-g="${n}" maxlength="${w.length}" style="width:${m*.72+.9}em" value="${esc(v[n]||'')}" placeholder="${'_'.repeat(m)}" aria-label="第 ${n+1} 格，開頭是 ${esc(w.slice(0,c))}，還少 ${m} 個字母" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></span>`}).join('')}</p></div>${nextBtn(fin(),prev())}`);
      const I0=$$('[data-g]',main);grab=()=>{if(I0.some(e=>e.value.trim()))st.a[st.k]=I0.map(e=>e.value.trim().slice(0,30))};I0.forEach((e,k)=>e.onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();(I0[k+1]||$('#nx')).focus()}});bindNext()},
    rd(i){const x=TOEFL.rd[i];frame(`<p class="muted">${esc(x.k)}</p><div class="ex tfp"><h3 class="en" lang="en">${esc(x.t)}</h3><div class="prose en" lang="en">${x.b.map(p=>`<p>${esc(p)}</p>`).join('')}</div></div>${mc('rd',i)}${nextBtn(fin(),prev())}`);bindMc(x.q.length);bindNext()},
    ap(i){const x=TOEFL.ap[i];frame(`<h2 class="en" style="margin-top:0" lang="en">${esc(x.t)}</h2><div class="prose en" lang="en">${x.b.map(p=>`<p>${esc(p)}</p>`).join('')}</div>${mc('ap',i)}${nextBtn(fin(),prev())}`);bindMc(x.q.length);bindNext()},
    lr(i){ears('lr',i,'聽一句話，選出最合適的回應。',[[i%2,TOEFL.lr[i][0]]])},
    lc(i){ears('lc',i,'聽一段對話，再回答問題。',tLines('lc',TOEFL.lc[i]))},la(i){ears('la',i,'聽一段公告，再回答問題。',tLines('la',TOEFL.la[i]))},lt(i){ears('lt',i,'聽一段學術演講，再回答問題。',tLines('lt',TOEFL.lt[i]))},
    bs(i){const x=TOEFL.bs[i],C=x[1].split('|'),O=tOrder(C.length,seed+i*5+3);if(O.every((o,k)=>o===k))O.reverse();const out=Array.isArray(st.a[st.k])?[...st.a[st.k]]:[];
      frame(`<p class="muted">排出通順的回答。</p><div class="ex"><p class="en" lang="en">${esc(x[0])}</p></div><div class="tiles out" aria-label="你的句子" lang="en"></div><div class="tiles in" aria-label="可用的字塊" lang="en"></div><div class="next"><button class="btn quiet" id="clr">全部清除</button><button class="btn main" id="nx">${prac?'檢查':'下一題'}</button></div>`);
      const cap=s=>s[0].toUpperCase()+s.slice(1),draw=()=>{$('.out',main).innerHTML=out.map((k,n)=>`<button class="tile" data-u="${n}">${esc(n?C[k]:cap(C[k]))}</button>`).join('')+(out.length?`<span class="en end" aria-hidden="true">${esc(x[2])}</span>`:'');$('.in',main).innerHTML=O.filter(k=>!out.includes(k)).map(k=>`<button class="tile" data-n="${k}">${esc(C[k])}</button>`).join('');on('[data-n]',b=>{out.push(+b.dataset.n);draw()});on('[data-u]',b=>{out.splice(+b.dataset.u,1);draw()})};draw();
      grab=()=>{if(out.length)st.a[st.k]=[...out]};$('#clr').onclick=()=>{out.length=0;st.a[st.k]=null;draw()};bindNext()},
    em(i){const x=TOEFL.em[i];paper('em',i,`<div class="ex"><p class="en" lang="en">${esc(x.s)}</p><p class="muted small" style="margin-top:8px">${esc(x.z)}</p></div><p>信裡要寫到：</p><ul class="lesson">${x.b.map(b=>`<li><span class="en" lang="en">${esc(b[0])}</span><br><span class="muted small">${esc(b[1])}</span></li>`).join('')}</ul><p class="muted">收件人：<span class="en" lang="en">${esc(x.to)}</span><br>主旨：<span class="en" lang="en">${esc(x.sub)}</span></p>`)},
    ad(i){const x=TOEFL.ad[i];paper('ad',i,`<div class="ex"><p><b class="en" lang="en">${esc(x.pr)}</b></p><p class="en" lang="en">${esc(x.q)}</p></div>${x.p.map(p=>`<div class="tfs"><p><b class="en" lang="en">${esc(p[0])}</b></p><p class="en" lang="en">${esc(p[1])}</p></div>`).join('')}<details class="zhd"><summary>看中文</summary><p>${esc(x.qz)}</p>${x.p.map(p=>`<p>${esc(p[0])}：${esc(p[2])}</p>`).join('')}</details>`)},
    sr(i,j){voiceStep('sr',i,j)},si(i,j){voiceStep('si',i,j)}};

  /* 聽力：播完才出現題目。模擬時只播一次，沒聲音可以再播一次 */
  const ears=(t,i,ask,L)=>{const long=t!=='lr',n=tQs(t,i).length;let again=prac?99:1,tm;
    frame(`<p class="muted">${ask}</p><div class="row"><p id="ps" role="status" style="margin:0">正在播放</p><button class="btn quiet" id="rp">${prac?I.play+'再聽一次':'沒有聲音，再播一次'}</button></div>${long?`<label class="nl" for="nt" style="margin-top:16px">筆記</label><textarea id="nt" lang="en" rows="4" spellcheck="false" maxlength="3000" placeholder="寫關鍵字就好"></textarea>`:''}<div id="mcq" hidden>${mc(t,i)}</div>${nextBtn()}`);
    const nx=$('#nx'),open=()=>{clearTimeout(tm);if(!$('#mcq'))return;$('#ps').textContent=long?'播完了，請作答':'請選出回應';if($('#mcq').hidden){$('#mcq').hidden=false;nx.hidden=false}},len=L.reduce((s,x)=>s+x[1].length,0);nx.hidden=true;
    const play=()=>{clearTimeout(tm);$('#ps').textContent='正在播放';tm=setTimeout(open,4000+len*115/S.set.rate);say(L,1,null,open)};
    stop=()=>clearTimeout(tm);$('#rp').onclick=e=>{if(!again)return;again--;if(!again)e.currentTarget.disabled=true;play()};bindMc(n);bindNext();if(st.a[st.k])open();play()};

  /* 寫信和課堂討論：寫完先自己檢查，再往下 */
  const paper=(t,i,head)=>{const A=st.a[st.k]||{t:''};if(A.d)return check(t,i,A);
    frame(`${head}<label class="nl" for="tx">你的${t==='em'?'信':'意見'}</label><textarea id="tx" lang="en" style="min-height:240px" maxlength="6000" spellcheck="false" autocapitalize="sentences"></textarea><p class="muted small" id="wc"></p>${nextBtn('寫完了')}`);
    const tx=$('#tx');tx.value=A.t;const wc=()=>$('#wc').textContent=`${tWords(tx.value)} 字，建議至少 ${TWORD[t]} 字。`;wc();tx.oninput=()=>{wc();st.a[st.k]={t:tx.value}};grab=()=>{if(tx.value.trim())st.a[st.k]={t:tx.value}};
    $('#nx').onclick=()=>{if(tWords(tx.value)<10&&!confirm('還沒有寫多少內容，確定要往下嗎？'))return;halt();end=0;grab=()=>{};st.a[st.k]={t:tx.value,d:1};keep();step()}};
  const check=(t,i,A,extra='')=>{const L=tChecks[t](i);clearInterval(iv);end=0;
    frame(`<h2 style="margin-top:0">自己檢查一下</h2><p class="muted">有做到的打勾。這些項目程式沒辦法判斷，請照實際情況勾選。</p>${extra}${t==='si'?'':`<div class="ex"><p class="en own" lang="en">${esc(A.t)||'（沒有寫）'}</p></div>`}<div class="cks">${L.map((c,k)=>`<label class="ck"><input type="checkbox" data-c="${k}" ${A.c?.[k]?'checked':''}> ${esc(c)}</label>`).join('')}</div>${nextBtn(prac?'看解說':'繼續')}`);
    grab=()=>{st.a[st.k]={...A,d:1,c:$$('[data-c]',main).map(e=>e.checked?1:0)}};$$('[data-c]',main).forEach(e=>e.onchange=keep);bindNext();keep();window.scrollTo(0,0)};

  /* 口說：先聽，再用語音辨識、錄音或只計時來說 */
  const voiceStep=(t,i,j)=>{const g=TOEFL[t][i],x=t==='sr'?g.l[j]:g.q[j],txt=x[0],lim=t==='sr'?Math.min(12,Math.max(8,Math.round(5+tWords(txt)*.45))):45,A=st.a[st.k];if(t==='si'&&A?.d)return check('si',i,A,`<div class="ex"><p class="en" lang="en">${esc(txt)}</p></div>${A.t?`<p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(A.t,true))}</p>`:''}`);
    let h=null,rc=null,url=null,cd,tm,gone=false,ready=false;
    frame(`${j?'':`<div class="ex"><p class="en" lang="en">${esc(g.s)}</p><p class="muted small" style="margin-top:8px">${esc(g.z)}</p></div>`}<p class="muted">${t==='sr'?'聽一句，照樣說一次。':'聽完問題就開始回答，最多 45 秒。'}</p><p class="clock" id="qc" role="timer" aria-live="off">請先聽</p><div class="row" id="qb"></div><p class="small muted" id="qm" role="status"></p><div class="row"><button class="btn quiet" id="rp">${prac?I.play+'再聽一次':'沒有聲音，再播一次'}</button><button class="btn quiet" id="sk">跳過</button></div>`);
    const C=$('#qc'),live=()=>!gone&&C.isConnected,msg=m=>{if(live())$('#qm').textContent=m};
    const clean=()=>{gone=true;clearInterval(cd);clearTimeout(tm);h?.abort();if(rc&&rc.state!=='inactive'){rc.onstop=()=>rc.stream.getTracks().forEach(z=>z.stop());rc.stop()}};stop=()=>{clean();if(url)URL.revokeObjectURL(url)};
    const count=f=>{const s0=Date.now();clearInterval(cd);const d=()=>{if(!C.isConnected)return clearInterval(cd);const r=Math.ceil(lim-(Date.now()-s0)/1000);C.textContent=r>0?`請說，還有 ${r} 秒`:'時間到';if(r<=0){clearInterval(cd);f()}};d();cd=setInterval(d,200);$('#qb').innerHTML=`<button class="btn main rec" id="qe">${I.mic}說完了</button>`;$('#qe').onclick=()=>{$('#qe').disabled=true;f()};$('#rp').hidden=true;return ()=>(Date.now()-s0)/1000};
    /* 沒有辨識結果時自己評：複述選一個，訪談用勾選 */
    const self=s=>{if(!live())return;clean();const au=url?`<audio controls src="${url}" style="width:100%"></audio>`:'';if(t==='si'){st.a[st.k]={t:'',s:Math.round(s),d:1};const q=`<div class="ex"><p class="en" lang="en">${esc(txt)}</p><p class="muted small">${esc(x[1])}</p></div>${au}`,u=url;check('si',i,st.a[st.k],q);stop=()=>{if(u)URL.revokeObjectURL(u)};return}
      frame(`<p class="muted">原句</p><div class="ex"><p class="en" lang="en">${esc(txt)}</p></div>${au}<p class="ask">你說的和原句一樣嗎？</p><div class="opts">${[[100,'幾乎一樣'],[60,'漏掉或說錯幾個字'],[20,'只說出一小部分']].map(([v,n])=>`<button class="opt" data-v="${v}"><span>${n}</span></button>`).join('')}</div>`);on('[data-v]',e=>{st.a[st.k]=+e.dataset.v;next()})};
    const said=(s,sec)=>{if(!live())return;if(!s){clearInterval(cd);ask();return msg('沒有聽到聲音，請再說一次，或改用錄音。')}clean();if(t==='sr'){(st.h??={})[st.k]=s;st.a[st.k]=compare(txt,s).pct;return next()}st.a[st.k]={t:s.slice(0,3000),s:Math.round(sec),d:1};check('si',i,st.a[st.k],`<div class="ex"><p class="en" lang="en">${esc(txt)}</p></div><p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(s,true))}</p>`)};
    const ask=()=>{if(!live())return;clearTimeout(tm);ready=true;$('#rp').hidden=false;C.textContent=t==='sr'?`輪到你說，最多 ${lim} 秒`:'請回答，最多 45 秒';const can=navigator.mediaDevices&&window.MediaRecorder;
      $('#qb').innerHTML=`${SR?`<button class="btn main" id="b1">${I.mic}開始說</button>`:''}${can?`<button class="btn ${SR?'quiet':'main'}" id="b2">${I.mic}${SR?'改用錄音':'開始說（錄音）'}</button>`:''}<button class="btn quiet" id="b3">只計時</button>`;
      if($('#b1'))$('#b1').onclick=()=>{stopSay();const el=count(()=>h?.stop());h=hear(lim+1,{end:(s)=>said(s,el()),fail:m=>{if(!live())return;clearInterval(cd);ask();msg(m)}})};
      if($('#b2'))$('#b2').onclick=async()=>{stopSay();let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return msg('無法使用麥克風。請允許瀏覽器使用麥克風後再試，或選「只計時」。')}if(!live()){s.getTracks().forEach(z=>z.stop());return}
        const ch=[];rc=new MediaRecorder(s);let el;rc.ondataavailable=e=>ch.push(e.data);rc.onstop=()=>{s.getTracks().forEach(z=>z.stop());if(!live())return;url=URL.createObjectURL(new Blob(ch,{type:rc.mimeType}));self(el())};rc.start();el=count(()=>{if(rc.state!=='inactive')rc.stop()})};
      $('#b3').onclick=()=>{stopSay();const el=count(()=>self(Math.min(lim,el())))}};
    let again=prac?99:1;const play=()=>{C.textContent='請先聽';clearTimeout(tm);tm=setTimeout(ask,3000+txt.length*115/S.set.rate);say([[i%2,txt]],1,null,ask)};
    $('#rp').onclick=e=>{if(!again)return;again--;if(!again)e.currentTarget.disabled=true;if(!ready)return play();say([[i%2,txt]])};$('#sk').onclick=()=>{clean();st.a[st.k]=null;next()};play()};

  const step=()=>{halt();grab=()=>{};end=0;const [t,i,j]=st.q[st.k];if(!prac&&!st.on)return intro(sec(st.k));show[t](i,j);if($('#clock')&&!(st.a[st.k]?.d))tick();window.scrollTo(0,0)};

  const finish=()=>{over=true;halt();if(!prac){Resume.drop('t');st.q.forEach((_,k)=>score(k))}const r=tResult(st.q,st.a),K=Object.keys(r),l=logDay();K.forEach(s=>{l.k[TSEC[s][1]+'!']=1});
    if(prac){save();const t=st.p,L=st.q.map((x,k)=>tScore(x,st.a[k])),sum=i=>L.reduce((s,x)=>s+x[i],0),one=t==='em'||t==='ad'||t==='si'?`做到 ${sum(0)} 項，共 ${sum(1)} 項。`:t==='sr'?`平均相符 ${tPct(L)}%。`:`答對 ${sum(0)} 題，共 ${sum(1)} 題。`;
      view(`<div class="q"><h1>${TTYPE[t][0]}完成</h1><p class="lead">${one}${tMC(t)&&sum(0)<sum(1)?'答錯的題目已收進<a href="#/wrong">錯題本</a>，明天會再考。':''}</p><div class="next" style="justify-content:flex-start"><button class="btn main" id="ag">再練一組</button><a class="btn" href="#/toefl">托福模擬</a><a class="btn quiet" href="#/home">今天的練習</a></div></div>`,'托福模擬');$('#ag').onclick=()=>toeflPage(t);return window.scrollTo(0,0)}
    l.k['tmock!']=1;const m=st.m||{};S.toefl.push({t:Date.now(),...r,...(m.r?{R:m.r}:{}),...(m.l?{L:m.l}:{})});S.toefl=S.toefl.slice(-200);save();
    const low=K.length>1?K.reduce((a,b)=>r[b]<r[a]?b:a):null,parts=s=>[...new Set(st.q.map(x=>x[0]).filter(t=>TTYPE[t][1]===s))].map(t=>{const L=st.q.map((x,k)=>[x,st.a[k]]).filter(([x])=>x[0]===t).map(([x,a])=>tScore(x,a)),a=L.reduce((n,x)=>n+x[0],0),b=L.reduce((n,x)=>n+x[1],0);return `<tr><td>${TTYPE[t][0]}</td><td>${t==='sr'?`平均相符 ${tPct(L)}%`:t==='em'||t==='ad'||t==='si'?`做到 ${a} / ${b} 項`:`答對 ${a} / ${b}`}</td></tr>`}).join('');
    view(`<h1>托福模擬結果</h1><dl class="facts">${K.map(s=>`<div><dt>${TSEC[s][0]}</dt><dd>${r[s]}%</dd></div>`).join('')}</dl><p class="muted">百分比是這次的完成度，不是托福分數。${r.w!=null||r.s!=null?'寫作和口說有一部分是你自己勾選的。':''}${low&&r[low]<100?`這次最需要加強的是${TSEC[low][0]}。`:''}</p>
     ${K.map(s=>`<h2>${TSEC[s][0]}</h2>${m[s]?`<p class="muted">第一段答對${m[s]===2?'六成以上':'不到六成'}，第二段出的是${TLN[m[s]]}的題目。</p>`:''}<table class="res"><tbody>${parts(s)}</tbody></table><details class="tfr" data-r="${s}"><summary>看每一題的解說</summary><div></div></details>`).join('')}
     <div class="next" style="justify-content:flex-start">${nextToday()}<a class="btn" href="#/wrong">錯題本</a><a class="btn quiet" href="#/toefl">托福模擬</a></div>`,'托福模擬結果');
    /* 解說打開時才產生 */
    $$('.tfr',main).forEach(d=>d.ontoggle=()=>{const b=$('div',d);if(!d.open||b.dataset.ok)return;b.dataset.ok=1;b.innerHTML=st.q.map((x,k)=>TTYPE[x[0]][1]===d.dataset.r?`<section>${tReview(x,st.a[k],1,st.h?.[k])}</section>`:'').join('');tBind(b)});window.scrollTo(0,0);main.focus({preventScroll:true})};
  onLeave(()=>{keep();over=true;clearInterval(iv);stop()});step()}

/* ---------- 解說 ---------- */
function tReview([t,i,j],a,all,h){const X=TOEFL[t][i],name=all?`<h3 class="th">${TTYPE[t][0]}${X.t&&/^(cw|ap|rd)$/.test(t)?`：<span class="en" lang="en">${esc(X.t)}</span>`:X.t?'：'+esc(X.t):''}</h3>`:'';
  if(t==='cw'){const g=tGaps(X.b);let n=-1;const miss=[];const h=X.b.split(/(\{.+?\})/).map(p=>{if(p[0]!=='{')return en(p);n++;const w=g[n],v=a?.[n]||'';if(tFit(w,v))return `<span class="gap in">${en(w)}</span>`;miss.push(w);return `${v?`<s class="bad">${esc(v.toLowerCase().startsWith(w.slice(0,tCut(w)).toLowerCase())&&v.length>w.length-tCut(w)?v:w.slice(0,tCut(w))+v)}</s> `:''}<span class="gap err">${en(w)}</span>`}).join('');
    const ids=[...new Set(miss.map(w=>find(w)).filter(k=>k!==undefined&&!boxOf(k)))];
    return `${name}${all?'':`<div class="fb ${miss.length?'mid':''}" role="status"><p><b>補對 ${g.length-miss.length} 格，共 ${g.length} 格</b></p></div>`}<div class="prose en" lang="en"><p>${h}</p></div><p class="muted">${esc(X.c)}</p>${ids.length?`<button class="btn" data-tw="${ids.join()}">把補錯的字加入複習（${ids.length}）</button>`:''}`}
  if(tMC(t)){const qs=tQs(t,i),L=t==='lr'?[[i%2,X[0]]]:t==='rd'||t==='ap'?null:tLines(t,X),r=qs.filter((_,k)=>a?.[k]===0).length;
    const body=!L?`<details class="passage" ${all?'':'open'}><summary>${all?'看原文':'原文'}</summary>${t==='rd'?`<p class="en" lang="en"><b>${esc(X.t)}</b></p>`:''}<div class="prose en" lang="en">${X.b.map(p=>`<p>${en(p)}</p>`).join('')}</div></details>`
      :`<div class="row"><button class="btn" data-tl="${t}.${i}">${I.play}再聽一次</button><button class="btn quiet" data-tl="${t}.${i}" data-slow>慢速播放</button></div>${t==='lr'?`<p class="en" style="margin-top:12px" lang="en">${en(X[0])}</p><p class="muted">${esc(X[3])}</p>`:`<details class="passage"><summary>看文字稿</summary>${t==='lc'?X.d.map(d=>`<p><span class="en" lang="en">${en(d[1])}</span><br><span class="muted small">${esc(d[2])}</span></p>`).join(''):X.p.map((p,k)=>`<p><span class="en" lang="en">${en(p)}</span><br><span class="muted small">${esc(X.z.split('\n')[k]||'')}</span></p>`).join('')}</details>`}`;
    return `${name}${all?'':`<div class="fb ${r===qs.length?'':'mid'}" role="status"><p><b>答對 ${r} 題，共 ${qs.length} 題</b></p></div>`}${body}${qs.map((q,k)=>{const v=a?.[k];return `<div class="tfa">${t==='lr'?'':`<p class="en" lang="en"><b>${k+1}. ${en(q[0])}</b></p>`}<p class="${v===0?'yes':''}">正解：<span class="en" lang="en">${en(q[1][0])}</span></p>${v===0?'':`<p class="bad">${v==null?'沒有作答':`你的答案：<span class="en" lang="en">${esc(q[1][v])}</span>`}</p>`}<p class="muted">${esc(q[2])}</p></div>`}).join('')}`}
  if(t==='bs'){const ok=bsOk(X,a),f=bsFull(X);return `${name}${all?'':`<div class="fb ${ok?'':'no'}" role="status"><p><b>${ok?'答對了':'順序不對'}</b></p></div>`}<div class="tfa"><p class="en" lang="en">${en(X[0])}</p><p class="${ok?'yes':''}"><span class="en" lang="en">${en(f)}</span> ${sayBtn(f)}</p>${ok?'':`<p class="bad">${a?.length?`你排的：<span class="en" lang="en">${esc(bsSay(X,a))}</span>`:'沒有作答'}</p>`}<p class="muted">${esc(X[3])}</p>${ok?'':`<button class="btn quiet" data-tk="${i}">加入整句複習</button>`}</div>`}
  const mend=x=>x?`<button class="btn" data-tm="${esc(x)}" data-tv="${t==='si'?1:''}">看文法批改</button><div class="tmd"></div>`:'';
  if(t==='em'||t==='ad'){const n=tWords(a?.t),c=tChecks[t](i);return `${name}<ul class="checks"><li class="${n>=TWORD[t]?'y':''}">寫了 ${n} 字，建議至少 ${TWORD[t]} 字</li>${c.map((x,k)=>`<li class="${a?.c?.[k]?'y':''}">${esc(x)}</li>`).join('')}</ul>${n?`<div class="ex"><p class="en own" lang="en">${esc(a.t)}</p></div>${mend(a.t)}`:'<p class="muted">這一題沒有寫。</p>'}<h3 class="th">可用句型</h3><p class="en" lang="en">${X.h.map(esc).join('<br>')}</p><details class="passage" ${all?'':'open'}><summary>參考範文</summary><div class="prose en" lang="en">${X.a.map(p=>`<p>${en(p)}</p>`).join('')}</div></details>`}
  if(t==='sr'){const x=X.l[j];return `${all&&j?'':name}<div class="tfa"><p><span class="en" lang="en">${en(x[0])}</span> ${sayBtn(x[0])}</p><p class="muted">${esc(x[1])}</p><p class="${a>=80?'yes':'bad'}">${a==null?'跳過了':`相符 ${a}%`}</p>${h?`<p class="muted small">系統聽到：<span class="en" lang="en">${esc(h)}</span></p>`:''}</div>`}
  const x=X.q[j];return `${all&&j?'':name}<div class="tfa"><p class="en" lang="en"><b>${en(x[0])}</b></p><p class="muted">${esc(x[1])}</p>${a==null?'<p class="bad">跳過了</p>':`<ul class="checks"><li class="${a.s>=30?'y':''}">說了 ${a.s||0} 秒，建議說滿 30 秒</li>${tChecks.si().map((c,k)=>`<li class="${a.c?.[k]?'y':''}">${c}</li>`).join('')}</ul>${a.t?`<p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(a.t,true))}</p>${mend(a.t)}`:''}`}<details class="passage" ${all?'':'open'}><summary>參考回答</summary><p class="en" lang="en">${en(x[2])} ${sayBtn(x[2])}</p></details></div>`}
function tBind(el){const each=(s,f)=>$$(s,el).forEach(b=>b.onclick=()=>f(b));
  each('[data-tl]',b=>{const [t,i]=b.dataset.tl.split('.');say(t==='lr'?[[i%2,TOEFL.lr[i][0]]]:tLines(t,TOEFL[t][i]),'slow' in b.dataset?.75:1)});
  each('[data-tw]',b=>{b.dataset.tw.split(',').forEach(i=>addReview(+i));b.disabled=true;toast('已加入複習')});
  each('[data-tk]',b=>{const x=TOEFL.bs[b.dataset.tk],r=addSent(bsFull(x),x[3],'z');b.disabled=true;toast(SAYS[r])});
  each('[data-tm]',b=>{$$('.tmd',main).forEach(x=>{x.innerHTML='';x.previousElementSibling.hidden=false});b.hidden=true;showMend(b.nextElementSibling,b.dataset.tm,{voice:!!b.dataset.tv})})}
/* 錯題本重考一題：閱讀附原文，聽力附播放鈕 */
const tItem=o=>{const [q,opts,w]=o.q,t=o.y,X=TOEFL[t][o.x],base={t:'choice',qk:1,ref:['q',QKEY.get(o.q)],oen:1,opts,on:ok=>markQ(o.q,ok),sum:`<span class="en">${esc(q)}</span>　${esc(opts[0])}`,why:`<p>${esc(w)}</p>`};
  if(t==='lr')return {...base,say:q,head:`<p class="ask">聽一句話，選出最合適的回應。</p><div class="row"><button type="button" class="btn" data-say="${esc(q)}">${I.play}播放</button></div>`,why:`<p><span class="en" lang="en">${en(q)}</span><br>${esc(X[3])}</p><p>${esc(w)}</p>`};
  const ask=`<p class="ask en" lang="en">${en(q)}</p>`;if(t==='rd'||t==='ap')return {...base,head:`<details class="passage" open><summary>托福${TTYPE[t][0]}：<span class="en" lang="en">${esc(X.t)}</span></summary><div class="prose en" lang="en">${X.b.map(p=>`<p>${en(p)}</p>`).join('')}</div></details>${ask}`};
  return {...base,head:`<p class="muted">托福${TTYPE[t][0]}：${esc(X.t)}</p><div class="row" style="margin-bottom:14px"><button type="button" class="btn" data-tfl="${t}.${o.x}">${I.play}播放</button><button type="button" class="btn quiet" data-tfl="${t}.${o.x}" data-slow>慢速播放</button></div>${ask}`}};
/* 接續用的檢查：清單、答案和時間都要在合理範圍 */
const tGood=x=>{const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;return Array.isArray(x.q)&&x.q.length>0&&x.q.length<80&&x.q.every(s=>Array.isArray(s)&&tHas(s[0],s[1])&&(/^s/.test(s[0])||s[2]===undefined||(s[2]===1&&!!TMOD[TTYPE[s[0]][1]]))&&(!/^s/.test(s[0])||(s[0]==='sr'?TOEFL.sr[s[1]].l:TOEFL.si[s[1]].q)[s[2]]))&&int(x.k,0,x.q.length-1)&&int(x.left,0,12e5)&&int(x.on,0,1)&&(x.m===undefined||(typeof x.m==='object'&&x.m!==null&&Object.keys(x.m).every(k=>(k==='r'||k==='l')&&int(x.m[k],1,2))))&&Array.isArray(x.a)&&x.a.length<=x.q.length&&
  x.a.every((a,k)=>{const t=x.q[k][0];if(a===null)return true;if(t==='sr')return int(a,0,100);if(/^(em|ad|si)$/.test(t))return typeof a==='object'&&typeof a.t==='string'&&a.t.length<=6000&&(a.s===undefined||int(a.s,0,120))&&(a.c===undefined||Array.isArray(a.c));if(!Array.isArray(a))return false;
    return t==='cw'?a.length<=10&&a.every(v=>typeof v==='string'&&v.length<=30):t==='bs'?a.length<=9&&a.every(v=>int(v,0,8)):a.every(v=>v===null||int(v,0,3))})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tfl]');if(!b)return;const [t,i]=b.dataset.tfl.split('.');say(tLines(t,TOEFL[t][i]),'slow' in b.dataset?.75:1)});
