/* 備考計畫、匯出單字。畫面函式在 app.js 載入後才會執行 */

/* ---------- 備考計畫。S.plan={d:考試日, t:考試種類, l:要背完的字庫, s:建立日}，沒有計畫時是空物件 ---------- */
const EXAMS={toeic:'多益',toefl:'托福',gept:'英檢',gen:'其他考試'},GOALS=[5,10,15,20,30,50];
const planOk=p=>!!p&&Number.isInteger(p.d)&&Number.isInteger(p.s)&&p.d>0&&p.d<99999&&Object.hasOwn(EXAMS,p.t)&&[1,2,3,4,5].includes(p.l);
/* 週一開始的這一週 */
const weekStart=(t=today())=>t-(t+3)%7;
/* 考前留一段時間只複習：最多 14 天，時間短就留五分之一 */
function planNeed(l,d){const left=stageIds(l).filter(i=>!boxOf(i)).length,days=d-today(),learn=Math.max(1,days-Math.min(14,Math.floor(days/5))),need=Math.ceil(left/learn);return {left,days,learn,need,goal:GOALS.find(g=>g>=need)||50,can:Math.min(left,learn*50)}}
/* 三個階段：還有 60 天以上打底，15 到 60 天加強題型，最後兩週衝刺。
   每項：[名稱, 每週幾次, 算哪些練習, 連結]。w 新單字、m 多益模擬、t 托福模擬、g 英檢模擬、a 有練習的天數 */
const LI=['listen','link'],RD=['read','cloze'],WR=['write','rewrite','ask'],SP=['speak','rescue','ask'],GR=['grammar','conf','err','family','slip'],RV=['review','mine'];
const STAGE={toeic:[[['聽力練習',3,LI,'#/listen'],['文法與單字加強',3,GR,'#/grammar'],['閱讀',2,RD,'#/read']],
    [['聽力練習',3,LI,'#/listen'],['段落填空與閱讀',3,RD,'#/cloze'],['文法弱點',2,GR,'#/weak'],['多益模擬',1,'m','#/mock']],
    [['複習單字',5,RV,'#/vocab'],['聽力練習',3,LI,'#/listen'],['錯題本',3,['wrong'],'#/wrong'],['多益模擬',2,'m','#/mock']]],
  toefl:[[['聽力練習',3,LI,'#/listen/lecture'],['閱讀',3,RD,'#/read'],['文法與改寫',2,[...GR,'write','rewrite'],'#/write/change']],
    [['學術講座與聽力',3,LI,'#/listen/lecture'],['閱讀',3,RD,'#/read'],['口說',3,SP,'#/speak/quick'],['寫作',2,WR,'#/write'],['托福模擬（一科也算）',1,'t','#/toefl']],
    [['複習單字',5,RV,'#/vocab'],['錯題本',3,['wrong'],'#/wrong'],['口說',3,SP,'#/speak/quick'],['寫作',3,WR,'#/write'],['托福模擬（一科也算）',2,'t','#/toefl']]],
  gept:[[['聽力練習',3,LI,'#/listen'],['文法',3,GR,'#/grammar'],['閱讀',2,RD,'#/read']],
    [['聽力練習',3,LI,'#/listen'],['閱讀',3,RD,'#/read'],['口說',2,SP,'#/speak'],['寫作',2,WR,'#/write'],['英檢模擬（一科也算）',1,'g','#/gept']],
    [['複習單字',5,RV,'#/vocab'],['錯題本',3,['wrong'],'#/wrong'],['聽力練習',3,LI,'#/listen'],['口說',2,SP,'#/speak'],['英檢模擬（一科也算）',2,'g','#/gept']]],
  gen:[[['聽力練習',3,LI,'#/listen'],['文法',3,GR,'#/grammar'],['閱讀',2,RD,'#/read']],
    [['聽力練習',3,LI,'#/listen'],['閱讀',3,RD,'#/read'],['口說',2,SP,'#/speak'],['寫作',2,WR,'#/write']],
    [['複習單字',5,RV,'#/vocab'],['錯題本',3,['wrong'],'#/wrong'],['聽力練習',3,LI,'#/listen'],['口說',2,SP,'#/speak']]]};
const STN=['打底','加強題型','考前衝刺'],stageNo=n=>n>60?0:n>14?1:2;
/* 這一週的項目：[名稱, 目標, 已完成, 單位, 連結] */
function planWeek(p=S.plan){const w=weekStart(),D=Array.from({length:7},(_,i)=>dayAll(w+i)),n=p.d-today(),st=stageNo(n),days=K=>D.filter(l=>K.some(k=>l.k[k+'!'])).length,count=A=>A.filter(m=>dayNum(new Date(m.t))>=w&&dayNum(new Date(m.t))<w+7).length;
  const need=planNeed(p.l,p.d),L=[['有練習的天數',st===2?6:5,D.filter(l=>l.a).length,'天','#/home']];
  if(st<2&&need.left)L.push(['新單字',Math.min(need.left+D.reduce((s,l)=>s+(l.k.new||0),0),need.goal*5),D.reduce((s,l)=>s+(l.k.new||0),0),'字','#/vocab/'+p.l]);
  for(const [t,g,K,h] of STAGE[p.t][st])L.push(/^[mtg]$/.test(K)?[t,g,count(K==='m'?S.mock:K==='t'?S.toefl:S.gept),'次',h]:[t,g,days(K),'天',h]);return L}
/* 有計畫時，首頁每天的三項改照這張表（週一到週日），剛好對上每週項目。a 文法與單字、b 聽力或閱讀、c 口說寫作 */
const XWEEK={toeic:[{a:'grammar conf grammar err grammar family grammar',b:'dialog read graph read fill read link',c:'choose write quick rewrite ask speak choose'},
    {a:'p5 grammar p5 conf p5 grammar err',b:'dialog cloze graph read fill cloze dialog',c:'quick write speak rewrite ask mock choose'},
    {a:'p5 p5 grammar p5 p5 grammar p5',b:'dialog cloze graph cloze dialog cloze graph',c:'quick speak mock ask quick mock speak'}],
  toefl:[{a:'grammar family grammar conf grammar err grammar',b:'lecture read fill read lecture read link',c:'rewrite quick ask task speak rewrite choose'},
    {a:'grammar family grammar conf grammar err grammar',b:'lecture read fill read lecture read dialog',c:'quick task ask speak rewrite tmock quick'},
    {a:'grammar err grammar family grammar conf grammar',b:'lecture read fill read lecture read lecture',c:'quick tmock ask speak rewrite tmock task'}],
  gept:[{a:'grammar conf grammar err grammar family grammar',b:'dialog read fill read dialog read link',c:'write choose rewrite quick ask speak task'},
    {a:'grammar conf grammar err grammar family grammar',b:'dialog read fill read dialog read link',c:'quick task ask speak rewrite gmock task'},
    {a:'grammar err grammar conf grammar family grammar',b:'dialog read fill read dialog read dialog',c:'quick gmock ask speak rewrite gmock task'}],
  gen:[{a:'grammar conf grammar err grammar family grammar',b:'dialog read fill read dialog read link',c:'write choose rewrite quick ask speak task'},
    {a:'grammar conf grammar err grammar family grammar',b:'dialog read fill read dialog read link',c:'quick task ask speak rewrite quick task'},
    {a:'grammar err grammar conf grammar family grammar',b:'dialog read fill read dialog read dialog',c:'quick task ask speak rewrite quick task'}]};
/* 今天依計畫要練什麼；沒有計畫或考試已過，回傳 null。太難的項目在低程度換成基本練習 */
function examDay(d,l,p=S.plan){if(!planOk(p)||p.d<d)return null;const st=stageNo(p.d-d),W=XWEEK[p.t][st],n=(d+3)%7,g=k=>W[k].split(' ')[n];let use=g('a'),ear=g('b'),out=g('c');
  if(l<2&&/^(conf|family)$/.test(use)||l<3&&use==='p5')use='grammar';if(l<3&&/^(lecture|graph)$/.test(ear)||l<2&&ear==='link')ear='dialog';if(l<3&&ear==='cloze'||ear==='read')ear='';return {use,ear,out,last:st===2}}
const dText=d=>new Date(d*864e5).toLocaleDateString('zh-TW',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}),dIso=d=>new Date(d*864e5).toISOString().slice(0,10);
function planRow(){const p=S.plan;if(!planOk(p))return '';const n=p.d-today();if(n<0)return `<p class="goal"><span>${EXAMS[p.t]}的考試日已經過了</span><a href="#/plan">更新計畫</a></p>`;const L=planWeek(p);
  return `<p class="goal"><span>${n?`距離${EXAMS[p.t]}還有 <b>${n}</b> 天`:`今天是${EXAMS[p.t]}的考試日`}</span><a href="#/plan">本週計畫 ${L.filter(x=>x[2]>=x[1]).length} / ${L.length} 項</a></p>`}
function planPage(edit){const p=S.plan,has=planOk(p),n=has?p.d-today():0;
  if(!has||edit==='edit'||n<0){const t=today(),l=has?p.l:level();
    view(`${has&&n>=0?back('#/plan','備考計畫'):''}<h1>${has&&n>=0?'修改計畫':'備考計畫'}</h1><p class="lead">${has&&n<0?'考試日已經過了，辛苦了。要準備下一場，重新選日期就可以。':'選好考試日期和要背完的字庫，就會算出每天的單字量，並排出每週要練的項目。'}</p>
     <form class="set mform" id="pf"><label for="pt">考試</label><select id="pt">${Object.entries(EXAMS).map(([k,v])=>`<option value="${k}" ${has&&p.t===k?'selected':''}>${v}</option>`).join('')}</select><label for="pd">考試日期</label><input type="date" id="pd" required min="${dIso(t+1)}" max="${dIso(t+730)}" value="${has&&n>0?dIso(p.d):''}"><label for="pl">要背完的字庫</label><select id="pl">${[1,2,3,4,5].map(x=>`<option value="${x}" ${x===l?'selected':''}>${LEVELS[x].n}（還有 ${stageIds(x).filter(i=>!boxOf(i)).length} 字）</option>`).join('')}</select><span></span><button class="btn main" style="width:fit-content">${has&&n>=0?'儲存':'建立計畫'}</button></form>
     <p class="small muted" style="margin-top:14px">考試日期和規定請以官方公告為準。</p>${has?'<div class="next" style="justify-content:flex-start"><button class="btn quiet" id="px">刪除計畫</button></div>':''}`,'備考計畫');
    $('#pf').onsubmit=e=>{e.preventDefault();const v=$('#pd').value,d=/^\d{4}-\d\d-\d\d$/.test(v)?Math.round(Date.parse(v+'T00:00:00Z')/864e5):0;if(!(d>t&&d<=t+730)){toast('請選明天以後、兩年以內的日期');return}S.plan={d,t:$('#pt').value,l:+$('#pl').value,s:has&&n>=0?p.s:t};save();if(location.hash==='#/plan')route();else go('#/plan')}}
  else{const N=planNeed(p.l,p.d),L=planWeek(p),st=stageNo(n),ok=L.filter(x=>x[2]>=x[1]).length,same=S.set.level===p.l&&goal()===N.goal;
    view(`<h1>備考計畫</h1><dl class="facts"><div><dt>${EXAMS[p.t]}</dt><dd>${n?`還有 ${n} 天`:'就是今天'}</dd></div><div><dt>目前階段</dt><dd>${STN[st]}</dd></div><div><dt>本週完成</dt><dd>${ok} / ${L.length}</dd></div></dl><p class="muted">考試日：${dText(p.d)}。首頁每天的練習會照這個計畫安排。</p>
     <h2>本週要做的</h2><ul class="list plan">${L.map(([t,g,c,u,h])=>`<li class="${c>=g?'done':''}"><a class="item" href="${h}"><span>${t}<progress max="${g}" value="${Math.min(c,g)}" aria-label="${t}進度"></progress></span><span class="tag ${c>=g?'ok':''}">${c>=g?'完成':`${c} / ${g} ${u}`}</span></a></li>`).join('')}</ul><p class="small muted">每週一重新計算。${L.some(x=>x[3]==='天')?'「天」是這週有做那項練習的天數。':''}</p>
     <h2>單字進度</h2>${!N.left?`<p>${LEVELS[p.l].n}已經全部學過，接下來照每天的複習就好。</p>`:n===0?'<p>今天不用背新字，放輕鬆去考。</p>':N.need<=50?`<p>${LEVELS[p.l].n}還有 <b>${N.left}</b> 字。考前 ${N.days-N.learn} 天留給複習，每天學 <b>${N.need}</b> 個新字就能學完。</p>`:`<p>${LEVELS[p.l].n}還有 <b>${N.left}</b> 字，考前沒辦法全部學完。每天 50 個字，大約可以學 ${N.can} 字。建議改選字數較少的字庫，或延後考試日期。</p>`}
     ${N.left&&n?same?'<p class="muted">每日單字量已經照這個計畫設定。</p>':`<button class="btn" id="pa1">每日目標改成 ${N.goal} 字${S.set.level===p.l?'':`，程度改成${LEVELS[p.l].n}`}</button>`:''}
     <h2>三個階段</h2><ul class="lesson">${[['打底','還有 60 天以上：累積單字、文法和聽力。'],['加強題型','剩 15 到 60 天：多做和考試相近的題型。'],['考前衝刺','最後兩週：複習學過的字、錯題，不再加新字。']].map(([a,b],i)=>`<li>${i===st?`<b>${a}（現在）</b>`:a}：${b}</li>`).join('')}</ul>
     <div class="next" style="justify-content:flex-start"><a class="btn" href="#/plan/edit">修改計畫</a><button class="btn quiet" id="px">刪除計畫</button></div>`,'備考計畫');
    if($('#pa1'))$('#pa1').onclick=()=>{S.set.goal=N.goal;S.set.level=p.l;lvSel=null;save();toast('每日練習已更新');route()}}
  if($('#px'))$('#px').onclick=()=>{if(!confirm('要刪除備考計畫嗎？學習紀錄不會受影響。'))return;S.plan={};save();if(location.hash==='#/plan')route();else go('#/plan')}}

/* ---------- 存成檔案。手機用分享選單，電腦直接下載 ---------- */
async function saveFile(name,text,type){if(standalone||IOS){try{const f=new File([text],name,{type});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}}
  const u=URL.createObjectURL(new Blob([text],{type})),l=document.createElement('a');l.href=u;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}

/* ---------- 匯出單字：[英文, 音標, 中文, 例句, 例句中文] ---------- */
const outWord=i=>{const w=DB.W[i],x=DB.X[w[5]];return [w[0],w[1]||'',w[2],x?x[0]:'',x?x[1]:'']},PMAX=600;
const SRC={learned:['學過的單字',()=>DB.W.flatMap((w,i)=>boxOf(i)?[outWord(i)]:[])],weak:['常錯的單字',()=>weak().map(outWord)],mine:['我的單字本',()=>S.mine.map(m=>[m[0],'',m[1],m[2],''])],hard:['唸不清楚的字',()=>hardList().map(w=>{const o=outWord(find(w));return [w,ipa(w),...o.slice(2)]})],
  ...Object.fromEntries([1,2,3,4,5].map(l=>['u'+l,[LEVELS[l].n,u=>(u===''?stageIds(l):UNITS[l][u]?.ids||[]).map(outWord)]]))};
/* Anki 文字檔：兩欄，正面英文、背面音標中文例句。內容一律轉成純文字，欄位不會被當成公式 */
function ankiText(L,ex){const c=s=>esc(String(s).replace(/[\t\r\n]+/g,' '));return '#separator:Tab\n#html:true\n'+L.map(([w,p,z,e,t])=>`${c(w)}\t<div>${p?`/${c(p)}/<br>`:''}${c(z)}${ex&&e?`<br><br>${c(e)}${t?'<br>'+c(t):''}`:''}</div>`).join('\n')+'\n'}
function outPage(){const o={s:S.mine.length?'mine':'learned',u:'',ex:true,hide:''};
  view(`${back('#/vocab','單字')}<h1>匯出單字</h1><p class="lead">把單字放進 Anki，或印成紙本隨身複習。</p>
   <div class="set"><label for="os">要匯出的單字</label><select id="os">${Object.entries(SRC).map(([k,[n,f]])=>k[0]==='u'?`<option value="${k}">${n}</option>`:`<option value="${k}" ${k===o.s?'selected':''}>${n}（${f().length}）</option>`).join('')}</select><label for="ou" id="oul" hidden>單元</label><select id="ou" hidden></select><label for="oh">紙本樣式</label><select id="oh"><option value="">中英對照</option><option value="z">遮住中文，寫中文</option><option value="w">遮住英文，寫英文</option></select><span></span><label class="ck"><input type="checkbox" id="oe" checked> 包含例句</label></div>
   <p id="on" role="status" style="margin-top:16px"></p><div class="row"><button class="btn main" id="oa">下載 Anki 檔</button><button class="btn" id="op">列印</button></div>
   <ul class="small muted"><li>Anki：在電腦版選「檔案」→「匯入」，選這個檔案，筆記類型用「基本」。</li><li>列印：在列印視窗選「另存為 PDF」，就能存到手機看。從主畫面開啟時如果沒有反應，請改用瀏覽器開啟。</li><li>字庫的釋義和例句來自公開授權資料。要分享給別人時，請附上「設定與備份」最下方的資料來源。</li></ul>
   <h2>預覽</h2><div id="sheet"></div>`,'匯出單字');
  let L=[];const draw=()=>{const lv=/^u(\d)$/.exec(o.s),U=lv?UNITS[lv[1]]:null;$('#ou').hidden=$('#oul').hidden=!U;
    if(U&&$('#ou').dataset.l!==lv[1]){$('#ou').dataset.l=lv[1];o.u='0';$('#ou').innerHTML=U.map((u,i)=>`<option value="${i}">${esc(u.name)}</option>`).join('')+'<option value="">全部單元</option>'}
    L=SRC[o.s][1](U?o.u:'');$('#on').textContent=L.length?`共 ${L.length} 個字。${L.length>PMAX?`列印一次最多 ${PMAX} 個字，會印前面 ${PMAX} 個。`:''}`:'這裡還沒有單字，請選其他來源。';$('#oa').disabled=$('#op').disabled=!L.length;sheet(8)};
  const sheet=n=>{$('#sheet').innerHTML=L.length?`<table class="sheet"><thead><tr><th>英文</th><th>中文</th>${o.ex?'<th>例句</th>':''}</tr></thead><tbody>${L.slice(0,n).map(([w,p,z,e,t])=>`<tr><td>${o.hide==='w'?'':`<b class="en" lang="en">${esc(w)}</b>${p?`<br><span class="muted small">/${esc(p)}/</span>`:''}`}</td><td>${o.hide==='z'?'':esc(z)}</td>${o.ex?`<td>${o.hide==='w'?'':`<span class="en" lang="en">${esc(e)}</span>`}${o.hide==='z'||!t?'':`<br><span class="small">${esc(t)}</span>`}</td>`:''}</tr>`).join('')}</tbody></table>${n<9&&L.length>n?`<p class="small muted noprint">只預覽前 ${n} 個。</p>`:''}`:''};
  $('#os').onchange=e=>{o.s=e.target.value;draw()};$('#ou').onchange=e=>{o.u=e.target.value;draw()};$('#oh').onchange=e=>{o.hide=e.target.value;sheet(8)};$('#oe').onchange=e=>{o.ex=e.target.checked;sheet(8)};
  $('#oa').onclick=()=>saveFile(`英文單字-${SRC[o.s][0]}.txt`,ankiText(L,o.ex),'text/plain');
  const done=()=>{document.body.classList.remove('pr');if($('#sheet'))sheet(8)};$('#op').onclick=()=>{sheet(PMAX);document.body.classList.add('pr');window.print()};addEventListener('afterprint',done);onLeave(()=>{removeEventListener('afterprint',done);document.body.classList.remove('pr')});draw()}
