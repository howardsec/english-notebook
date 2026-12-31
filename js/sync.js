/* 雲端同步：進度存到使用者自己的 Google 雲端硬碟「應用程式資料」隱藏資料夾。
   - 只要求 drive.appdata 權限，看不到使用者的其他檔案
   - 授權（token）只放在記憶體，不寫入 localStorage、不出現在網址或紀錄
   - 作文草稿與語音設定不上傳 */
const Sync=(()=>{
  const ID=String(window.GOOGLE_CLIENT_ID||''),SCOPE='https://www.googleapis.com/auth/drive.appdata',NAME='progress.json',FLAG='english-notebook-sync',MAX=4e6;
  const API='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files';
  const framed=window.top!==window.self; // 被別的網站嵌入時停用，避免誘導點擊
  const available=/^[\w-]+\.apps\.googleusercontent\.com$/.test(ID)&&window.isSecureContext&&/^https?:$/.test(location.protocol)&&!framed;
  let token='',until=0,client=null,loading=null,busy=null,timer=0,msg='',want=null;
  const flag=()=>{try{return JSON.parse(localStorage.getItem(FLAG))||{}}catch(e){return {}}};
  const setFlag=o=>{try{o?localStorage.setItem(FLAG,JSON.stringify(o)):localStorage.removeItem(FLAG)}catch(e){}};
  const enabled=()=>available&&!!flag().on;
  const live=()=>!!token&&Date.now()<until;
  const say=t=>{msg=t;$$('.sync-msg').forEach(e=>e.textContent=t)};
  class Fail extends Error{}

  function load(){return loading??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{client=google.accounts.oauth2.initTokenClient({client_id:ID,scope:SCOPE,include_granted_scopes:false,callback:onToken,error_callback:e=>finish(e?.type==='popup_failed_to_open'?'瀏覽器擋下了登入視窗，請允許彈出式視窗後再試':'登入視窗已關閉，尚未同步')});ok()};s.onerror=()=>{loading=null;s.remove();no(new Fail('連不上 Google，請確認網路後再試'))};document.head.append(s)})}
  function finish(t){want=null;say(t)}
  function onToken(r){const next=want;want=null;
    if(!r||r.error||!r.access_token)return say('沒有取得授權，尚未同步');
    if(!google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE))return say('需要勾選「應用程式資料」的權限才能同步');
    token=r.access_token;until=Date.now()+Math.max(0,(+r.expires_in||0)-60)*1000;next?.()}
  /* 一定要在點擊事件裡直接呼叫，手機才不會擋下登入視窗 */
  function auth(next){if(live())return next();if(!client)return say('登入元件還在載入，請稍候再按一次');want=next;say('請在 Google 視窗完成登入');client.requestAccessToken({prompt:''})}

  async function call(url,opt={}){let r;try{r=await fetch(url,{...opt,headers:{...opt.headers,Authorization:'Bearer '+token},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'})}catch(e){throw new Fail('連不上 Google 雲端硬碟，進度仍保存在這台裝置')}
    if(r.status===401){token='';throw new Fail('授權已到期，請再按一次同步')}
    if(r.status===403||r.status===429)throw new Fail('Google 暫時拒絕這次要求，請稍後再試');
    if(!r.ok&&!(opt.method==='DELETE'&&r.status===404))throw new Fail('Google 雲端硬碟回應錯誤（'+r.status+'）');return r}
  async function files(){const q=new URLSearchParams({spaces:'appDataFolder',q:`name='${NAME}' and trashed=false`,fields:'files(id,size)',orderBy:'createdTime',pageSize:'20'});
    const j=await(await call(API+'?'+q)).json();return (Array.isArray(j.files)?j.files:[]).filter(f=>/^[\w-]{5,200}$/.test(f.id))}
  async function read(f){if(+f.size>MAX)throw new Fail('雲端進度檔大小異常，已停止同步');const t=await(await call(`${API}/${f.id}?alt=media`)).text();if(t.length>MAX)throw new Fail('雲端進度檔大小異常，已停止同步');
    let o;try{o=JSON.parse(t)}catch(e){throw new Fail('雲端進度檔已損壞，已停止同步，這台裝置的進度沒有變動')}
    if(o&&Number(o.v)>1)throw new Fail('雲端進度來自較新的版本，請重新開啟程式更新後再同步');
    const c=cleanProgress(o);if(!c)throw new Fail('雲端進度檔格式不符，已停止同步，這台裝置的進度沒有變動');return c}
  const canon=o=>o&&typeof o==='object'?Array.isArray(o)?'['+o.map(canon).join()+']':'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join()+'}':JSON.stringify(o);

  function run(){return busy??=(async()=>{try{say('同步中…');const list=await files(),got=[];for(const f of list)got.push(await read(f));
      got.forEach(mergeProgress);saveLocal();const out=cloudCopy(),body=JSON.stringify(out);
      const same=o=>canon({...cloudCopy(o),set:0}); // 程度設定各裝置可以不同，不因此重寫
      if(list.length!==1||same(S)!==same(got[0])){
        if(list.length)await call(`${UP}/${list[0].id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});
        else{const b='en'+crypto.randomUUID();await call(`${UP}?uploadType=multipart&fields=id`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:NAME,parents:['appDataFolder']})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`})}
        for(const f of list.slice(1))await call(`${API}/${f.id}`,{method:'DELETE'})} // 兩台同時建立時會有兩份，合併後留一份
      setFlag({on:1,t:Date.now()});say('已同步，'+when());return true}
    catch(e){say(e instanceof Fail?e.message:'同步失敗，進度仍保存在這台裝置');return false}
    finally{busy=null}})()}
  const when=()=>{const t=+flag().t;return t?new Date(t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'尚未同步'};
  const redraw=()=>{if(!document.body.classList.contains('busy')&&/^(#\/(home|me)?)?$/.test(location.hash))route()};
  const click=()=>auth(async()=>{if(await run())redraw()});
  function changed(){if(!enabled()||!live())return;clearTimeout(timer);timer=setTimeout(run,20000)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer&&enabled()&&live()){clearTimeout(timer);timer=0;run()}});
  function off(){clearTimeout(timer);const t=token;token='';until=0;setFlag(null);msg='';if(t&&window.google)google.accounts.oauth2.revoke(t,()=>{})}
  const erase=()=>auth(async()=>{try{if(busy)await busy;say('刪除中…');for(const f of await files())await call(`${API}/${f.id}`,{method:'DELETE'});off();toast('雲端進度已刪除，並已取消授權');route()}catch(e){say(e instanceof Fail?e.message:'刪除失敗，請稍後再試')}});

  function box(){if(!available)return '';const on=enabled();
    return `<h2>雲端同步</h2>${on?`<p class="muted">進度存在你的 Google 雲端硬碟隱藏資料夾。授權只在這次開啟期間有效，下次開啟後再按一次同步。作文草稿只留在這台裝置。</p><div class="row"><button class="btn main" id="sy">立即同步</button><button class="btn" id="so">在這台裝置停用</button><button class="btn quiet" id="sd">刪除雲端進度</button></div>`
      :`<p class="muted">用你的 Google 雲端硬碟，讓手機和電腦共用同一份進度。只會要求讀寫本程式自己的資料，看不到你的其他檔案。作文草稿不會上傳。</p><div class="row"><button class="btn" id="sl">啟用雲端同步</button><button class="btn main" id="sy" hidden>用 Google 帳號繼續</button></div>`}<p class="sync-msg muted" role="status">${esc(msg||(on?'上次同步：'+when():''))}</p>`}
  function bind(){if(!available)return;const ready=()=>load().catch(e=>say(e.message));if(enabled())ready();
    if($('#sl'))$('#sl').onclick=async()=>{say('載入中…');await ready();if(client&&$('#sl')){$('#sl').hidden=true;$('#sy').hidden=false;say('')}};
    if($('#sy'))$('#sy').onclick=click;
    if($('#so'))$('#so').onclick=()=>{off();toast('已停用，雲端的進度仍保留');route()};
    if($('#sd'))$('#sd').onclick=()=>{if(confirm('確定要刪除雲端進度嗎？刪除後無法復原。這台裝置的進度會保留；其他裝置若仍啟用同步，下次同步時會再次上傳。'))erase()}}
  const homeBox=()=>enabled()?`<div class="row" style="margin-top:20px"><button class="btn" id="sy">同步進度</button><span class="sync-msg muted" role="status">${esc(msg||'上次同步：'+when())}</span></div>`:'';
  return {box,bind,homeBox,changed,off,enabled};
})();
