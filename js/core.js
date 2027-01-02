/* 核心：進度儲存、間隔複習、字典查詢、語音、文字比對 */
/* 字庫分四份下載，少一份就不啟動，改顯示說明 */
if(DB.n!==4){document.documentElement.classList.add('lderr');throw new Error('字庫沒有載入完整')}
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(a,n)=>shuffle(a).slice(0,n);
const LEVELS=[null,
 {n:'國小基礎',d:'從零開始，770 個生活單字',c:'#1d6b52',cefr:'約 A1'},
 {n:'4000 單',d:'國中到高中常用字，累計 4000 字',c:'#2b6ca3',cefr:'約 A2 到 B1'},
 {n:'8000 單',d:'高中到大學程度，累計 8000 字',c:'#8a4a86',cefr:'約 B1 到 B2'},
 {n:'多益與商務',d:'多益高頻字與職場溝通',c:'#b5532a',cefr:'約 B2'},
 {n:'托福進階',d:'學術閱讀與寫作字彙',c:'#3c4664',cefr:'約 C1'}];

/* ---------- 進度 ---------- */
const KEY='english-notebook-v1';
const newId=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
/* id：這台裝置的隨機代號；log：這台的練習量；peers：其他裝置的練習量。分開記錄，重複同步才不會多算 */
const blank=()=>({v:1,id:newId(),set:{level:0,rate:.9,voice:'',daily:10,goal:0,remind:'2000',theme:'auto',size:1,accent:'auto',ask:0},w:{},done:{},log:{},peers:{},mock:[],toefl:[],gept:[],wrong:{},stat:{},mine:[],sent:[],fast:[],place:[],slip:{},hard:{},plan:{},draft:{}});
/* 舊版進度沒有代號，用最早的練習內容算出固定代號，匯入到別台後仍認得是同一份 */
function legacyId(log){const d=Object.entries(log||{}).filter(([,l])=>l?.a>0).slice(0,3);if(!d.length)return newId();let h=2166136261,g=5381;for(const c of JSON.stringify(d.map(([k,l])=>[k,l.a,l.c]))){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;g=(Math.imul(g,33)+c.charCodeAt(0))>>>0}return (h.toString(16).padStart(8,'0')+g.toString(16).padStart(8,'0'))}
let S=blank();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1){const b=blank(),r={};for(const k in b){const x=o[k];r[k]=x!=null&&typeof x===typeof b[k]&&Array.isArray(x)===Array.isArray(b[k])?x:b[k]}S={...r,id:typeof o.id==='string'&&o.id||legacyId(r.log),set:{...b.set,...r.set}}}}catch(e){}
let saveWarned=false;
function save(){saveLocal();if(typeof Sync!=='undefined')Sync.changed()}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!saveWarned){saveWarned=true;toast('瀏覽器無法儲存進度，請檢查是否使用無痕模式')}}}
const dayNum=(d=new Date())=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
const today=()=>dayNum();
const level=()=>S.set.level||1;
function logDay(){return S.log[today()]??={a:0,c:0,k:{}}}
function logAnswer(kind,ok){const l=logDay();l.a++;if(ok)l.c++;l.k[kind]=(l.k[kind]||0)+1;save()}
function markDone(key,score,kind){const o=S.done[key];S.done[key]={s:Math.max(score,o?.s||0),t:today()};if(kind){const l=logDay();l.k[kind+'!']=1}save()}
/* 某一天所有裝置加總 */
function dayAll(d){const o={a:0,c:0,k:{}};for(const g of [S.log,...Object.values(S.peers)]){const l=g[d];if(!l)continue;o.a+=l.a;o.c+=l.c;for(const k in l.k)o.k[k]=(o.k[k]||0)+l.k[k]}return o}
/* 每日單字目標：沒設定時等於每次學的字數 */
const goal=()=>S.set.goal||S.set.daily, newToday=()=>dayAll(today()).k.new||0;
const allDays=()=>[...new Set([S.log,...Object.values(S.peers)].flatMap(g=>Object.keys(g)))];
function streak(){let d=today(),n=0;if(!dayAll(d).a)d--;while(dayAll(d).a){n++;d--}return n}

/* ---------- 自訂單字本：[單字, 中文, 例句, 等級 1-7, 下次日期, 答對, 答錯]，複習間隔和字庫的單字相同 ---------- */
const MWORD=/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 .,'’\/-]{0,59}$/,MMAX=1000;
const SENT=/^(?=[\x20-\x7e’‘“”éèêàçñïöü–—€£]{4,300}$)(?=.*[A-Za-z]{2}).* /,SMAX=1000,FMAX=300; // 整句複習的句子：英文字元，至少兩個字
const oneLine=(s,n)=>String(s).replace(/[\u0000-\u001f\u007f\s]+/g,' ').trim().slice(0,n);
const mineAt=w=>S.mine.findIndex(m=>m[0].toLowerCase()===w.toLowerCase());
const mineDue=()=>{const t=today();return S.mine.filter(m=>m[4]<=t).sort((a,b)=>a[4]-b[4])};
function addMine(w,z,e){if(!MWORD.test(w)||!z)return 'bad';if(mineAt(w)>=0)return 'dup';if(S.mine.length>=MMAX)return 'full';S.mine.unshift([w,oneLine(z,200),oneLine(e||'',300),1,today(),0,0]);return 'ok'}
function gradeMine(w,ok){const m=S.mine[mineAt(w)],t=today();if(!m)return;if(ok&&m[4]<=t){m[3]=Math.min(7,m[3]+1);m[4]=t+GAP[m[3]]}else if(!ok){m[3]=1;m[4]=t+1}m[ok?5:6]++;save()}
/* 口音：地區代碼對應名稱，實際能用哪些要看裝置內建的語音 */
const ACC={US:'美國',GB:'英國',AU:'澳洲',CA:'加拿大',IE:'愛爾蘭',IN:'印度',NZ:'紐西蘭',ZA:'南非'};

/* ---------- 外來進度（匯入檔、雲端檔）一律重建成已知格式，不認得的內容全部丟掉 ---------- */
function cleanProgress(o){
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:null,int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,each=(x,n,f)=>{for(const [k,v] of Object.entries(obj(x)||{}).slice(0,n))if(!(k in {}))f(k,v)};
  if(!obj(o)||o.v!==1||!obj(o.w)||!obj(o.log))return null;
  const r=blank(),s=obj(o.set)||{},N=1e6,D=99999;
  if(int(s.level,0,5))r.set.level=s.level;if([5,10,15,20].includes(s.daily))r.set.daily=s.daily;if([5,10,15,20,30,50].includes(s.goal))r.set.goal=s.goal;if(typeof s.remind==='string'&&/^(0[6-9]|1\d|2[0-3])[03]0$/.test(s.remind))r.set.remind=s.remind;if(['auto','light','dark'].includes(s.theme))r.set.theme=s.theme;if([1,2,3].includes(s.size))r.set.size=s.size;if(s.accent==='mix'||Object.hasOwn(ACC,s.accent))r.set.accent=s.accent;if([.7,.8,.9,1,1.15].includes(s.rate))r.set.rate=s.rate;if(typeof s.voice==='string'&&s.voice.length<=100)r.set.voice=s.voice;
  each(o.w,20000,(k,v)=>{if(/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9 .'’\/-]{0,40}$/.test(k)&&Array.isArray(v)&&v.length===4&&int(v[0],0,7)&&int(v[1],0,D)&&int(v[2],0,N)&&int(v[3],0,N))r.w[k]=[...v]});
  each(o.done,6000,(k,v)=>{if(/^(mock|_|[a-zLRACSTVWG]\d{1,4}|v[1-5]-\d{1,3})$/.test(k)&&obj(v)&&int(v.s,0,100)&&int(v.t,0,D))r.done[k]={s:v.s,t:v.t}});
  const log=x=>{const g={};each(x,20000,(d,l)=>{if(!/^\d{4,5}$/.test(d)||!obj(l)||!int(l.a,0,N)||!int(l.c,0,l.a))return;const e=g[d]={a:l.a,c:l.c,k:{}};each(l.k,120,(k,n)=>{if(/^[a-z]{1,12}!?$/.test(k)&&int(n,0,N))e.k[k]=n})});return g};
  r.log=log(o.log);r.id=/^[0-9a-f]{16}$/.test(o.id)?o.id:legacyId(r.log);
  each(o.peers,60,(k,v)=>{if(/^[0-9a-f]{16}$/.test(k))r.peers[k]=log(v)});
  if(Array.isArray(o.mock))r.mock=o.mock.filter(m=>obj(m)&&int(m.t,0,1e14)&&int(m.l,0,100)&&int(m.r,0,100)&&int(m.a,0,100)).slice(-200).map(({t,l,r,a})=>({t,l,r,a}));
  if(Array.isArray(o.toefl))for(const m of o.toefl.slice(-200)){if(!obj(m)||!int(m.t,0,1e14))continue;const x={t:m.t};for(const k of 'rlws')if(int(m[k],0,100))x[k]=m[k];if(Object.keys(x).length<2)continue;for(const k of 'RL')if(int(m[k],1,2)&&k.toLowerCase() in x)x[k]=m[k];r.toefl.push(x)}
  if(Array.isArray(o.gept))for(const m of o.gept.slice(-200)){if(!obj(m)||!int(m.t,0,1e14)||!int(m.v,1,2))continue;const x={t:m.t,v:m.v};for(const k of 'lrws')if(int(m[k],0,100))x[k]=m[k];if(Object.keys(x).length>2)r.gept.push(x)}
  each(o.wrong,6000,(k,v)=>{if(/^([glrckhsixbefjnquLRST]\d{1,3}\.\d{1,2}|G\d{1,4}\.\d|[pa]\d{1,3})$/.test(k)&&Array.isArray(v)&&v.length===3&&int(v[0],0,3)&&int(v[1],0,D)&&int(v[2],1,N))r.wrong[k]=[...v]});
  each(o.stat,200,(k,v)=>{if(/^(g\d{1,3}|[tv][a-zLRSTG])$/.test(k)&&typeof v==='string'&&/^[01]{1,20}$/.test(v))r.stat[k]=v});
  if(Array.isArray(o.mine))for(const m of o.mine.slice(0,MMAX)){if(!Array.isArray(m)||m.length!==7||typeof m[0]!=='string'||!MWORD.test(m[0])||typeof m[1]!=='string'||!m[1].trim()||typeof m[2]!=='string'||!int(m[3],1,7)||!int(m[4],0,D)||!int(m[5],0,N)||!int(m[6],0,N)||r.mine.some(x=>x[0].toLowerCase()===m[0].toLowerCase()))continue;r.mine.push([m[0],oneLine(m[1],200),oneLine(m[2],300),...m.slice(3)])}
  if(Array.isArray(o.sent))for(const x of o.sent.slice(0,SMAX)){if(!Array.isArray(x)||x.length!==7||typeof x[0]!=='string'||!SENT.test(x[0])||typeof x[1]!=='string'||!x[1].trim()||!/^[zf]$/.test(x[2])||!int(x[3],1,7)||!int(x[4],0,D)||!int(x[5],0,N)||!int(x[6],0,N)||r.sent.some(y=>y[0]===x[0]))continue;r.sent.push([x[0],oneLine(x[1],300),...x.slice(2)])}
  if(Array.isArray(o.fast))r.fast=o.fast.filter(x=>Array.isArray(x)&&x.length===4&&int(x[0],1,D)&&int(x[1],0,600)&&int(x[2],0,999)&&int(x[3],1,5)).slice(-FMAX).map(x=>[...x]);
  if(int(s.ask,0,D))r.set.ask=s.ask;
  if(Array.isArray(o.place))r.place=o.place.filter(x=>obj(x)&&int(x.t,1,D)&&int(x.l,1,5)&&Array.isArray(x.h)&&x.h.length>0&&x.h.length<6&&x.h.every(n=>int(n,0,9))).slice(-60).map(({t,l,h})=>({t,l,h:[...h]}));
  each(o.slip,50,(k,v)=>{if(!/^[a-z]$/.test(k)||!Array.isArray(v)||v.length!==5||!int(v[0],1,N)||!int(v[1],0,v[0])||!int(v[2],0,D)||!int(v[3],0,D)||!Array.isArray(v[4]))return;
    r.slip[k]=[...v.slice(0,4),v[4].filter(x=>Array.isArray(x)&&x.length===2&&x.every(t=>typeof t==='string'&&t.trim()&&t.length<=200)&&SENT.test(x[1])).slice(0,5).map(x=>x.map(t=>oneLine(t,200)))]});
  const pl=obj(o.plan);if(pl&&int(pl.d,1,D)&&int(pl.s,1,D)&&['toeic','toefl','gept','gen'].includes(pl.t)&&int(pl.l,1,5))r.plan={d:pl.d,t:pl.t,l:pl.l,s:pl.s};
  each(o.hard,300,(k,v)=>{if(/^[a-z]{3,40}$/.test(k)&&Array.isArray(v)&&v.length===3&&int(v[0],1,N)&&int(v[1],0,2)&&int(v[2],0,D))r.hard[k]=[...v]});
  each(o.draft,50,(k,v)=>{if(/^w\d{1,4}$/.test(k)&&typeof v==='string')r.draft[k]=v.slice(0,20000)});
  return r}
/* 匯入：換一個新代號，檔案原本的練習量歸在原裝置名下 */
function importProgress(o){const r=cleanProgress(o);if(!r)return null;if(Object.keys(r.log).length)r.peers[r.id]=r.log;r.log={};r.id=newId();return r}
const mergeLog=(a,b)=>{for(const d in b){const x=a[d],y=b[d];if(!x||y.a>x.a)a[d]={a:y.a,c:y.c,k:{...y.k}};if(x)for(const k in x.k)a[d].k[k]=Math.max(a[d].k[k]||0,x.k[k])}};
/* 把已檢查過的雲端進度併入目前進度；同一份併幾次結果都一樣 */
function mergeProgress(r){
  if(!S.set.level)S.set.level=r.set.level;
  for(const k in r.w){const x=Object.hasOwn(S.w,k)?S.w[k]:null,y=r.w[k],n=x?x[2]+x[3]:-1,m=y[2]+y[3];if(!x||m>n||(m===n&&(y[1]>x[1]||(y[1]===x[1]&&y[0]>x[0]))))S.w[k]=[...y]}
  for(const k in r.done){const x=S.done[k],y=r.done[k];S.done[k]={s:Math.max(x?.s||0,y.s),t:Math.max(x?.t||0,y.t)}}
  for(const [id,g] of [[r.id,r.log],...Object.entries(r.peers)]){if(!Object.keys(g).length)continue;mergeLog(id===S.id?S.log:S.peers[id]??={},g)}
  const m=new Map([...(S.mock||[]),...r.mock].map(x=>[x.t,x]));S.mock=[...m.values()].sort((a,b)=>a.t-b.t).slice(-200);
  S.toefl=[...new Map([...(S.toefl||[]),...r.toefl].map(x=>[x.t,x])).values()].sort((a,b)=>a.t-b.t).slice(-200);
  S.gept=[...new Map([...(S.gept||[]),...r.gept].map(x=>[x.t,x])).values()].sort((a,b)=>a.t-b.t).slice(-200)}
/* 要上傳的內容：只有學習進度，沒有草稿和語音設定 */
function cloudCopy(p=S){const peers={...p.peers};const own=Object.fromEntries(Object.entries(p.log).filter(([,l])=>l.a||Object.keys(l.k).length));if(Object.keys(own).length)peers[p.id]=own;return {v:1,set:{level:p.set.level},w:p.w,done:p.done,log:{},peers,mock:p.mock||[],toefl:p.toefl||[],gept:p.gept||[]}}

/* ---------- 間隔複習：答對就拉長間隔，答錯重來 ---------- */
const GAP=[0,1,3,7,14,30,60,120];
const st=i=>S.w[DB.W[i][0]];
/* ---------- 錯題本：[答對次數 0-3, 下次日期, 答錯次數]。隔 1、3、7 天各考一次，三次都答對就算克服 ----------
   題目用「類型＋位置」辨識，所以教材只能加在最後面，不能插入或調換順序 */
const WGAP=[1,3,7],QKEY=new Map(),QOF=new Map();
const regQ=(k,q,o)=>{QKEY.set(q,k);QOF.set(k,{q,...o})};
GRAMMAR.forEach((g,i)=>g.q.forEach((q,j)=>regQ(`g${i}.${j}`,q,{t:'g',i,n:g.t,h:'#/grammar/'+i})));
DIALOGS.forEach((g,i)=>g.q.forEach((q,j)=>regQ(`l${i}.${j}`,q,{t:'l',i,n:g.t,h:'#/listen/dialog/'+i})));
READINGS.forEach((g,i)=>g.q.forEach((q,j)=>regQ(`r${i}.${j}`,q,{t:'r',i,n:g.t,h:'#/read/'+i})));
RESPONSES.forEach((q,i)=>regQ('a'+i,q,{t:'a',i,n:'應答問題',h:'#/listen/reply'}));
PART5.forEach((q,i)=>regQ('p'+i,q,{t:'p',i,n:'多益句子填空',h:'#/mock'}));
/* 段落填空：把教材整理成和其他題目一樣的 [題目, 選項, 解說]，題目是空格所在的那一句。q[3] 是文法課位置，整句插入題是 null */
const sentences=t=>t.replace(/\b((?:Mr|Ms|Mrs|Dr)\.)\s+|([.!?]["”]?)\s+(?=[A-Z"“[(])/g,(m,a,b)=>a?a+' ':b+'\n').split('\n').map(s=>s.trim()).filter(Boolean);
function clozeLine(p,j){let t=p.b.find(x=>x.includes(`[${j+1}]`));p.q.forEach((q,k)=>{if(q[2]==='S')t=t.replace(`[${k+1}]`,'\n')});
  return sentences(t).find(s=>s.includes(`[${j+1}]`)).replace(`[${j+1}]`,'___').trim()}
PART6.forEach((p,i)=>{p.q=p.q.map(([o,w,g],j)=>g==='S'?[`哪一句最適合放在第 ${j+1} 格？`,o,w,null]:[clozeLine(p,j),o,w,g]);p.q.forEach((q,j)=>regQ(`c${i}.${j}`,q,{t:'c',i,j,n:p.t,h:'#/cloze/'+i}))});
/* 搭配詞與片語動詞：整理成 [挖空的例句, 選項, 解說, 例句中文, 詞組, 中文, 其他也算對的答案] */
const gapSet=(A,k,h)=>A.forEach((g,i)=>{g.q=g.c.map(([p,z,s,sz,d,n,alt],j)=>{const q=[s.replace(/\{.+?\}/,'___'),[s.match(/\{(.+?)\}/)[1],...d],`${p}：${z}。${n||''}`,sz,p,z,alt||[]];regQ(`${k}${i}.${j}`,q,{t:k,i,j,n:g.t,h:h+i});return q})});
gapSet(COLLO,'k','#/collo/');gapSet(PHRV,'h','#/phrasal/');gapSet(RESCUE,'R','#/speak/rescue/');
/* 同義字：[例句, 選項, 解說, 例句中文, 原字, 中文, [原字前, 原字, 原字後]] */
SYN.forEach((g,i)=>{g.q=g.c.map(([w,y,z,s,sz,d],j)=>{const m=s.match(/^(.*)\{(.+?)\}(.*)$/).slice(1),q=[m.join(''),[y,...d],`${w} ＝ ${y}：${z}。`,sz,w,z,m];regQ(`s${i}.${j}`,q,{t:'s',i,j,n:g.t,h:'#/syn/'+i});return q})});
/* 不規則動詞：每個字考過去式（偶數）和過去分詞（奇數），錯誤選項用常見的錯誤變化 */
const CVC=/^([^aeiou]*[aeiou][^aeiouwxy]|upset|begin|forget)$/;
const edForm=b=>/e$/.test(b)?b+'d':/[^aeiou]y$/.test(b)?b.slice(0,-1)+'ied':CVC.test(b)?b+b.slice(-1)+'ed':b+'ed';
const ingForm=b=>/ie$/.test(b)?b.slice(0,-2)+'ying':/[^e]e$/.test(b)&&b!=='be'?b.slice(0,-1)+'ing':CVC.test(b)?b+b.slice(-1)+'ing':b+'ing';
const sForm=b=>({be:'is',have:'has'})[b]||(/[^aeiou]y$/.test(b)?b.slice(0,-1)+'ies':/(s|x|z|ch|sh|o)$/.test(b)?b+'es':b+'s');
IRREG.forEach((g,i)=>{g.q=g.v.flatMap(([b,p,pp,z,n],j)=>[p,pp].map((f,k)=>{const ok=f.split('/'),other=(k?p:pp).split('/');
  const wrong=[...new Set([...(/^(be|wake)$/.test(b)?[]:[edForm(b)]),...other,b,ingForm(b),sForm(b)])].filter(x=>!ok.includes(x)).slice(0,3);
  const q=[`${b} → ___（${k?'過去分詞':'過去式'}）`,[ok[0],...wrong],`${[b,p,pp].join('、')}：${z}。${n||''}`,z,b,k,ok];regQ(`i${i}.${2*j+k}`,q,{t:'i',i,n:g.t,h:'#/irreg/'+i});return q}))});
CHARTS.forEach((g,i)=>g.q.forEach((q,j)=>regQ(`x${i}.${j}`,q,{t:'x',i,n:g.t,h:'#/listen/graph/'+i})));
/* 易混淆字：每組考兩題，偶數考第一個字、奇數考第二個字 */
CONF.forEach((g,i)=>{g.q=g.c.flatMap(([a,az,b,bz,tip,x,y],j)=>[x,y].map(([s,sz],k)=>{const q=[s.replace(/\{.+?\}/,'___'),k?[b,a]:[a,b],`${a}：${az}；${b}：${bz}。${tip}`,sz,k?b:a,k?bz:az];regQ(`f${i}.${2*j+k}`,q,{t:'f',i,n:g.t,h:'#/conf/'+i});return q}))});
/* 中式英文改錯：[挖空的句子, 選項, 解說, 中文, 正確說法, 中文, 錯誤說法] */
ERR.forEach((g,i)=>{g.q=g.c.map(([z,s,ok,d,w],j)=>{const q=[s.replace(/\{.+?\}/,'___'),[ok,...d],w,z,ok,z,s.match(/\{(.+?)\}/)[1]];regQ(`e${i}.${j}`,q,{t:'e',i,n:g.t,h:'#/err/'+i});return q})});
/* 選擇式對話：每一步是一題，最適合的回答是正解 */
CHOICE.forEach((g,i)=>Object.keys(g.n).forEach((k,j)=>{const n=g.n[k];if(n.end)return;const best=n.o.find(o=>o[2]===2);n.q=[n.p[0],[best[0],...n.o.filter(o=>o!==best).map(o=>o[0])],best[3],n.p[1]];regQ(`b${i}.${j}`,n.q,{t:'b',i,n:g.t,h:'#/speak/choose/'+i})}));
/* 連音與弱讀：[挖空的例句, 選項, 解說, 例句中文, 詞組, 中文, 朗讀文字, 其他也算對的答案] */
LINKS.forEach((g,i)=>{g.q=g.c.map(([p,z,s,sz,like,d,n,tts],j)=>{const up=tts&&/\{[A-Z]/.test(s)?tts[0].toUpperCase()+tts.slice(1):tts,q=[s.replace(/\{.+?\}/,'___'),[s.match(/\{(.+?)\}/)[1],...d],`${p} 聽起來像 ${like}。${n}`,sz,p,z,s.replace(/\{(.+?)\}/,(m,a)=>up||a),tts?[tts]:[]];regQ(`j${i}.${j}`,q,{t:'j',i,n:g.t,h:'#/listen/link/'+i});return q})});
/* 單字重音：[單字, 各種重音的寫法, 解說, 中文, 音節, 重音位置, 朗讀文字, 例句] */
STRESS.forEach((g,i)=>{g.q=g.c.map(([w,k,z,n,ex],j)=>{const s=w.split('-'),f=m=>s.map((x,y)=>y===m?x.toUpperCase():x).join('·'),q=[s.join('')+(ex?`（${z}）`:''),[f(k),...s.map((_,m)=>m).filter(m=>m!==k).map(f)],`重音在第 ${k+1} 音節。${n||g.r}`,z,s,k,ex||s.join(''),ex||''];regQ(`n${i}.${j}`,q,{t:'n',i,n:g.t,h:'#/stress/'+i});return q})});
/* 詞性變化：每組考兩題，偶數考例句一、奇數考例句二。[挖空的例句, 選項, 解說, 例句中文, 單字, 詞性和中文, [], 整組的字] */
FAMILY.forEach((g,i)=>{g.q=g.c.flatMap(([f,...r],j)=>{const F=f.split('|').map(x=>x.match(/^(\S+) (\S+) (.+)$/).slice(1));return [0,1].map(k=>{const [s,sz,w]=r.slice(3*k,3*k+3),a=s.match(/\{(.+?)\}/)[1],m=F.find(x=>x[0]===a),q=[s.replace(/\{.+?\}/,'___'),[a,...F.filter(x=>x!==m).map(x=>x[0])],w,sz,a,m[1]+' '+m[2],[],F];regQ(`q${i}.${2*j+k}`,q,{t:'q',i,n:g.t,h:'#/family/'+i});return q})})});
/* 句子改寫：[原句, [參考答案], 解說, 中文, 要求, 開頭, 可以接受的完整句子] */
REWRITE.forEach((g,i)=>{g.q=g.c.map(([a,z,d,st,ans,n],j)=>{const end=/^(Are|Do|Does|Did|Was|Would|Could|How)\b/.test(st)?'?':'.',ok=ans.split('|').map(x=>st+' '+x+end),q=[a,[ok[0]],n||g.r,z,d,st,ok];regQ(`u${i}.${j}`,q,{t:'u',i,n:g.t,h:'#/write/change/'+i});return q})});
/* 學術講座的代號是大寫 L，和聽力對話的 l 分開 */
LECTURES.forEach((g,i)=>g.q.forEach((q,j)=>regQ(`L${i}.${j}`,q,{t:'L',i,n:g.z,h:'#/listen/lecture/'+i})));
/* 弱點分析：每個文法重點和題型只留最近 20 次的對錯（1 對、0 錯），進步後數字才會跟著變 */
const rec=(k,ok)=>{S.stat[k]=((S.stat[k]||'')+(ok?1:0)).slice(-20)};
const statOf=k=>{const s=S.stat[k]||'',n=s.length,r=s.split('1').length-1;return {n,r,p:n?Math.round(100*r/n):0}};
const topicOf=o=>o.t==='g'?o.i:o.t==='p'?P5TOPIC[o.i]:o.t==='c'?o.q[3]??undefined:undefined;
function markQ(q,ok){const k=QKEY.get(q);if(!k)return;const r=S.wrong[k],t=today(),o=QOF.get(k),g=topicOf(o);
  /* 今天才答錯、剛看過解說的題目，馬上重做答對不算進弱點分析 */
  if(!(ok&&r&&r[0]===0&&r[1]===t+1)){if(g!==undefined)rec('g'+g,ok);if(o.t!=='g')rec('t'+o.t,ok)}
  if(!ok)S.wrong[k]=[0,t+1,(r?.[2]||0)+1];
  else if(r&&r[0]<3&&r[1]<=t){r[0]++;r[1]=t+(WGAP[r[0]]||0)}
  save()}
const wrongs=f=>Object.entries(S.wrong).filter(([k,r])=>QOF.has(k)&&f(r)).sort((a,b)=>a[1][1]-b[1][1]||b[1][2]-a[1][2]).map(([k])=>k);
const wrongOpen=()=>wrongs(r=>r[0]<3), wrongDue=()=>{const t=today();return wrongs(r=>r[0]<3&&r[1]<=t)};
const boxOf=i=>st(i)?.[0]||0;
/* 錯過兩次以上、還沒熟練的字，錯越多排越前面 */
const weak=()=>Object.entries(S.w).filter(([w,r])=>r[3]>=2&&r[0]<5&&IDX.has(w)).sort((a,b)=>b[1][3]-a[1][3]).map(([w])=>IDX.get(w));
function grade(i,ok){const w=DB.W[i][0],r=S.w[w]||[0,0,0,0],t=today();
  if(!r[0]){r[0]=1;r[1]=t+1;const k=logDay().k;k.new=(k.new||0)+1}
  else if(ok&&r[1]<=t){r[0]=Math.min(7,r[0]+1);r[1]=t+GAP[r[0]]}
  else if(!ok){r[0]=1;r[1]=t+1}
  r[ok?2:3]++;S.w[w]=r;save()}
function setKnown(i){S.w[DB.W[i][0]]=[5,today()+GAP[5],1,0];save()}
function addReview(i){if(!boxOf(i)){S.w[DB.W[i][0]]=[1,today(),0,0];save();return true}return false}
const IDX=new Map(DB.W.map((w,i)=>[w[0],i]));
function due(){const t=today();return Object.entries(S.w).filter(([w,r])=>r[0]&&r[1]<=t&&IDX.has(w)).sort((a,b)=>a[1][1]-b[1][1]).map(([w])=>IDX.get(w))}

/* ---------- 單元 ---------- */
const UNITS={};
UNITS[1]=[];DB.S[1].forEach((ids,k)=>{const n=Math.ceil(ids.length/22),z=Math.ceil(ids.length/n);for(let j=0;j<n;j++)UNITS[1].push({name:DB.T[k]+(n>1?' '+(j+1):''),ids:ids.slice(j*z,(j+1)*z)})});
for(const l of [2,3,4,5]){UNITS[l]=[];for(let j=0;j<DB.S[l].length;j+=20)UNITS[l].push({name:'第 '+(j/20+1)+' 單元',ids:DB.S[l].slice(j,j+20)})}
const stageIds=l=>UNITS[l].flatMap(u=>u.ids);
const learned=ids=>ids.filter(i=>boxOf(i)>0).length;
const nextUnit=l=>{const k=UNITS[l].findIndex(u=>u.ids.some(i=>!boxOf(i)));return k<0?0:k};

/* ---------- 查字 ---------- */
const FORMS=new Map();DB.W.forEach((w,i)=>FORMS.set(w[0].toLowerCase(),i));DB.W.forEach((w,i)=>w[4]&&w[4].split(' ').forEach(f=>FORMS.has(f)||FORMS.set(f,i)));
IRREG.forEach(g=>g.v.forEach(([b,p,pp])=>(p+'/'+pp).split('/').forEach(f=>FORMS.has(b)&&!FORMS.has(f)&&FORMS.set(f,FORMS.get(b)))));
const IRR={cannot:'can',dozens:'dozen',am:'be',is:'be',are:'be',was:'be',were:'be',been:'be',being:'be',me:'i',him:'he',them:'they',us:'we',an:'a',has:'have',had:'have',did:'do',does:'do',done:'do',mine:'my',yours:'your',hers:'her',ours:'our',theirs:'their',"don't":'do',"doesn't":'do',"didn't":'do',"can't":'can',"won't":'will',"isn't":'be',"aren't":'be',"i'm":'i',"i'd":'i',"i'll":'i',"i've":'i',"it's":'it',"let's":'let'};
function find(t){t=t.toLowerCase().replace(/’/g,"'");if(IRR[t])return FORMS.get(IRR[t]);if(FORMS.has(t))return FORMS.get(t);
  const b=t.replace(/'s$|s'$/,'');const c=[b,b.replace(/s$/,''),b.replace(/es$/,''),b.replace(/ies$/,'y'),b.replace(/ed$/,''),b.replace(/d$/,''),b.replace(/ied$/,'y'),b.replace(/ing$/,''),b.replace(/ing$/,'e'),b.replace(/er$/,''),b.replace(/r$/,''),b.replace(/est$/,''),b.replace(/ly$/,''),b.replace(/^(re|un)/,'')];
  for(const x of c)if(x.length>1&&FORMS.has(x))return FORMS.get(x)}
/* 英文逐字包成可點查的 span */
function en(t){return String(t).split(/([A-Za-z][A-Za-z'’\-]*|___)/).map((p,i)=>i%2?(p==='___'?'<span class="blank" aria-label="空格"></span>':`<span class="w">${esc(p)}</span>`):esc(p)).join('')}
/* 字首字根字尾：單字 → 拆解、所屬家族 */
const PARTS=new Map(),FAM=new Map();ROOTS.forEach((r,k)=>r.w.forEach(([w,p])=>{if(p&&!PARTS.has(w))PARTS.set(w,p);if(!FAM.has(w))FAM.set(w,k)}));
const parts=w=>PARTS.has(w)?`<p class="parts" aria-label="單字拆解">${PARTS.get(w).map(([t,m,r])=>`<span class="${r?'r':''}"><b lang="en">${esc(t)}</b><small>${esc(m)}</small></span>`).join('<i>+</i>')}</p>`:'';
const g1=i=>DB.W[i][2].split('　')[0];

/* ---------- 語音 ---------- */
const NOVEL=/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Hysterical|Deranged/;
let VOICES=[];
function loadVoices(){if(!window.speechSynthesis)return;VOICES=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&&!NOVEL.test(v.name)).sort((a,b)=>(/US/.test(b.lang)-/US/.test(a.lang))||a.name.localeCompare(b.name))}
loadVoices();if(window.speechSynthesis)speechSynthesis.onvoiceschanged=loadVoices;
const accOf=v=>(v.lang.match(/[-_]([A-Za-z]{2})\b/)?.[1]||'').toUpperCase();
const accents=()=>Object.keys(ACC).filter(a=>VOICES.some(v=>accOf(v)===a));
let mixNow=false; // 口音練習時暫時輪流，不改設定
/* 這次朗讀用的口音。輪流時由文字決定，所以同一句重播還是同一個口音 */
function accFor(t){const a=S.set.accent;if(!mixNow&&a!=='mix')return a==='auto'?'':a;const L=accents().filter(x=>/US|GB|AU/.test(x)),M=L.length>1?L:accents();let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))>>>0;return M[h%M.length]||''}
let localOnly=false;
const usable=()=>localOnly?VOICES.filter(v=>v.localService):VOICES;
const noVoice=()=>{if(!localOnly||usable().length)return false;toast('這台裝置沒有離線英文語音。為了不讓你寫的內容外傳，這裡不使用線上語音');return true};
function voice(n=0,acc=''){const VOICES=usable();const L=acc?VOICES.filter(v=>accOf(v)===acc):[];if(L.length){const p=L.find(v=>/Google|Samantha|Daniel|Karen|Aria|Jenny|Sonia|Natasha/.test(v.name))||L[0];return n?L.find(v=>v!==p)||VOICES.find(v=>v!==p)||p:p}
  const pick=VOICES.find(v=>v.name===S.set.voice)||VOICES.find(v=>/Google US|Samantha|Aria|Jenny/.test(v.name))||VOICES[0];if(!n)return pick;
  return VOICES.find(v=>v!==pick&&/Google UK English Male|Daniel|Alex|Aaron|Guy|Tom|David/.test(v.name))||VOICES.find(v=>v!==pick)||pick}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
/* 手機要在第一次觸控時啟用朗讀，之後才能自動播放 */
addEventListener('click',()=>{if(window.speechSynthesis&&!speechSynthesis.speaking){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}},{once:true,capture:true});
let sayToken=0;
function stopSay(){sayToken++;window.speechSynthesis?.cancel()}
/* lines: 字串或 [[說話者, 文字], ...]；長句分段，避免 Chrome 中途停止 */
function say(lines,rate=1,onLine,onEnd,accent){
  if(!window.speechSynthesis){toast('這個瀏覽器不支援語音朗讀');return}
  if(noVoice())return;
  stopSay();const tk=sayToken,own=localOnly;const L=typeof lines==='string'?[[0,lines]]:lines;const parts=[],acc=accent||accFor(L.map(x=>x[1]).join());
  L.forEach(([w,t],i)=>(String(t).match(/[^.!?]+[.!?]*["”]?\s*/g)||[t]).forEach(p=>p.trim()&&parts.push([w,p.trim(),i])));
  let k=0;const go=()=>{if(tk!==sayToken)return;if(k>=parts.length){onEnd&&onEnd();return}const[w,t,i]=parts[k++];const u=new SpeechSynthesisUtterance(t);const now=localOnly;localOnly=own;const v=voice(w,acc),v0=voice(0,acc);localOnly=now;if(v)u.voice=v;u.lang=v?.lang||'en-US';u.rate=S.set.rate*rate;if(w&&v===v0)u.pitch=.75;
    onLine&&onLine(i);u.onend=()=>setTimeout(go,60);u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted'&&tk===sayToken&&k===1)toast('無法播放語音，請確認音量或換一個語音')};window.__u=u;speechSynthesis.speak(u)};
  setTimeout(go,30)}
/* 使用者自己寫的內容只用離線語音：部分瀏覽器的線上語音會把文字傳到語音服務 */
function sayOwn(t,rate=1){const k=localOnly;localOnly=true;try{say(t,rate)}finally{localOnly=k}}
const zhVoice=()=>speechSynthesis.getVoices().find(v=>/^zh[-_]TW/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^zh/i.test(v.lang)&&!/HK/i.test(v.lang));
/* 依序播放一段，zh=true 時用中文語音；沒有中文語音就停留片刻 */
function sayOne(t,zh,rate=1){return new Promise(res=>{const tk=sayToken,v=zh?zhVoice():voice(0,accFor(t));if(!window.speechSynthesis||(zh&&!v)||(!zh&&noVoice()))return setTimeout(res,1200);const u=new SpeechSynthesisUtterance(t);if(v)u.voice=v;u.lang=v?.lang||(zh?'zh-TW':'en-US');u.rate=zh?1:S.set.rate*rate;let ok=false;const end=()=>{if(!ok){ok=true;res(tk===sayToken)}};u.onend=end;u.onerror=end;window.__u=u;speechSynthesis.speak(u);setTimeout(end,3000+t.length*(zh?450:160)/rate)})}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const srErr=k=>({'not-allowed':'麥克風沒有開啟權限。請到瀏覽器的網站設定，允許使用麥克風。','service-not-allowed':''+(IOS?'這裡無法使用語音辨識。請到 iPhone 設定開啟「聽寫」，或改用 Safari 開啟網頁。':'這個瀏覽器不允許語音辨識，請改用 Chrome。'),'network':'語音辨識需要網路連線。你仍可使用錄音，自己比對。','no-speech':'沒有聽到聲音，靠近麥克風再說一次。','audio-capture':'找不到麥克風。'})[k]||'語音辨識沒有成功，請再試一次。';
/* 回傳 {stop}；cb({text}|{error}) */
function listen(cb){const r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=3;r.continuous=false;let got=false;
  r.onresult=e=>{got=true;cb({alts:[...e.results[0]].map(a=>a.transcript)})};
  r.onerror=e=>{if(got)return;got=true;cb({error:srErr(e.error)})};
  r.onend=()=>{if(!got){got=true;cb({error:'沒有聽清楚，請再說一次。'})}};
  try{r.start()}catch(e){cb({error:'語音辨識無法啟動，請再試一次。'})}return{stop:()=>{try{r.stop()}catch(e){}},abort:()=>{got=true;try{r.abort()}catch(e){}}}}

/* ---------- 比對 ---------- */
const ONES='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),TENS=',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function num(n){n=+n;if(n<20)return ONES[n];if(n<100)return TENS[n/10|0]+(n%10?' '+ONES[n%10]:'');if(n<1000)return ONES[n/100|0]+' hundred'+(n%100?' '+num(n%100):'');if(n<1e6)return num(n/1000|0)+' thousand'+(n%1000?' '+num(n%1000):'');return String(n)}
function norm(t){return t.toLowerCase().replace(/[’‘]/g,"'").replace(/\b(\d{1,2}):(\d\d)\b/g,(m,a,b)=>a+(b==='00'?'':' '+(+b)))
  .replace(/won't/g,'will not').replace(/can't|cannot/g,'can not').replace(/n't\b/g,' not').replace(/\blet's\b/g,'let us').replace(/\b(it|he|she|that|what|where|who|there|here|how)'s\b/g,'$1 is').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ll\b/g,' will').replace(/'ve\b/g,' have').replace(/'d\b/g,' would')
  .replace(/(\d),(\d{3})/g,'$1$2').replace(/\$(\d+)/g,'$1 dollars').replace(/\b\d+\b/g,m=>num(m)).replace(/\bok\b/g,'okay').replace(/\be-?mail/g,'email').replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()}
/* 最長共同子序列：標出目標句裡哪些字對上了 */
function compare(target,said){const toks=target.split(/\s+/).filter(x=>/[A-Za-z0-9]/.test(x));const a=[],own=[];toks.forEach((t,i)=>norm(t).split(' ').filter(Boolean).forEach(x=>{a.push(x);own.push(i)}));const b=norm(said).split(' ').filter(Boolean);
  const n=a.length,m=b.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=a[i]===b[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const hit=new Set();let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){hit.add(i);i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  const bad=new Set();a.forEach((_,k)=>hit.has(k)||bad.add(own[k]));const extra=m-hit.size;
  return{pct:n?Math.max(0,Math.round(100*hit.size/Math.max(n,m))):0,exact:!bad.size&&!extra,html:toks.map((t,k)=>`<span class="${bad.has(k)?'m':''}">${esc(t)}</span>`).join(' ')}}

/* ---------- 其他 ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
const I={play:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',mic:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',check:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>'};
const sayBtn=(t,l='播放',own)=>`<button class="icon" data-say="${esc(t)}"${own?' data-own':''} aria-label="${l}：${esc(t)}">${I.play}</button>`;
/* 依實際字型量出四線格位置 */
function measureRules(){const c=document.createElement('canvas').getContext('2d');c.font='100px '+getComputedStyle(document.documentElement).getPropertyValue('--en');const m=c.measureText('x'),h=c.measureText('h'),p=c.measureText('p');const fa=m.fontBoundingBoxAscent,fd=m.fontBoundingBoxDescent;if(!fa)return;const r=document.documentElement.style;
  r.setProperty('--base',(80+(fa-fd)/2)/100+'em');r.setProperty('--xh',m.actualBoundingBoxAscent/100+'em');r.setProperty('--asc',h.actualBoundingBoxAscent/100+'em');r.setProperty('--desc',p.actualBoundingBoxDescent/100+'em')}
measureRules();
