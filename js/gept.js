/* 英檢初級、中級模擬考。和托福模擬一樣一次一個畫面，共用 toefl.js 的打散、字數和計分小工具 */

/* 題型：[名稱, 科別, 編號起點, 短版幾題, 全長幾題, 說明, 怎麼作答]。代號第一個字母 e 是初級、m 是中級。
   編號用在成績（G 加數字）和錯題本（G 數字.第幾題）。全長的題數和正式考試相同 */
const GT={ep:['看圖辨義','l',0,3,5,'看圖片，聽問題和三個選項','ear'],eq:['問答','l',50,5,10,'聽一句話，選出最合適的回應','ear'],ed:['簡短對話','l',100,5,10,'聽兩個人的對話，回答問題','ear'],et:['短文聽解','l',150,3,5,'聽一段短文，選出正確的圖片','ear'],
  ev:['詞彙','r',200,5,10,'選出最適合空格的字','mc'],ec:['段落填空','r',300,1,2,'一篇短文，四個空格','mc'],er:['閱讀理解','r',350,2,4,'公告、信件或文章，每篇 3 題','mc'],
  ew:['句子改寫','w',400,3,5,'照指示改寫句子','type'],eb:['句子合併','w',450,3,5,'把兩句合成一句','type'],eo:['重組','w',500,3,5,'把字塊排成正確的句子','order'],eg:['段落寫作','w',550,1,1,'看三張圖，寫約 50 字的短文','paper'],
  es:['複誦','s',600,3,5,'聽一句，照樣說一次','voice'],el:['朗讀句子','s',650,3,5,'看著句子唸出來','voice'],ex:['朗讀短文','s',700,1,1,'看著短文唸出來','voice'],ea:['回答問題','s',750,4,7,'聽問題後回答，每題 15 秒','voice'],
  mp:['看圖辨義','l',1000,3,5,'看圖表或告示，聽問題和四個選項','ear'],mq:['問答','l',1050,5,10,'聽一句話，選出最合適的回應','ear'],md:['簡短對話','l',1100,5,10,'聽兩個人的對話，回答問題','ear'],mt:['簡短談話','l',1150,5,10,'聽廣播、留言等談話，回答問題','ear'],
  mv:['詞彙','r',1200,5,10,'選出最適合空格的字','mc'],mc:['段落填空','r',1300,1,2,'一篇短文，五個空格','mc'],mr:['閱讀理解','r',1350,2,5,'公告、信件或文章，每篇 3 題','mc'],
  mz:['中譯英','w',1400,1,1,'把一段中文翻成英文','paper'],my:['英文作文','w',1450,1,1,'照題目寫約 120 字','paper'],
  ml:['朗讀短文','s',1500,1,2,'看著短文唸出來','voice'],ma:['回答問題','s',1550,5,10,'聽問題後回答，前半每題 15 秒，後半每題 30 秒','voice'],mi:['看圖敘述','s',1600,1,1,'看圖說一分半鐘','voice']};
const GV={e:'初級',m:'中級'},GNO={e:1,m:2};
/* 閱讀和寫作計時（分鐘）：[短版, 全長]。聽力照播放的速度走，口說每題自己計時 */
const GMIN={e:{r:[18,35],w:[25,40]},m:{r:[20,45],w:[40,40]}},GTOT={e:{l:[10,20],s:[6,10]},m:{l:[14,30],s:[10,15]}};
const gSec=t=>GT[t][1],gKind=t=>GT[t][6],gOf=(v,s)=>Object.keys(GT).filter(t=>t[0]===v&&(!s||GT[t][1]===s)),gHas=(t,i)=>typeof t==='string'&&Object.hasOwn(GT,t)&&Number.isInteger(i)&&!!GEPT[t][i];
const gQs=(t,i)=>{const x=GEPT[t][i];return /^.[qv]$/.test(t)?[x]:Array.isArray(x.q[0])?x.q:[x.q]};
GEPT.et.forEach(x=>{x.q[1]=x.q[1].map(o=>o.join(' '))});
for(const t in GT)if(/^(ear|mc)$/.test(gKind(t)))GEPT[t].forEach((_,i)=>gQs(t,i).forEach((q,j)=>regQ(`G${GT[t][2]+i}.${j}`,q,{t:'G',i:GT[t][2]+i,y:t,x:i,n:GV[t[0]]+GT[t][0],h:'#/gept/'+t})));
const gPick=(t,n)=>{const k=i=>S.done['G'+(GT[t][2]+i)]?.t||0;return shuffle(GEPT[t].map((_,i)=>i)).sort((a,b)=>k(a)-k(b)).slice(0,n)};
/* 中級回答問題的前五題是 15 秒、後五題 30 秒，照這個順序出 */
const gSteps=(types,full)=>types.flatMap(t=>{const a=gPick(t,GT[t][full?4:3]);return (t==='ma'?a.sort((x,y)=>x-y):a).map(i=>[t,i])});

/* ---------- 圖片：照題庫的指令畫成 SVG ---------- */
function gPic(x){const tb=x.g.find(o=>o[0]==='h');if(tb)return chartHtml({k:'Timetable',h:tb[1],r:tb.slice(2)});
  const txt=(s,a,b,z)=>`<text x="${a}" y="${b}" font-size="${z}">${esc(s)}</text>`,line=(a,b,c,d)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
  const one=([k,...a])=>{if(k==='e'||k==='t')return txt(...a);if(k==='r')return `<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" rx="3"/>`;if(k==='l')return line(...a);
    if(k==='k'){const p=(deg,r)=>[160+r*Math.sin(deg*Math.PI/180),95-r*Math.cos(deg*Math.PI/180)].map(n=>n.toFixed(1)),[h,m]=a;return `<circle cx="160" cy="95" r="84"/>${Array.from({length:12},(_,n)=>txt(n+1,...p((n+1)*30,68),16)).join('')}<g class="hand">${line(160,95,...p((h%12+m/60)*30,38))}${line(160,95,...p(m*6,56))}</g>`}
    if(k==='b'){const D=a[0],top=Math.max(...D.map(d=>d[1])),w=260/D.length;return line(30,160,300,160)+D.map(([n,v],i)=>{const h=Math.round(105*v/top),cx=40+w*(i+.5);return `<rect class="col" x="${(cx-w*.3).toFixed(1)}" y="${160-h}" width="${(w*.6).toFixed(1)}" height="${h}" rx="3"/>${txt(v,cx.toFixed(1),148-h,13)}${txt(n,cx.toFixed(1),175,14)}`}).join('')}
    if(k==='n'){const L=a[0];return `<rect x="20" y="20" width="280" height="150" rx="8"/>${L.map((s,i)=>txt(s,160,(95+(i-(L.length-1)/2)*40).toFixed(0),i?17:22)).join('')}`}return ''};
  return `<svg class="gpc" viewBox="0 0 320 190" role="img" aria-label="圖片：${esc(x.z||'')}">${x.g.map(one).join('')}</svg>`}
const gPics=x=>`<div class="gps">${x.g.map((g,i)=>gPic({g,z:`第 ${i+1} 張`})).join('')}</div>`;

/* ---------- 播放內容與作答檢查 ---------- */
const gOrd=(t,i,j,seed)=>tOrder(gQs(t,i)[j][1].length,seed+GT[t][2]+i*11+j);
/* 看圖題的選項只用聽的，照畫面上的順序唸 */
const gLines=(t,i,ord)=>{const x=GEPT[t][i],q=gQs(t,i)[0];if(/^.q$/.test(t))return [[i%2,q[0]]];const a=/^.p$/.test(t)?[]:x.d?x.d.map(d=>[d[0],d[1]]):x.p.map(p=>[x.v,p]);a.push([x.v===0?1:0,q[0]]);if(/^.p$/.test(t))(ord||q[1].map((_,k)=>k)).forEach((o,k)=>a.push([1,'ABCD'[k]+'. '+q[1][o]]));return a};
const gTypeOk=(x,a)=>{const v=plain(String(a||''));return !!v&&x[3].some(s=>v===plain(s)||v===plain(x[2]+' '+s))};
const GLEN={eg:50,mz:40,my:120};
/* 口說：[秒數, 說明, 考試的準備時間]。有 listen 的先播放 */
const gVoice=(t,i)=>t==='es'?{lim:Math.max(8,Math.round(5+tWords(GEPT.es[i][0])*.45)),listen:1,same:1,tip:'聽一句，照樣說一次。'}:t==='el'?{lim:12,same:1,tip:'把這句話唸出來。'}:t==='ex'?{lim:60,same:1,tip:'先默唸一次，準備好再開始唸。'}:t==='ml'?{lim:120,same:1,tip:'先看一遍。正式考試有 1 分鐘準備，2 分鐘朗讀。'}:t==='mi'?{lim:90,tip:'看圖說說你看到什麼。正式考試有 30 秒準備，1 分 30 秒回答。'}:{lim:t==='ma'&&i>4?30:15,listen:1,tip:'聽完問題就開始回答。'};
const gChecks=(t,i)=>GEPT[t][i].b||['有直接回答問題','句子完整，不只回答一兩個字'];
function gScore([t,i],a){const k=gKind(t);if(k==='ear'||k==='mc'){const q=gQs(t,i);return [q.filter((_,j)=>a?.[j]===0).length,q.length]}if(k==='type')return [gTypeOk(GEPT[t][i],a)?1:0,1];if(k==='order')return [bsOk(GEPT[t][i],a)?1:0,1];
  const V=k==='voice'&&gVoice(t,i);if(V&&V.same)return [Number.isInteger(a)?a:0,100];const n=gChecks(t,i).length,c=(a?.c||[]).slice(0,n).filter(Boolean).length;if(V)return [a?c+((a.s||0)>=V.lim/2?1:0):0,n+1];
  const w=tWords(a?.t);return [w<10?0:c+(w>=GLEN[t]*.9?1:0)+(Mend.run(a.t.slice(0,6000)).hard<=2?1:0),n+2]}
/* 聽力和閱讀照題數算。寫作照正式考試的比重：初級單句和段落各半，中級翻譯四成、作文六成。口說各題型平均 */
function gResult(q,a){const r={};for(const s of 'lrws'){const L=q.map((x,k)=>[x,a[k]]).filter(([x])=>gSec(x[0])===s);if(!L.length)continue;const P=L=>tPct(L.map(([x,v])=>gScore(x,v))),by=f=>P(L.filter(([x])=>f(x[0])));
  r[s]=s==='r'||s==='l'?P(L):s==='w'?Math.round(L[0][0][0][0]==='e'?(by(t=>t!=='eg')+by(t=>t==='eg'))/2:by(t=>t==='mz')*.4+by(t=>t==='my')*.6):Math.round(avg([...new Set(L.map(([x])=>x[0]))].map(t=>by(u=>u===t))))}return r}

/* ---------- 首頁 ---------- */
let gFull=0;
function geptPage(a){if(Object.hasOwn(GT,a??''))return runGept({v:a[0],z:0,q:gSteps([a]),k:0,a:[],left:0,on:1,p:a});
  const v=a==='e'||a==='m'?a:level()<=2?'e':'m',f=gFull,mins=s=>(GMIN[v][s]||GTOT[v][s])[f],tot=[...'lrws'].reduce((n,s)=>n+mins(s),0),H=S.gept.filter(m=>m.v===GNO[v]),cnt=s=>gOf(v,s).map(t=>GT[t][0]+' '+GT[t][f?4:3]+(/^(.[cr]|ex|ml)$/.test(t)?' 篇':' 題')).join('、');
  const seen=t=>{const A=GEPT[t],n=A.filter((_,i)=>S.done['G'+(GT[t][2]+i)]).length;return n?`<span class="tag ${n===A.length?'ok':''}">練過 ${n} / ${A.length}</span>`:'<span class="tag">未練習</span>'};
  view(`<h1>英檢模擬</h1><p class="lead">照全民英檢初級和中級的題型出題。題目為自行編寫，不是官方試題，結果只看答對率。</p>${Resume.box('g')}
   ${tabs('#/gept',v,[['e','初級'],['m','中級']])}
   <div class="seg" role="group" aria-label="題數"><button data-gf="0" aria-pressed="${!f}">短版</button><button data-gf="1" aria-pressed="${!!f}">全長</button></div>
   <button class="btn main" id="go">考${GV[v]}四科（約 ${tot} 分鐘）</button><p class="small muted" style="margin-top:12px">${f?'全長的聽力和閱讀題數與正式考試相同。題庫只夠考一次，再考會遇到做過的題目。':'短版大約是正式考試一半的題數，可以考兩次不重複。'}中途離開會記住進度，7 天內可以接著考。</p>
   <h2>只考一科</h2><ul class="list">${[...'lrws'].map(s=>`<li><button class="item" data-gs="${s}"><span>${TSEC[s][0]}<small>${cnt(s)}，約 ${mins(s)} 分鐘</small></span><span class="go" aria-hidden="true">›</span></button></li>`).join('')}</ul>
   <h2>單練一種題型</h2><p class="muted">不計時，聽力可以重播，做完馬上看解說。</p>${[...'lrws'].map(s=>`<h3 class="th">${TSEC[s][0]}</h3><ul class="list">${gOf(v,s).map(t=>`<li><a class="item" href="#/gept/${t}"><span>${GT[t][0]}<small>${GT[t][5]}</small></span>${seen(t)}</a></li>`).join('')}</ul>`).join('')}
   ${H.length?`<h2>${GV[v]}過去的結果</h2><div class="tw"><table class="res"><thead><tr><th>日期</th>${[...'lrws'].map(s=>`<th>${TSEC[s][0]}</th>`).join('')}</tr></thead><tbody>${H.slice(-8).reverse().map(m=>`<tr><td>${tDate(m)}</td>${[...'lrws'].map(s=>`<td>${m[s]==null?'沒有考':m[s]+'%'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}
   <h2>正式考試</h2><p class="muted">${v==='e'?'初級分兩個階段。聽力 30 題約 20 分鐘，閱讀 30 題 35 分鐘，寫作 40 分鐘，口說約 10 分鐘。':'中級分兩個階段。聽力 35 題約 30 分鐘，閱讀 35 題 45 分鐘，寫作 40 分鐘，口說約 15 分鐘。'}聽力和閱讀滿分各 120 分，兩科合計 160 分以上，而且每科都有 72 分以上才通過。規定可能調整，報名前請看官方公告。</p>`,'英檢模擬');
  const start=s=>{if(Resume.get().g&&!confirm('上次的英檢模擬還沒考完，要放棄並重新開始嗎？'))return;Resume.drop('g');const q=gSteps([...s].flatMap(x=>gOf(v,x)),f);runGept({v,z:f,q,k:0,a:[],left:(GMIN[v][s[0]]?.[f]||0)*6e4,on:0})};
  $('#go').onclick=()=>start('lrws');on('[data-gs]',e=>start(e.dataset.gs));on('[data-gf]',e=>{gFull=+e.dataset.gf;geptPage(v);$(`[data-gf="${gFull}"]`).focus({preventScroll:true})});Resume.bind()}

/* ---------- 考試進行。st={v:級別, z:全長是 1, q:畫面清單, k:第幾個, a:答案, left:這科剩餘毫秒, on:這科開始了沒, p:單練的題型} ---------- */
function runGept(st){const N=st.q.length,prac=!!st.p,home='#/gept/'+st.v,seed=st.q[0][1]+N;let iv,end=0,over=false,grab=()=>{},stop=()=>{};
  const sec=k=>gSec(st.q[k][0]),lim=s=>prac?0:(GMIN[st.v][s]?.[st.z]||0)*6e4,hold=()=>{if(end)st.left=Math.max(1000,end-Date.now());end=0};
  const keep=()=>{if(over||prac||(!st.k&&!st.on))return;grab();if(end)st.left=Math.max(1000,end-Date.now());Resume.put('g',{v:st.v,z:st.z,q:st.q,k:st.k,a:st.a.slice(0,N).map(x=>x??null),left:Math.round(st.left),on:st.on})};
  const halt=()=>{clearInterval(iv);stop();stop=()=>{};stopSay()};
  const mark=k=>{const [t,i]=st.q[k];if(st.a[k]==null)return;const [x,y]=gScore(st.q[k],st.a[k]);S.done['G'+(GT[t][2]+i)]={s:Math.round(100*x/y),t:today()}};
  const score=k=>{const [t,i]=st.q[k],a=st.a[k],kind=TSEC[gSec(t)][1],K=gKind(t);if(a==null)return;if(K==='ear'||K==='mc')gQs(t,i).forEach((q,j)=>{if(a[j]==null)return;logAnswer(kind,a[j]===0);markQ(q,a[j]===0)});else{const [x,y]=gScore(st.q[k],a);logAnswer(kind,x/y>=.6)}};
  /* 換科就重新計時並先看說明；時間用完（left 是 0）直接跳到下一科 */
  const move=n=>{hold();halt();grab=()=>{};const s=sec(st.k);if(n>st.k){mark(st.k);save();if(lim(s)&&!st.left)while(n<N&&sec(n)===s)n++}st.k=n;if(n>=N)return finish();if(sec(n)!==s){st.left=lim(sec(n));st.on=0}keep();step()};
  const timeUp=()=>{const t=st.q[st.k][0];grab();grab=()=>{};toast('時間到');halt();end=0;st.left=0;if(gKind(t)==='paper'&&st.a[st.k]?.t){st.a[st.k]={...st.a[st.k],d:1};keep();return step()}move(st.k+1)};
  const next=()=>{grab();if(!prac)return move(st.k+1);halt();mark(st.k);save();score(st.k);grab=()=>{};const k=st.k;frame(`<div id="rv">${gReview(st.q[k],st.a[k],0,st.h?.[k])}</div><div class="next"><button class="btn main" id="nx">${k+1<N?'下一題':'完成'}</button></div>`);gBind($('#rv'));$('#nx').onclick=()=>{st.k++;if(st.k>=N)finish();else step()};$('#nx').focus({preventScroll:true});window.scrollTo(0,0)};
  const frame=h=>{const t=st.q[st.k][0],s=sec(st.k),A=st.q.map((_,k)=>k).filter(k=>sec(k)===s);view(`<div class="top tft"><button class="btn quiet" id="quit">離開</button><b>${GT[t][0]}</b><span id="clock" role="timer"></span><span class="muted">${A.indexOf(st.k)+1} / ${A.length}</span></div><div class="q" id="q">${h}</div>`,'英檢模擬');
    $('#quit').onclick=()=>{keep();if(!prac)toast('已記住進度，可以從首頁接著考');go(home)}};
  const tick=()=>{if(!lim(sec(st.k)))return;end=Date.now()+(st.left||1000);const C=$('#clock'),f=()=>{if(!C.isConnected)return clearInterval(iv);const s=Math.max(0,Math.ceil((end-Date.now())/1000));C.textContent=`剩 ${s/60|0}:${String(s%60).padStart(2,'0')}`;C.classList.toggle('red',s<=60);if(!s){clearInterval(iv);timeUp()}else if(s%5===0)keep()};f();iv=setInterval(f,500)};
  /* 閱讀和單句寫作可以回上一頁，寫完的段落不能 */
  const prev=()=>{if(prac||!st.k||sec(st.k-1)!==sec(st.k)||!lim(sec(st.k)))return false;return !st.a[st.k]?.d&&gKind(st.q[st.k-1][0])!=='paper'},last=()=>!prac&&(st.k+1>=N||sec(st.k+1)!==sec(st.k));
  const nextBtn=(l,back=prev())=>`<div class="next">${back?'<button class="btn quiet" id="pv">上一頁</button>':''}<button class="btn main" id="nx">${l||(last()?'交出這一科':prac?'檢查':'下一題')}</button></div>`;
  const bindNext=()=>{$('#nx').onclick=next;if($('#pv'))$('#pv').onclick=()=>{grab();hold();grab=()=>{};halt();st.k--;keep();step()}};

  const intro=s=>{const T1=[...new Set(st.q.map(x=>x[0]).filter(t=>gSec(t)===s))],tip={l:'每題只播放一次。圖片和選項會先出現，可以先看。建議戴耳機。',r:'可以回上一頁修改。時間到會自動交卷。',w:'整科一起計時。單句的部分可以回上一頁修改。',s:'說完自動往下一題。請找安靜的地方，第一次使用時要允許瀏覽器使用麥克風。'+(SR?PRIV+'也可以改用錄音，錄音只留在這個畫面。':'')}[s],mi=lim(s)/6e4;
    view(`<div class="top"><button class="btn quiet" id="quit">離開</button><b style="margin-left:auto">英檢${GV[st.v]}模擬</b></div><div class="q" id="q"><h1>${TSEC[s][0]}</h1><p class="lead">${tip}</p><ul class="lesson">${T1.map(t=>`<li><b>${GT[t][0]}</b>：${GT[t][5]}</li>`).join('')}</ul>${mi?`<p>這一科共 ${mi} 分鐘。</p>`:''}<div class="next"><button class="btn main" id="nx">開始${TSEC[s][0]}</button></div></div>`,'英檢模擬');
    $('#quit').onclick=()=>{keep();go(home)};$('#nx').onclick=()=>{st.on=1;keep();step()};window.scrollTo(0,0)};

  /* 選擇題。看圖題只顯示 A、B、C，內容用聽的；短文聽解的選項是圖案 */
  const mc=(t,i)=>gQs(t,i).map((q,j)=>{const blind=/^.p$/.test(t),pic=t==='et',ask=/^.[cv]$/.test(t)?`<p class="ask en" lang="en">${t[1]==='c'?`(${j+1}) `:''}${esc(t[1]==='c'?'':q[0])}</p>`:/^.r$/.test(t)?`<p class="ask en" lang="en">${j+1}. ${esc(q[0])}</p>`:'';
    return `<div class="block" data-q="${j}">${ask}<div class="opts ${pic?'pics':''}">${gOrd(t,i,j,seed).map((o,n)=>{const on=st.a[st.k]?.[j]===o,[e,l]=pic?q[1][o].split(' '):[];return `<button class="opt ${on?'sel':''}" data-o="${o}" aria-pressed="${on}" ${pic?`aria-label="${esc(l)}"`:''}>${pic?`<span class="emo" aria-hidden="true">${e}</span>`:blind?`<b>${'ABCD'[n]}</b>`:`<span class="en" lang="en">${esc(q[1][o])}</span>`}</button>`}).join('')}</div></div>`}).join('');
  const bindMc=n=>{const v=Array.from({length:n},(_,j)=>st.a[st.k]?.[j]??null);grab=()=>{if(v.some(x=>x!=null))st.a[st.k]=v};$$('[data-q]',main).forEach(b=>$$('.opt',b).forEach(o=>o.onclick=()=>{v[+b.dataset.q]=+o.dataset.o;$$('.opt',b).forEach(x=>{x.classList.toggle('sel',x===o);x.setAttribute('aria-pressed',x===o)});keep()}))};

  const show={
    ear(t,i){const x=GEPT[t][i],L=gLines(t,i,/^.p$/.test(t)?gOrd(t,i,0,seed):null);let again=prac?99:1;
      frame(`<p class="muted">${GT[t][5]}。</p>${x.g?gPic(x):''}<div class="row" style="margin-bottom:14px"><p id="ps" role="status" style="margin:0">正在播放</p><button class="btn quiet" id="rp">${prac?I.play+'再聽一次':'沒有聲音，再播一次'}</button></div>${mc(t,i)}${nextBtn()}`);
      let tm;const open=()=>{clearTimeout(tm);if($('#ps'))$('#ps').textContent='播完了，請作答'},play=()=>{clearTimeout(tm);$('#ps').textContent='正在播放';tm=setTimeout(open,4000+L.reduce((s,y)=>s+y[1].length,0)*115/S.set.rate);say(L,1,null,open)};
      stop=()=>clearTimeout(tm);$('#rp').onclick=e=>{if(!again)return;again--;if(!again)e.currentTarget.disabled=true;play()};bindMc(1);bindNext();play()},
    mc(t,i){const x=GEPT[t][i],n=gQs(t,i).length;frame(`${t[1]==='v'?'<p class="muted">選出最適合空格的字。</p>':`<p class="muted">${esc(x.k)}</p><div class="ex tfp"><h3 class="en" lang="en">${esc(x.t)}</h3><div class="prose en" lang="en">${t[1]==='c'?clozeHtml(x,-1,true):x.b.map(p=>`<p>${esc(p)}</p>`).join('')}</div></div>`}${mc(t,i)}${nextBtn()}`);bindMc(n);bindNext()},
    type(t,i){const x=GEPT[t][i];frame(`<p class="muted">${esc(x[1])}，把句子寫完。</p><div class="ex"><p class="en" lang="en">${esc(x[0])}</p></div><label class="nl en" for="tx" lang="en">${esc(x[2])} …</label><textarea id="tx" lang="en" rows="2" maxlength="300" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>${nextBtn()}`);
      const tx=$('#tx');tx.value=typeof st.a[st.k]==='string'?st.a[st.k]:'';grab=()=>{st.a[st.k]=tx.value.trim()?tx.value:null};tx.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();next()}};bindNext()},
    order(t,i){const x=GEPT[t][i],C=x[1].split('|'),O=tOrder(C.length,seed+i*5+3);if(O.every((o,k)=>o===k))O.reverse();const out=Array.isArray(st.a[st.k])?[...st.a[st.k]]:[];
      frame(`<p class="muted">排出通順的句子。</p><div class="tiles out" aria-label="你的句子" lang="en"></div><div class="tiles in" aria-label="可用的字塊" lang="en"></div><p><button class="btn quiet" id="clr">全部清除</button></p>${nextBtn()}`);
      const cap=s=>s[0].toUpperCase()+s.slice(1),draw=()=>{$('.out',main).innerHTML=out.map((k,n)=>`<button class="tile" data-u="${n}">${esc(n?C[k]:cap(C[k]))}</button>`).join('')+(out.length?`<span class="en end" aria-hidden="true">${esc(x[2])}</span>`:'');$('.in',main).innerHTML=O.filter(k=>!out.includes(k)).map(k=>`<button class="tile" data-n="${k}">${esc(C[k])}</button>`).join('');on('[data-n]',b=>{out.push(+b.dataset.n);draw()});on('[data-u]',b=>{out.splice(+b.dataset.u,1);draw()})};draw();
      grab=()=>{st.a[st.k]=out.length?[...out]:null};$('#clr').onclick=()=>{out.length=0;draw()};bindNext()},
    paper(t,i){const x=GEPT[t][i],A=st.a[st.k]||{t:''};if(A.d)return check(t,i,A);
      frame(`<div class="ex"><p>${esc(x.s||x.z)}</p></div>${t==='eg'?gPics(x):''}<label class="nl" for="tx">${t==='mz'?'你的翻譯':'你的文章'}</label><textarea id="tx" lang="en" style="min-height:220px" maxlength="6000" spellcheck="false" autocapitalize="sentences"></textarea><p class="muted small" id="wc"></p>${nextBtn('寫完了')}`);
      const tx=$('#tx');tx.value=A.t;const wc=()=>$('#wc').textContent=`${tWords(tx.value)} 字${t==='mz'?'。':`，題目要求約 ${GLEN[t]} 字。`}`;wc();grab=()=>{st.a[st.k]=tx.value.trim()?{t:tx.value}:null};tx.oninput=wc;bindNext();
      $('#nx').onclick=()=>{if(tWords(tx.value)<10&&!confirm('還沒有寫多少內容，確定要往下嗎？'))return;if(!prac)hold();halt();grab=()=>{};st.a[st.k]={t:tx.value,d:1};keep();step()}},
    voice(t,i){talk1(t,i)}};
  const check=(t,i,A,extra='')=>{const L=gChecks(t,i);clearInterval(iv);end=0;
    frame(`<h2 style="margin-top:0">自己檢查一下</h2><p class="muted">有做到的打勾。這些項目程式沒辦法判斷，請照實際情況勾選。</p>${extra||`<div class="ex"><p class="en own" lang="en">${esc(A.t)||'（沒有寫）'}</p></div>`}<div class="cks">${L.map((c,k)=>`<label class="ck"><input type="checkbox" data-c="${k}" ${A.c?.[k]?'checked':''}> ${esc(c)}</label>`).join('')}</div>${nextBtn(prac?'看解說':'繼續',false)}`);
    grab=()=>{st.a[st.k]={...A,d:1,c:$$('[data-c]',main).map(e=>e.checked?1:0)}};$$('[data-c]',main).forEach(e=>e.onchange=keep);bindNext();keep();window.scrollTo(0,0)};

  /* 口說：要聽的先播放，再用語音辨識、錄音或只計時來說 */
  const talk1=(t,i)=>{const x=GEPT[t][i],V=gVoice(t,i),txt=Array.isArray(x)?x[0]:'',A=st.a[st.k],heard=s=>s?`<p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(s,true))}</p>`:'',q=V.same?'':t==='mi'?gPic(x):`<div class="ex"><p class="en" lang="en">${esc(txt)}</p><p class="muted small">${esc(x[1])}</p></div>`;if(!V.same&&A?.d)return check(t,i,A,q+heard(A.t));
    let h=null,rc=null,url=null,cd,tm,gone=false,ready=!V.listen;
    frame(`<p class="muted">${V.tip}</p>${t==='mi'?gPic(x):V.listen?'':`<div class="ex"><p class="en" lang="en" style="line-height:1.8">${esc(txt)}</p></div>`}<p class="clock" id="qc" role="timer" aria-live="off"></p><div class="row" id="qb"></div><p class="small muted" id="qm" role="status"></p><div class="row">${V.listen?`<button class="btn quiet" id="rp">${prac?I.play+'再聽一次':'沒有聲音，再播一次'}</button>`:''}<button class="btn quiet" id="sk">跳過</button></div>`);
    const C=$('#qc'),live=()=>!gone&&C.isConnected,msg=m=>{if(live())$('#qm').textContent=m};
    const clean=()=>{gone=true;clearInterval(cd);clearTimeout(tm);h?.abort();if(rc&&rc.state!=='inactive'){rc.onstop=()=>rc.stream.getTracks().forEach(z=>z.stop());rc.stop()}};stop=()=>{clean();if(url)URL.revokeObjectURL(url)};
    const count=f=>{const s0=Date.now();clearInterval(cd);const d=()=>{if(!C.isConnected)return clearInterval(cd);const r=Math.ceil(V.lim-(Date.now()-s0)/1000);C.textContent=r>0?`請說，還有 ${r} 秒`:'時間到';if(r<=0){clearInterval(cd);f()}};d();cd=setInterval(d,200);$('#qb').innerHTML=`<button class="btn main rec" id="qe">${I.mic}說完了</button>`;$('#qe').onclick=()=>{$('#qe').disabled=true;f()};if($('#rp'))$('#rp').hidden=true;return ()=>Math.min(V.lim,(Date.now()-s0)/1000)};
    const self=s=>{if(!live())return;clean();const u=url,au=u?`<audio controls src="${u}" style="width:100%"></audio>`:'';stop=()=>{if(u)URL.revokeObjectURL(u)};if(!V.same){st.a[st.k]={t:'',s:Math.round(s),d:1};return check(t,i,st.a[st.k],q+au)}
      frame(`<p class="muted">原文</p><div class="ex"><p class="en" lang="en">${esc(txt)}</p></div>${au}<p class="ask">你說的和原文一樣嗎？</p><div class="opts">${[[100,'幾乎一樣'],[60,'漏掉或說錯幾個字'],[20,'只說出一小部分']].map(([v,n])=>`<button class="opt" data-v="${v}"><span>${n}</span></button>`).join('')}</div>`);on('[data-v]',e=>{st.a[st.k]=+e.dataset.v;next()})};
    const said=(s,z)=>{if(!live())return;if(!s){clearInterval(cd);ask();return msg('沒有聽到聲音，請再說一次，或改用錄音。')}clean();if(V.same){(st.h??={})[st.k]=s;st.a[st.k]=compare(txt,s).pct;return next()}st.a[st.k]={t:s.slice(0,3000),s:Math.round(z),d:1};check(t,i,st.a[st.k],q+heard(s))};
    const ask=()=>{if(!live())return;clearTimeout(tm);ready=true;if($('#rp'))$('#rp').hidden=false;C.textContent=`輪到你說，最多 ${V.lim} 秒`;const can=navigator.mediaDevices&&window.MediaRecorder;
      $('#qb').innerHTML=`${SR?`<button class="btn main" id="b1">${I.mic}開始說</button>`:''}${can?`<button class="btn ${SR?'quiet':'main'}" id="b2">${I.mic}${SR?'改用錄音':'開始說（錄音）'}</button>`:''}<button class="btn quiet" id="b3">只計時</button>`;
      if($('#b1'))$('#b1').onclick=()=>{stopSay();const el=count(()=>h?.stop());h=hear(V.lim+1,{end:s=>said(s,el()),fail:m=>{if(!live())return;clearInterval(cd);ask();msg(m)}})};
      if($('#b2'))$('#b2').onclick=async()=>{stopSay();let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return msg('無法使用麥克風。請允許瀏覽器使用麥克風後再試，或選「只計時」。')}if(!live()){s.getTracks().forEach(z=>z.stop());return}
        const ch=[];rc=new MediaRecorder(s);let el;rc.ondataavailable=e=>ch.push(e.data);rc.onstop=()=>{s.getTracks().forEach(z=>z.stop());if(!live())return;url=URL.createObjectURL(new Blob(ch,{type:rc.mimeType}));self(el())};rc.start();el=count(()=>{if(rc.state!=='inactive')rc.stop()})};
      $('#b3').onclick=()=>{stopSay();const el=count(()=>self(el()))}};
    $('#sk').onclick=()=>{clean();st.a[st.k]=null;next()};if(!V.listen)return ask();
    let again=prac?99:1;const play=()=>{C.textContent='請先聽';clearTimeout(tm);tm=setTimeout(ask,3000+txt.length*115/S.set.rate);say([[i%2,txt]],1,null,ask)};
    $('#rp').onclick=e=>{if(!again)return;again--;if(!again)e.currentTarget.disabled=true;if(!ready)return play();say([[i%2,txt]])};play()};

  const step=()=>{halt();grab=()=>{};end=0;const [t,i]=st.q[st.k];if(!prac&&!st.on)return intro(sec(st.k));show[gKind(t)](t,i);if(!st.a[st.k]?.d)tick();window.scrollTo(0,0)};
  const finish=()=>{over=true;halt();if(!prac){Resume.drop('g');st.q.forEach((_,k)=>score(k))}const r=gResult(st.q,st.a),K=Object.keys(r),l=logDay();K.forEach(s=>{l.k[TSEC[s][1]+'!']=1});
    const line=(t,L)=>{const a=L.reduce((n,x)=>n+x[0],0),b=L.reduce((n,x)=>n+x[1],0),k=gKind(t);return k==='paper'||(k==='voice'&&!gVoice(t,0).same)?`做到 ${a} / ${b} 項`:k==='voice'?`平均相符 ${tPct(L)}%`:`答對 ${a} / ${b}`};
    if(prac){save();const t=st.p,L=st.q.map((x,k)=>gScore(x,st.a[k])),bad=/^(ear|mc)$/.test(gKind(t))&&L.some(x=>x[0]<x[1]);
      view(`<div class="q"><h1>${GT[t][0]}完成</h1><p class="lead">${line(t,L)}。${bad?'答錯的題目已收進<a href="#/wrong">錯題本</a>，明天會再考。':''}</p><div class="next" style="justify-content:flex-start"><button class="btn main" id="ag">再練一組</button><a class="btn" href="${home}">英檢模擬</a><a class="btn quiet" href="#/home">今天的練習</a></div></div>`,'英檢模擬');$('#ag').onclick=()=>geptPage(t);return window.scrollTo(0,0)}
    l.k['gmock!']=1;S.gept.push({t:Date.now(),v:GNO[st.v],...r});S.gept=S.gept.slice(-200);save();
    const both=r.l!=null&&r.r!=null,av=both?Math.round((r.l+r.r)/2):0,parts=s=>[...new Set(st.q.map(x=>x[0]).filter(t=>gSec(t)===s))].map(t=>`<tr><td>${GT[t][0]}</td><td>${line(t,st.q.map((x,k)=>[x,st.a[k]]).filter(([x])=>x[0]===t).map(([x,a])=>gScore(x,a)))}</td></tr>`).join('');
    view(`<h1>英檢${GV[st.v]}模擬結果</h1><dl class="facts">${K.map(s=>`<div><dt>${TSEC[s][0]}</dt><dd>${r[s]}%</dd></div>`).join('')}</dl><p class="muted">百分比是這次的答對率或完成度，不是英檢分數。${r.w!=null||r.s!=null?'寫作和口說有一部分是你自己勾選的。':''}</p>
     ${both?`<div class="fb ${av>=67&&Math.min(r.l,r.r)>=60?'':'mid'}"><p><b>聽力和閱讀平均 ${av}%</b></p><p>正式考試的門檻換成比例，大約是兩科平均 67%，而且每科至少 60%。題目難度不同，只能當參考。</p></div>`:''}
     ${K.map(s=>`<h2>${TSEC[s][0]}</h2><table class="res"><tbody>${parts(s)}</tbody></table><details class="tfr" data-r="${s}"><summary>看每一題的解說</summary><div></div></details>`).join('')}
     <div class="next" style="justify-content:flex-start">${nextToday()}<a class="btn" href="#/wrong">錯題本</a><a class="btn quiet" href="${home}">英檢模擬</a></div>`,'英檢模擬結果');
    $$('.tfr',main).forEach(d=>d.ontoggle=()=>{const b=$('div',d);if(!d.open||b.dataset.ok)return;b.dataset.ok=1;b.innerHTML=st.q.map((x,k)=>gSec(x[0])===d.dataset.r?`<section>${gReview(x,st.a[k],1,st.h?.[k])}</section>`:'').join('');gBind(b)});window.scrollTo(0,0);main.focus({preventScroll:true})};
  onLeave(()=>{keep();over=true;clearInterval(iv);stop()});step()}

/* ---------- 解說 ---------- */
const gPlay=(t,i)=>`<div class="row"><button type="button" class="btn" data-gpl="${t}.${i}">${I.play}播放</button><button type="button" class="btn quiet" data-gpl="${t}.${i}" data-slow>慢速播放</button></div>`;
const gText=(t,x)=>x.d?x.d.map(d=>`<p><span class="en" lang="en">${en(d[1])}</span><br><span class="muted small">${esc(d[2])}</span></p>`).join(''):`<p><span class="en" lang="en">${en(x.p.join(' '))}</span><br><span class="muted small">${esc(x.z)}</span></p>`;
const gBody=(t,x,only)=>`<p class="en" lang="en"><b>${esc(x.t)}</b></p><div class="prose en" lang="en">${t[1]==='c'?clozeHtml(x,only):x.b.map(p=>`<p>${en(p)}</p>`).join('')}</div>`;
function gReview([t,i],a,all,h){const x=GEPT[t][i],k=gKind(t),name=all?`<h3 class="th">${GT[t][0]}</h3>`:'',res=(ok,y,n)=>all?'':`<div class="fb ${ok?'':n==='順序不對'||n==='不太對'?'no':'mid'}" role="status"><p><b>${ok?y:n}</b></p></div>`,mend=(s,v)=>s?`<button class="btn" data-tm="${esc(s)}" data-tv="${v?1:''}">看文法批改</button><div class="tmd"></div>`:'';
  if(k==='ear'||k==='mc'){const qs=gQs(t,i),r=qs.filter((_,j)=>a?.[j]===0).length;
    const body=k==='ear'?`${x.g?gPic(x):''}${gPlay(t,i)}${x.d||x.p?`<details class="passage"><summary>看文字稿</summary>${gText(t,x)}</details>`:''}`:t[1]==='v'?'':`<details class="passage" ${all?'':'open'}><summary>${all?'看原文':'原文'}</summary>${t[1]==='c'?`<p class="en" lang="en"><b>${esc(x.t)}</b></p><div class="prose en" lang="en">${clozeHtml(x,99)}</div>`:gBody(t,x)}</details>`;
    return `${name}${res(r===qs.length,`答對 ${r} 題，共 ${qs.length} 題`,`答對 ${r} 題，共 ${qs.length} 題`)}${body}${qs.map((q,j)=>{const v=a?.[j];return `<div class="tfa"><p class="en" lang="en"><b>${qs.length>1?j+1+'. ':''}${en(q[0])}</b></p>${q[3]?`<p class="muted">${esc(q[3])}</p>`:''}<p class="${v===0?'yes':''}">正解：<span class="en" lang="en">${en(q[1][0])}</span></p>${v===0?'':`<p class="bad">${v==null?'沒有作答':`你的答案：<span class="en" lang="en">${esc(q[1][v])}</span>`}</p>`}<p class="muted">${esc(q[2])}</p></div>`}).join('')}`}
  if(k==='type'){const ok=gTypeOk(x,a),f=x[2]+' '+x[3][0].replace(/\b(french|mary|jane|i)\b/g,w=>w[0].toUpperCase()+w.slice(1))+(x[2]==='Did'?'?':x[2]==='How'?'!':'.');return `${name}${res(ok,'答對了','不太對')}<div class="tfa"><p class="en" lang="en">${en(x[0])}</p><p class="muted">${esc(x[1])}</p><p class="${ok?'yes':''}"><span class="en" lang="en">${en(f)}</span> ${sayBtn(f)}</p>${ok?'':`<p class="bad">${a?`你寫的：<span class="en" lang="en">${esc(a)}</span>`:'沒有作答'}</p>`}<p class="muted">${esc(x[4])}</p><p class="muted">${esc(x[5])}</p></div>`}
  if(k==='order'){const ok=bsOk(x,a),f=bsFull(x);return `${name}${res(ok,'答對了','順序不對')}<div class="tfa"><p class="${ok?'yes':''}"><span class="en" lang="en">${en(f)}</span> ${sayBtn(f)}</p>${ok?'':`<p class="bad">${a?.length?`你排的：<span class="en" lang="en">${esc(bsSay(x,a))}</span>`:'沒有作答'}</p>`}<p class="muted">${esc(x[3])}</p></div>`}
  const cks=L=>`<ul class="checks">${L.map(([y,s])=>`<li class="${y?'y':''}">${esc(s)}</li>`).join('')}</ul>`,C=gChecks(t,i).map((c,j)=>[a?.c?.[j],c]),hints=x.h?`<h3 class="th">可用句型</h3><p class="en" lang="en">${x.h.map(esc).join('<br>')}</p>`:'';
  if(k==='paper'){const n=tWords(a?.t);return `${name}<p class="muted">${esc(x.s||x.z)}</p>${cks([[n>=GLEN[t]*.9,t==='mz'?`寫了 ${n} 字`:`寫了 ${n} 字，題目要求約 ${GLEN[t]} 字`],...C])}${n?`<div class="ex"><p class="en own" lang="en">${esc(a.t)}</p></div>${mend(a.t)}`:'<p class="muted">這一題沒有寫。</p>'}${hints}<details class="passage" ${all?'':'open'}><summary>${t==='mz'?'參考翻譯':'參考範文'}</summary><div class="prose en" lang="en">${x.a.map(p=>`<p>${en(p)}</p>`).join('')}</div></details>`}
  const V=gVoice(t,i);if(V.same)return `${name}<div class="tfa"><p><span class="en" lang="en">${en(x[0])}</span> ${sayBtn(x[0])}</p><p class="muted">${esc(x[1])}</p><p class="${a>=80?'yes':'bad'}">${a==null?'跳過了':`相符 ${a}%`}</p>${h?`<p class="muted small">系統聽到：<span class="en" lang="en">${esc(h)}</span></p>`:''}</div>`;
  const model=t==='mi'?x.a:x[2];return `${name}<div class="tfa">${t==='mi'?gPic(x):`<p class="en" lang="en"><b>${en(x[0])}</b></p><p class="muted">${esc(x[1])}</p>`}${a==null?'<p class="bad">跳過了</p>':cks([[(a.s||0)>=V.lim/2,`說了 ${a.s||0} 秒，建議說滿 ${V.lim/2|0} 秒以上`],...C])+(a.t?`<p class="muted small">系統聽到</p><p class="en" lang="en">${esc(pretty(a.t,true))}</p>${mend(a.t,1)}`:'')}${hints}<details class="passage" ${all?'':'open'}><summary>參考回答</summary><p class="en" lang="en">${en(model)} ${sayBtn(model)}</p></details></div>`}
const gBind=el=>tBind(el);
/* 錯題本重考一題 */
const gItem=o=>{const [q,opts,w]=o.q,t=o.y,x=GEPT[t][o.x],ear=gKind(t)==='ear',base={t:'choice',qk:1,ref:['q',QKEY.get(o.q)],oen:1,opts,on:ok=>markQ(o.q,ok),sum:`<span class="en">${esc(q.replace('___',opts[0]))}</span>${ear?'　'+esc(opts[0]):''}`,why:`<p>${esc(w)}</p>${o.q[3]?`<p>${esc(o.q[3])}</p>`:''}`},tip=`<p class="muted">英檢${esc(o.n)}</p>`,ask=`<p class="ask en" lang="en">${en(q)}</p>`;
  if(!ear)return {...base,head:t[1]==='v'?tip+ask:`${tip}<div class="passage">${gBody(t,x,o.j)}</div>${ask}`};
  if(t[1]==='q')return {...base,say:q,head:`${tip}<p class="ask">聽一句話，選出最合適的回應。</p><div class="row"><button type="button" class="btn" data-say="${esc(q)}">${I.play}播放</button></div>`,why:`<p><span class="en" lang="en">${en(q)}</span><br>${esc(o.q[3])}</p><p>${esc(w)}</p>`};
  return {...base,head:`${tip}${x.g?gPic(x):gPlay(t,o.x)}${ask}`,why:base.why+(x.g?'':gText(t,x))}};
/* 接續用的檢查：清單、答案和時間都要在合理範圍 */
const gGood=x=>{const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;return (x.v==='e'||x.v==='m')&&int(x.z,0,1)&&Array.isArray(x.q)&&x.q.length>0&&x.q.length<100&&x.q.every(s=>Array.isArray(s)&&gHas(s[0],s[1])&&s[0][0]===x.v)&&int(x.k,0,x.q.length-1)&&int(x.left,0,27e5)&&int(x.on,0,1)&&Array.isArray(x.a)&&x.a.length<=x.q.length&&
  x.a.every((a,n)=>{if(a===null)return true;const [t,i]=x.q[n],k=gKind(t);if(k==='type')return typeof a==='string'&&a.length<=300;if(k==='order')return Array.isArray(a)&&a.length<=9&&new Set(a).size===a.length&&a.every(v=>int(v,0,GEPT[t][i][1].split('|').length-1));
    if(k==='voice'&&gVoice(t,i).same)return int(a,0,100);if(k==='voice'||k==='paper')return typeof a==='object'&&typeof a.t==='string'&&a.t.length<=6000&&(a.s===undefined||int(a.s,0,120))&&(a.c===undefined||Array.isArray(a.c));
    const q=gQs(t,i);return Array.isArray(a)&&a.length===q.length&&a.every((v,j)=>v===null||int(v,0,q[j][1].length-1))})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-gpl]');if(!b)return;const [t,i]=b.dataset.gpl.split('.');if(gHas(t,+i))say(gLines(t,+i),'slow' in b.dataset?.75:1)});
