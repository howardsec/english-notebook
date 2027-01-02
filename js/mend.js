/* 批改引擎：在裝置上用規則改正常見錯誤，每一處都附原因，文字不會離開裝置。
   只收規則明確的錯誤，寧可漏掉也不要把對的改成錯的 */
const Mend=(()=>{
let V=null;
const COUNT=new Set('bed desk bedroom bathroom neighborhood mother father dog book day friend hour minute cat house table chair room door window car bus train plane ship boat bike road street school shop store park bank hotel office restaurant company team class teacher student doctor nurse boy girl baby brother sister son daughter uncle aunt cousin parent neighbor customer client colleague boss manager week month year night word sentence question answer lesson test exam country city town place apple egg bird tree flower shirt shoe hat coat bag box cup bottle glass key phone computer picture photo movie song story letter email report meeting project plan problem idea reason way thing time language sport game ticket trip hobby pet'.split(' '));
/* 動詞表：每個變化形對應原形。B 原形、S 第三人稱、P 過去式、PP 過去分詞、G 進行式 */
function build(){
  const irr=new Map(),ps=new Set();IRREG.forEach(g=>g.v.forEach(([b,p,pp])=>{irr.set(b,[p.split('/')[0],pp.split('/')[0],[...p.split('/'),...pp.split('/')]]);[...p.split('/'),...pp.split('/')].forEach(x=>x===b||ps.add(x))}));
  V={B:new Set(),S:new Map(),P:new Map(),PP:new Map(),G:new Map(),past:new Map(),pp:new Map(),ing:new Map(),N:new Set(),N1:new Set(),head:new Set(),n:new Map()};
  DB.W.forEach(w=>{const b=w[0].toLowerCase(),z=w[2],f=(w[4]||'').toLowerCase().split(' ').filter(Boolean);V.head.add(b);if(!/^[a-z]{2,}$/.test(b))return;
    /* 第一級的單字沒有標詞性，從變化形判斷：有 -ing 的當動詞，只有複數的當名詞 */
    const pos=/(^|　|\s)[a-z]+\. /.test(z),vb=pos?/(^|　|\s)v[it]?\. /.test(z):f.some(x=>/ing$/.test(x))&&(f.length>2||irr.has(b));
    if(pos?/(^|　|\s)n\. /.test(z):!vb&&f.some(x=>x===plural(b))||COUNT.has(b)){V.N.add(b);if(!pos||/^n\. /.test(z))V.N1.add(b)}
    /* saw、found 這類字，當其他動詞的過去式比較常見 */
    if(!vb||ps.has(b)&&!irr.has(b)||/^(lay|guy|need to|evening|morning|be|can|may|must|will|shall|do|have|am|is|are|was|were|did|does|has|had|been|being|done|ought|like|down|out|up|near|home)$/.test(b)||/[^s]s$/.test(b)&&V.B.has(b.slice(0,-1)))return;
    const r=irr.get(b),ed=f.find(x=>/ed$/.test(x)&&x.slice(0,2)===b.slice(0,2)),p=r?r[0]:ed||edForm(b),pp=r?r[1]:ed||edForm(b),g=f.find(x=>/ing$/.test(x)&&x.slice(0,2)===b.slice(0,2))||ingForm(b);
    V.B.add(b);V.S.set(sForm(b),b);V.G.set(g,b);V.ing.set(b,g);V.past.set(b,p);V.pp.set(b,pp);(r?r[2]:[p,pp]).forEach(x=>V.P.has(x)||V.P.set(x,b))});
  for(const [b,s,p,pp,g] of [['do','does','did','done','doing'],['have','has','had','had','having'],['like','likes','liked','liked','liking']]){V.B.add(b);V.S.set(s,b);V.P.set(p,b);V.P.set(pp,b);V.G.set(g,b);V.past.set(b,p);V.pp.set(b,pp);V.ing.set(b,g)}
}
const low=s=>s.toLowerCase();
/* 只當動詞用、不會和名詞混淆的常用字 */
const PURE='go|eat|agree|think|know|want|need|get|come|see|make|take|buy|speak|learn|believe|understand|say|tell|feel|enjoy|write|become|read|listen|cook|sing|swim|watch|play|find|meet|give|bring|send|sell|teach|wear|drive|ride|stay|wait|wash|clean|finish|arrive|leave|live|improve|do|have|be|hear|choose|sleep|lose|win|pay|ask|help|talk|work|study|use|open|close|join|move|grow|draw|fly|keep|try|spend';
const STATE='agree|know|want|need|believe|understand|think|hope|like|love|hate|prefer|disagree|depend|remember|forget|mean|own';
const UNC='information|advice|furniture|equipment|homework|luggage|baggage|knowledge|money|traffic|music|news|weather|housework|software|progress|water|rice|bread|time';
const NUM='two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|\\d{1,3}';
const UNIT='minute|hour|day|week|month|year';
const ADV='(?:always|usually|often|never|sometimes|really|also|just|still|only)';
const SHORT={big:'bigger',small:'smaller',fast:'faster',cheap:'cheaper',easy:'easier',hot:'hotter',cold:'colder',tall:'taller',old:'older',young:'younger',happy:'happier',busy:'busier',good:'better',bad:'worse',high:'higher',low:'lower',long:'longer',short:'shorter',early:'earlier',late:'later',strong:'stronger',heavy:'heavier',healthy:'healthier',nice:'nicer',rich:'richer',new:'newer'};
const COMP=[...new Set(Object.values(SHORT))].join('|');
const ADJ='happy|tired|hungry|thirsty|busy|sad|sick|late|ready|sorry|afraid|interested|angry|nervous|excited|bored|worried|glad|proud|lazy|shy|free|sure|different|important|beautiful|fine|lucky|scared|surprised';
const JOB='student|teacher|engineer|doctor|nurse|manager|programmer|designer|accountant|driver|cook|chef|lawyer|salesperson|housewife|boy|girl|man|woman|writer|singer|secretary|clerk|waiter|waitress|police officer|office worker|beginner|child|kid';
const THING='car|dog|cat|bike|bicycle|house|meeting|question|problem|dream|headache|cold|fever|sister|brother|son|daughter|girlfriend|boyfriend|plan|idea|appointment|reservation|job';
const MON='january|february|march|april|may|june|july|august|september|october|november|december';
/* 這些字也常當名詞，後面有受詞或介系詞時才當動詞看 */
const NV=/^(work|play|help|talk|study|use|move|need|stay|read|be|sleep|try|do|feel|find|open|close|wash|ride|drive|swim|cook|watch|sing|have|drive|answer|order|plan)$/i,OBJ=/^ (?:the|a|an|my|your|his|her|our|their|to|at|in|on|with|for|every|tv|music|english|me|him|them|us|games?|basketball|books?|dinner|lunch|breakfast|hard|there|here|home|very|well)\b/i;
const DAY='monday|tuesday|wednesday|thursday|friday|saturday|sunday';
const DEV='light|lights|tv|television|computer|air conditioner|fan|radio|heater|lamp';
const NAMES0=m=>m[0].toUpperCase()+m.slice(1).toLowerCase();
/* 後面接標點、句尾或這些字時，才確定前一個字是名詞詞組的結尾 */
const ENDN=s=>/^\s*([.,!?;:)]|$)/.test(s)||/^ (in|on|at|and|or|but|are|is|was|were|from|to|for|with|when|because|who|that|which|every|now|today|yesterday|here|there|so|if|after|before|by|near|of|ago|later|last|next|this|about|together|too|also|have|had|can|will)\b/i.test(s);
const PL={child:'children',man:'men',woman:'women',person:'people',foot:'feet',tooth:'teeth',mouse:'mice',life:'lives',wife:'wives',knife:'knives',leaf:'leaves',shelf:'shelves',hero:'heroes',potato:'potatoes',tomato:'tomatoes',photo:'photos',piano:'pianos',radio:'radios',video:'videos',kilo:'kilos',zoo:'zoos'};
const plural=w=>PL[w]||(/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':/(s|x|z|ch|sh)$/.test(w)?w+'es':w+'s');
const NOPL=new RegExp('^('+UNC+'|hundred|thousand|million|billion|percent|dozen|people|staff|fish|sheep|deer|aircraft|police|noon|midnight|pm|am|more|other|many|few|kind|sort|star|metre|meter|men|women|children|feet|teeth|data|media|work|help|one|half|second|third|round|past|plus|times|degree|cent|dollar|yen|euro|pound|o|pence|strata|criteria|phenomena|bacteria|guy|hand|way)$');
const an=w=>/^(hour|honest|honor|heir)/i.test(w)?'an':/^(uni(?!n|m)|use|usu|eu|one\b|once)/i.test(w)?'a':/^[aeiou]/i.test(w)?'an':'a';
const be=(s,past)=>/^i$/i.test(s)?past?'was':'am':/^(he|she|it)$/i.test(s)?past?'was':'is':past?'were':'are';
/* 前半句已經有主詞和動詞，and 後面是另一個子句 */
const JOIN=/(?:^|[,.] |yesterday,? |ago,? |last [a-z]+,? )(?:i|we|they|he|she) [a-z]+ [^,.]*\band $/i;
const subjOk=b=>!/\b(let|lets|make|makes|made|help|helps|helped|see|saw|watch|watched|hear|heard|have|had|does|did|do|can|could|will|would|shall|should|must|may|might|to|and|or|suggest|suggested|recommend|recommended|insist|insisted|than|as|of|for|is|are|was|were|am|doesn't|don't|didn't|won't|can't|like|with|if|find|found|like|keep|kept|get|got|feel|felt|both|nor|neither|either|ever|not|leave|left|demand|demanded|propose|proposed|require|important|essential|that)$/i.test(b.trim());
const qWord=b=>/\b(do|does|did|can|could|will|would|shall|should|must|may|might|don't|doesn't|didn't|won't|can't|couldn't|wouldn't|shouldn't)$/i.test(b.trim());
const START=b=>!b.trim()||/(^|[,;]|\b(because|but|so|and|when|if|that|think|although|then|today|now|yesterday|sometimes|however))\s*$/i.test(b.trim());
/* 規則：[樣式, (分組, 前文, 後文, 語境) → 改好的文字或 null, 原因] 。依序套用 */
const R=[
/* 固定用法 */
[/\b(buyed|goed|eated|teached|comed|catched|thinked|runned|writed|speaked|taked|maked|drinked|drived|finded|gived|knowed|leaved|losed|payed|sayed|seed|selled|sended|sleeped|spended|swimmed|telled|weared|winned|bringed|breaked|choosed|falled|feeled|forgetted|getted|growed|keeped|meeted|sitted|standed|understanded|waked)\b/gi,g=>{const x=low(g[1]),b=[...V.past.keys()].find(k=>edForm(k)===x||k+'ed'===x||k+'d'===x);return b?V.past.get(b):null},'這個動詞的過去式是不規則變化。'],
[/\b(go|goes|went|come|comes|came) to ((?:work|school|the [a-z]+|[a-z]+ )?)by walk(?:ing)?\b/gi,g=>`${g[1]} to ${g[2]}on foot`,'「走路去」說 on foot，或用 walk to。'],
[/\b(go to (?:work|school) )by walk(?:ing)?\b/gi,g=>g[1]+'on foot','「走路去」說 on foot，或用 walk to。'],
[/\b(work|works|worked|working|study|studies|studied|studying|try|tried|practice|practiced) hardly\b/gi,g=>g[1]+' hard','「努力」的副詞是 hard；hardly 是「幾乎不」。'],
[/\bbecause of (i|we|they|he|she|it was|it is)\b/gi,g=>'because '+(low(g[1])==='i'?'I':g[1]),'後面是完整的句子用 because；because of 後面接名詞。'],
[/\b(i|we|they|you|he|she) no ([a-z]+)\b/gi,(g,b)=>V.B.has(low(g[2]))&&START(b)?`${g[1]} ${/^(he|she)$/i.test(g[1])?"doesn't":"don't"} ${low(g[2])}`:null,"動詞的否定用 don't 或 doesn't，不能只加 no。"],
[/\b(i) (?:am|'m) (?:very|really) (like|love|enjoy|want|need)\b/gi,g=>`${g[1]} really ${g[2]}`,'這個字本身就是動詞，前面不加 be 動詞；「很喜歡」說 really like。'],
[/\bhow long time\b/gi,()=>'how long','how long 已經包含「時間」，不再加 time。'],
[/\b(have|has) ever been\b/gi,(g,b)=>/^|[.]$/.test(b)&&/\b(i|we|they|he|she)$/i.test(b.trim())?g[1]+' been':null,'ever 用在問句和否定句；肯定句直接說 I have been …。'],
[/\bsorry for late\b/gi,()=>"sorry I'm late",'for 後面不能直接接形容詞。「抱歉遲到」說 Sorry I\'m late。'],
[/\b(long|short|black|brown|white|curly|straight|beautiful|blond) hairs\b/gi,g=>g[1]+' hair','頭髮整體不可數，用 hair。'],
[/\b(in|to|from|of) the (taiwan|taipei|tainan|taichung|kaohsiung|japan|china|korea|america|canada|tokyo|london)(?= ?[.,!?]|$)/gi,g=>`${g[1]} ${NAMES0(g[2])}`,'城市和大部分的國家名稱前面不加 the。'],
/* 問句和間接問句 */
[new RegExp(`^(am|are|is) (i|you|we|they|he|she) (?!like|sure|ready|free|ok|okay|well|open|close|clean|try\\b)(${PURE})\\b`,'gi'),(g,b,a)=>NV.test(g[3])&&!OBJ.test(a)?null:`${g[1]} ${g[2]} ${V.ing.get(low(g[3]))}`,'be 動詞開頭的問句，動詞用 V-ing；問平常的習慣用 Do 或 Does。'],
[/^(do|don't) (my|your|his|her|our|their|the) ([a-z]+) (?=[a-z]+)/gi,g=>COUNT.has(low(g[3]))?`${/^do$/i.test(g[1])?'does':"doesn't"} ${g[2]} ${g[3]} `:null,'主詞是單數，問句用 Does 開頭。'],
[/\b(do|does|did) (i|you|we|they|he|she|it) (can|could|will|would|should|must)\b/gi,g=>`${g[3]} ${g[2]}`,'can、will、should 自己就能放到句首變成問句，不再加 do。'],
[/\b(when|after|before|until|as soon as) (i|you|we|they|he|she|it) will ([a-z]+)\b/gi,(g,b)=>{const v=low(g[3]);return V.B.has(v)&&!/\b(know|ask|asked|wonder|sure|tell|told|say|said|see|guess|predict|certain|certainty|clear)\b/i.test(b)&&!/\band$/i.test(b.trim())&&!(!b.trim()&&/^when$/i.test(g[1]))?`${g[1]} ${g[2]} ${/^(he|she|it)$/i.test(g[2])?sForm(v):v}`:null},'when、after、before 這類時間子句用現在式表示未來。'],
[/^(what|where|when|why|how|who|what time|how often|how long|how much|which [a-z]+|what kind of [a-z]+) (i|you|we|they|he|she) ([a-z]+)\b(?=([^?]*)(\?)?)/gi,(g,b)=>{const x=low(g[3]),q=!!g[5],short=!/[,]| is | are | was /.test(g[4])&&g[4].trim().split(' ').length<4&&!/^(when|who|how)$/i.test(g[1]);if(!q&&!short||/,/.test(g[4]))return null;if(/^(are|is|were|was|can|will|should|could|would)$/.test(x))return `${g[1]} ${x} ${g[2]}`;const P=V.P.get(x),B0=V.B.has(x)?x:null,S0=V.S.get(x);return B0?`${g[1]} ${/^(he|she)$/i.test(g[2])?'does':'do'} ${g[2]} ${B0}`:P?`${g[1]} did ${g[2]} ${P}`:S0?`${g[1]} does ${g[2]} ${S0}`:null},'問句要把 do、does、did 或 be 動詞放在主詞前面。'],
[/\b(asked (?:me|him|her|us|them)|know|knows|tell me|wonder|don't know|not sure|remember) (where|what|when|why|how|who) (do|does|did) (i|you|we|they|he|she|it) ([a-z]+)\b/gi,g=>{const v=low(g[5]);return V.B.has(v)?`${g[1]} ${g[2]} ${g[4]} ${/^did$/i.test(g[3])?V.past.get(v):/^does$/i.test(g[3])?sForm(v):v}`:null},'句子裡的問句改用直述句的順序，不加 do、does、did。'],
[/\b(asked (?:me|him|her|us|them)|know|knows|tell me|wonder|don't know|not sure|remember) (where|what|when|why|how|who) (is|are|was|were) ((?:the|my|your|his|her|their|our|this|that) [a-z]+|he|she|it|they)(?= ?[.?!]|$)/gi,g=>`${g[1]} ${g[2]} ${g[4]} ${g[3]}`,'句子裡的問句改用直述句的順序，be 動詞放在主詞後面。'],
[/^if (i|you|we|they|he|she|it) will (not )?([a-z]+)\b/gi,g=>{const v=low(g[3]),s3=/^(he|she|it)$/i.test(g[1]);return V.B.has(v)&&!g[2]?`if ${g[1]} ${s3?sForm(v):v}`:g[2]&&V.B.has(v)?`if ${g[1]} ${s3?"doesn't":"don't"} ${v}`:v==='be'&&!g[2]?`if ${g[1]} ${be(g[1])}`:null},'if 子句說的是未來的事，也用現在式，主要子句才用 will。'],
[/\balot\b/gi,()=>'a lot','a lot 要分開寫成兩個字。'],
[/\byesterday night\b/gi,()=>'last night','「昨晚」說 last night，不說 yesterday night。'],
[/\btoday (morning|afternoon|evening)\b/gi,g=>'this '+g[1],'「今天早上」說 this morning，不說 today morning。'],
[new RegExp(`\\bhow (do you think|to say) (about|of)\\b`,'gi'),g=>/think/i.test(g[1])?'what do you think '+g[2]:null,'問看法用 what：What do you think of/about …？'],
[/\bhow do you think\b(?=\s*\?)/gi,()=>'what do you think','問看法用 what，不用 how。'],
[/\b(i|we|they|he|she|you) (very much|very) (like|likes|love|loves|enjoy|enjoys|want|wants|hope|miss|need|liked|loved)\b/gi,g=>`${g[1]} really ${g[3]}`,'very 不能直接修飾動詞，動詞前面用 really，或把 very much 放到句尾。'],
[/\baccording to me\b/gi,()=>'in my opinion','表達自己的看法用 in my opinion；according to 後面接別人或資料來源。'],
[/\bin my opinion, i think\b/gi,()=>'in my opinion,','in my opinion 和 I think 意思相同，擇一即可。'],
[/\bby my own\b/gi,()=>'on my own','「靠自己」是 on my own 或 by myself。'],
[/\b(a|an|the) (my|your|his|our|their) (?=[a-z])/gi,g=>g[2]+' ','my、your 這類字前面不再加冠詞。'],
[/\bmost of people\b/gi,()=>'most people','泛指「大部分的人」直接說 most people。'],
[/\balmost (people|students|workers|companies)\b/gi,g=>'most '+g[1],'almost 是副詞，不能直接接名詞。「大部分的」用 most。'],
[/\bno any\b/gi,()=>'no','no 已經是「沒有任何」，不再加 any。'],
[/\b(don't|doesn't|didn't) have no\b/gi,g=>g[1]+' have any','一個句子只用一次否定，not 後面用 any。'],
[/\b(can|could) be able to\b/gi,g=>g[1],'can 和 be able to 意思一樣，擇一即可。'],
[/\b(although|though|even though)\b([^.!?]*?),? but\b/gi,g=>/,/.test(g[0].slice(0,-4))||!g[2].trim()?g[1]+g[2].replace(/,$/,'')+',':g[1]+g[2]+',','中文說「雖然…但是」，英文 although 和 but 只用一個。'],
[/^(because)\b([^.!?]*?),? so (?=i|we|he|she|they|it|you|the|my)/gi,g=>g[1]+g[2].replace(/,$/,'')+', ','中文說「因為…所以」，英文 because 和 so 只用一個。'],
/* 用錯動詞 */
[new RegExp(`\\b(open|opens|opened|opening) (the |my |a |your )?(${DEV})\\b`,'gi'),g=>({open:'turn on',opens:'turns on',opened:'turned on',opening:'turning on'})[low(g[1])]+' '+(g[2]||'the ')+g[3],'電器開關用 turn on；open 用在門、窗和盒子。'],
[new RegExp(`\\b(close|closes|closed|closing) (the |my |a |your )?(${DEV})\\b`,'gi'),g=>({close:'turn off',closes:'turns off',closed:'turned off',closing:'turning off'})[low(g[1])]+' '+(g[2]||'the ')+g[3],'關電器用 turn off；close 用在門、窗和盒子。'],
[/\b(eat|eats|ate|eating) (some |my |the |a )?(medicine|pill|pills)\b/gi,g=>({eat:'take',eats:'takes',ate:'took',eating:'taking'})[low(g[1])]+' '+(g[2]||'')+g[3],'「吃藥」用 take。'],
[/\b(see|sees|saw|seeing|look|looks|looked) tv\b/gi,g=>({see:'watch',sees:'watches',saw:'watched',seeing:'watching',look:'watch',looks:'watches',looked:'watched'})[low(g[1])]+' TV','「看電視」用 watch。'],
[/\b(see|saw|watch|watched|look|looked) (a |the |some |many )?(book|books|novel|novels|newspaper|magazine)\b(?! on| in)/gi,g=>'read '+(g[2]||'')+g[3],'「看書」用 read，過去式也寫成 read。'],
[/\b(do|does|did|doing) (a |many |some )?(mistake|mistakes)\b/gi,g=>({do:'make',does:'makes',did:'made',doing:'making'})[low(g[1])]+' '+(g[2]||'')+g[3],'「犯錯」用 make a mistake。'],
[/\b(make|makes|made|making|write|writes|wrote|writing) (my |the |some |your |his |her )?homework\b/gi,g=>({m:'do',w:'do'})[low(g[1])[0]]&&({make:'do',makes:'does',made:'did',making:'doing',write:'do',writes:'does',wrote:'did',writing:'doing'})[low(g[1])]+' '+(g[2]||'')+'homework','「寫功課」用 do homework。'],
[/\b(drive|drives|drove) (a |my |the )?(bike|bicycle|motorcycle|scooter)\b/gi,g=>({drive:'ride',drives:'rides',drove:'rode'})[low(g[1])]+' '+(g[2]||'')+g[3],'騎車用 ride；drive 用在汽車。'],
[/\blearn(ed)? (a lot of |much |more |new |many )?knowledge\b/gi,g=>'gain'+(g[1]||'')+' '+(g[2]||'')+'knowledge','「學到知識」用 gain knowledge，或直接說 learn a lot。'],
[/\bborrow me\b/gi,()=>'lend me','「借給我」是 lend me；borrow 是「向別人借」。'],
[/\b(say|says|said) (me|him|her|them|us)\b(?! in| to| that? was)/gi,(g,b,a)=>/^ (that|to|the|about|a|he|she|i|they|we)\b|^[.,]|^$/i.test(a)?({say:'tell',says:'tells',said:'told'})[low(g[1])]+' '+g[2]:null,'後面直接接人用 tell；say 要用 say to 某人。'],
[/\b(tell|tells|told) to (me|him|her|them|us|you)\b/gi,g=>g[1]+' '+g[2],'tell 後面直接接人，不加 to。'],
[/\bprice (is|was) (very |too |so )?(expensive|cheap)\b/gi,g=>`price ${g[1]} ${g[2]||''}${/^e/i.test(g[3])?'high':'low'}`,'price 用 high 或 low；expensive 和 cheap 形容東西本身。'],
/* 介系詞 */
[new RegExp(`\\b(in|on) (${NUM}|one)( o'clock| ?[ap]\\.?m\\b\\.?)`,'gi'),g=>'at '+g[2]+g[3],'幾點鐘前面用 at。'],
[new RegExp(`\\bon (${MON})(?= ?[.,!?]|$| \\d{4}\\b)`,'gi'),g=>'in '+NAMES0(g[1]),'月份前面用 in；有日期才用 on。'],
[/\b(with|to|for|some|many) foreigner\b/gi,g=>g[1]+' foreigners','泛指外國人用複數 foreigners。'],
[/\b(discuss|discusses|discussed|discussing|mention|mentions|mentioned|mentioning) about\b/gi,g=>g[1],'discuss、mention 後面直接接事情，不加 about。'],
[/\b(marry|marries|married) with\b/gi,g=>/^married$/i.test(g[1])?'married to':g[1],'「和某人結婚」用 marry 某人，或 be married to 某人。'],
[/\b(contact|contacts|contacted) (with|to) (?=me|you|us|him|her|them|the|my|our|your)/gi,(g,b)=>/\b(in|eye|close|no|any|have|lost|lose)$/i.test(b.trim())?null:g[1]+' ','contact 當動詞時直接接人，不加 with。'],
[/\b(emphasize|emphasizes|emphasized) on\b/gi,g=>g[1],'emphasize 後面直接接受詞，不加 on。'],
[/\b(return|returned|returns) back\b/gi,g=>g[1],'return 已經有「回」的意思，不再加 back。'],
[/\bexplain(ed|s)? (me|him|her|them|us) ((?:the|this|that|your|my) [a-z]+)(?= ?[.,!?]|$)/gi,g=>`explain${g[1]||''} ${g[3]} to ${g[2]}`,'「向某人解釋某事」說 explain something to me。'],
[/\bexplain(ed|s)? (me|him|her|them|us)\b/gi,g=>`explain${g[1]||''} to ${g[2]}`,'「向某人解釋」要加 to：explain to me。'],
[/\b(reply|replied|replies) (me|him|her|them|us|you|your|the)\b/gi,g=>`${g[1]} to ${g[2]}`,'reply 後面接人或信件要加 to。'],
[/\b(listen|listens|listened|listening) (music|songs?|the|my|english|radio|podcasts?|him|her|me|them|you)\b/gi,g=>`${g[1]} to ${g[2]}`,'listen 後面接受詞要加 to。'],
[/\b(wait|waits|waited|waiting) (me|you|him|her|them|us|my|the (?:bus|train|results?|answer))\b/gi,g=>`${g[1]} for ${g[2]}`,'「等某人」要加 for：wait for me。'],
[/\b(go|goes|went|going|come|comes|came|coming|get|gets|got|arrive|arrived) to (home|there|here|abroad|downtown|upstairs|downstairs)\b/gi,(g,b,a)=>/^ (of|country|page|town|owner)/i.test(a)?null:g[1]+' '+g[2],'home、there、here、abroad 這些字本身就有「到…」的意思，前面不加 to。'],
[/\b(go|goes|went|going) to (shopping|swimming|hiking|fishing|camping|jogging|skiing|dancing|running)\b/gi,(g,b,a)=>/^ (cent|mall|pool|class|lesson|trip|school)/i.test(a)?null:g[1]+' '+g[2],'「去購物、去游泳」用 go + V-ing，中間不加 to。'],
[/\b(go|goes|went|going) (school|work|bed|church|hospital|university|college|taipei|taiwan|japan|america|korea|london|the (?:park|store|supermarket|gym|library|office|beach|movies|bank|hospital|airport|station|restaurant|market)|my (?:office|school|home|house|company|room|parents|friend))\b/gi,g=>`${g[1]} ${/^hospital$/i.test(g[2])?'to the':'to'} ${/^my home$/i.test(g[2])?'my house':g[2]}`,'「去某個地方」要加 to：go to school。'],
[/\b(arrive|arrives|arrived|arriving) to\b/gi,(g,b,a)=>g[1]+(/^ (taiwan|taipei|japan|america|london|tokyo|korea|china|the (city|country))/i.test(a)?' in':' at'),'arrive 後面接小地點用 at、城市或國家用 in，不用 to。'],
[new RegExp(`\\b(in|at) (the )?(${DAY})s?\\b`,'gi'),(g,b)=>/\b(that|believe|interested)$/i.test(b.trim())?null:'on '+g[0].replace(/^\w+ (the )?/i,''),'星期幾前面用 on。'],
[/\bin (the )?weekends?\b/gi,()=>'on the weekend','「在週末」用 on the weekend 或 on weekends。'],
[/\b(in|on) the? ?night\b(?= ?[.,!?]|$)/gi,g=>/the/i.test(g[0])&&/^in/i.test(g[1])?'at night':'at night','「在晚上」說 at night；早上、下午、傍晚才用 in the。'],
[/\b(on|at) the (morning|afternoon|evening)\b(?! of| [a-z]+ing| train| flight| show| news| shift)/gi,g=>'in the '+g[2],'早上、下午、傍晚用 in the。'],
[new RegExp(`\\b(in|on|at) (yesterday|tomorrow|today|(?:last|next) (?:week|month|year|weekend|${DAY})|every day|this (?:week|month|year|morning))\\b(?!')`,'gi'),(g,b)=>/\b(interested|believe|early|late|later|down|focus|based|depend|depends|working|works|work|agree|agreed|decide|decided|settle|settled)$/i.test(b.trim())?null:g[2],'yesterday、last week、next year 這類時間前面不加介系詞。'],
[new RegExp(`\\bsince (${NUM}) (${UNIT})s?\\b(?! ago)`,'gi'),g=>`for ${g[1]} ${low(g[2])}s`,'後面是一段時間用 for；since 接開始的時間點。'],
[/\bdifferent (with|to)\b/gi,()=>'different from','「和…不同」用 different from。'],
[/\b(the )?same (with|like)\b/gi,()=>'the same as','「和…一樣」用 the same as。'],
[/\b(good|bad|great) in (english|math|sports?|cooking|speaking|singing|drawing|writing|science)\b/gi,g=>`${g[1]} at ${g[2]}`,'「擅長」用 good at。'],
[/\b(interested|interest) (on|about|at|for)\b/gi,(g,b)=>/ed$/i.test(g[1])?'interested in':null,'「對…有興趣」用 interested in。'],
[/\b(depend|depends|depended) (to|of|in)\b/gi,g=>g[1]+' on','「取決於」用 depend on。'],
[/\b(it's|it is) depends?\b/gi,()=>'it depends','depend 是動詞，直接說 It depends，不加 be 動詞。'],
[/\bprefer(s|red)? (\w+(?: \w+)?) than\b/gi,g=>`prefer${g[1]||''} ${g[2]} to`,'prefer 比較兩樣東西時用 to，不用 than。'],
[/\bthank(s| you) (your|you) (help|time|support|reply|email|kindness|advice)\b/gi,g=>`thank${g[1]} for your ${g[3]}`,'「謝謝你的…」要加 for。'],
/* 常見於面試、報告、看醫生、問路的錯誤 */
[new RegExp(`\\b(${NUM}|many|several) years experience\\b`,'gi'),g=>g[1]+' years of experience','「幾年的經驗」說 years of experience。'],
[/\b(i|we|they|you|he|she) (want|wants|wanted|need|needs|needed|hope|hopes|decide|decided|plan|planned) (hire|invite|relax|explain|introduce|prepare|reduce|receive|protect|travel(?= (?:to|around|abroad|with|alone|by)\b)|visit(?= [a-z])|save(?= [a-z])|drink(?= [a-z]))\b/gi,g=>`${g[1]} ${g[2]} to ${g[3]}`,'want、need、hope 後面再接動詞時要加 to。'],
[/\b(responsible for|in charge of|good at|interested in) ([a-z]+) (?=(?:the|a|an|my|our|your|their|his|her|new)\b)/gi,g=>V.B.has(low(g[2]))?`${g[1]} ${V.ing.get(low(g[2]))} `:null,'介系詞後面的動詞用 V-ing。'],
[/\b(suggest|suggests|suggested|recommend|recommends|recommended) to ([a-z]+)\b/gi,g=>V.B.has(low(g[2]))?`${g[1]} ${V.ing.get(low(g[2]))}`:null,'suggest、recommend 後面接 V-ing，不接 to。'],
[/\btoo (?!close\b|near\b)([a-z]+) to ([a-z]+ing)\b/gi,g=>{const x=low(g[2]),v=V.G.get(x);return v&&(!V.head.has(x)||/^(speaking|eating|sleeping|working|running|reading|writing|cooking|swimming|driving|talking|playing)$/.test(x))?`too ${g[1]} to ${v}`:null},'too … to 後面接動詞原形。'],
[/\b(am|is|are|was|were) (rose|fell|grew|went|came|happened|died|disappeared)\b/gi,(g,b)=>/\b(color|colour|it|that|this)$/i.test(b.trim())&&/^rose$/i.test(g[2])?null:g[2],'這個動詞已經是過去式，前面不加 be 動詞。'],
[/\b(is|are|was|were|be|been) (delay|cancel|finish)\b(?= ?(?:[.,!?]|$|because\b|by\b|until\b|for\b|today\b|now\b|again\b))/gi,(g,b)=>/\b(problem|issue|risk|reason|cause|cost|result|answer|word|button)s?$/i.test(b.trim())?null:`${g[1]} ${V.pp.get(low(g[2]))||low(g[2])+'ed'}`,'「被延誤、被取消」用 be 動詞加過去分詞。'],
[/\b(i|he|she) (am|is) born\b(?! to\b)/gi,(g,b)=>/\b(when|until|after|before|once)$/i.test(b.trim())?null:g[1]+' was born','出生是過去的事，用過去式 was born。'],
[/\b(i|we|they|you|he|she) (am|is|are) (lost|tired|sick|late|busy|surprised|excited|worried)(?= (?:(?:in|at|on) (?:the )?[a-z]+ )?(?:yesterday|last [a-z]+|[a-z0-9]+ [a-z]+ ago)\b)/gi,g=>`${g[1]} ${be(g[1],true)} ${g[3]}`,'句子裡是過去的時間，be 動詞用過去式 was 或 were。'],
[/^yesterday (is|are)(?= (?:very|so|really|too|hot|cold|rainy|sunny|windy|cloudy|my|a|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b)/gi,()=>'yesterday was','yesterday 是過去的時間，be 動詞用過去式 was。'],
[/\b(in|on|at) (a )?(rainy|sunny|cloudy|windy|snowy|cold|hot) day\b/gi,g=>/^on$/i.test(g[1])&&g[2]?null:`on a ${g[3]} day`,'「在下雨天」前面用 on：on a rainy day。'],
[/\b(in|at) (rainy|sunny|cloudy|windy|snowy|cold|hot) days\b/gi,g=>`on ${g[2]} days`,'「在下雨天」前面用 on：on rainy days。'],
[/\bturn (left|right) (in|on) the (bank|corner|post office|traffic lights?|lights?|convenience store|gas station|intersection|supermarket)\b/gi,g=>`turn ${g[1]} at the ${g[3]}`,'「在某個地點轉彎」前面用 at。'],
[/\b(i|we|they|you) (agree|disagree|don't agree) ((?:you|him|her|me|them|it)|(?:the|your|this|his|her|their|my) (?:idea|plan|opinion|suggestion|point|proposal|decision))(?= ?(?:[.,!?]|$|because\b|but\b))/gi,g=>`${g[1]} ${g[2]} with ${g[3]}`,'「同意某人或某個想法」要加 with：agree with you。'],
[/^(reading|learning|eating|drinking|watching|playing|studying|making|buying|taking|using|writing|doing|saving) (books|languages|vegetables|words|movies|games|friends|mistakes|notes|sports|things|videos|exercises|photos|pictures|novels|newspapers) (are|were) (?=(?:very |so |really |also |not )?(?:important|good|bad|fun|useful|helpful|easy|hard|difficult|healthy|interesting|boring|relaxing|my|a|the)\b)/gi,g=>`${g[1]} ${g[2]} ${/^are$/i.test(g[3])?'is':'was'} `,'V-ing 開頭的片語當主詞，動詞用單數。'],
[/\b(i|we|they|you)( really| also| don't)? (like|love|hate|prefer) (dog|cat|train|bus|car|movie|book|song|game|animal|flower|apple|banana|egg|noodle|vegetable|comedy|bird)\b/gi,(g,b,a)=>ENDN(a)&&!/\b(would|'d)$/i.test(b.trim())?`${g[1]}${g[2]||''} ${g[3]} ${plural(low(g[4]))}`:null,'泛指某一類東西時，可數名詞用複數。'],
/* 結構 */
[/^(?:and |but |so )?in (taiwan|taipei|japan|my (?:city|town|company|school|country|family|office|room|house)) (?:has|have) (many|some|a lot of|lots of|several|two|three|four|a|an)\b/gi,g=>`in ${g[1]}, there ${/^an?$/i.test(g[2])?'is':'are'} ${g[2]}`,'「某處有…」用 there is 或 there are。in 開頭的片語不能當主詞。'],
[/\bthere (have|has|had) (?!been|to be)(a |an |one |no |some |many |a lot of |lots of |several |two |three |four |\d+ )/gi,g=>`there ${/had/i.test(g[1])?/^(a|an|one) $/i.test(g[2])?'was':'were':/^(a|an|one) $/i.test(g[2])?'is':'are'} ${g[2]}`,'「某處有」用 there is 或 there are，不用 have。'],
[/\bthere (are|were) (an?) (?!lot|few|couple|number|variety|range|hundred|thousand|million|dozen|handful|great many|total|series|bunch|group)([a-z]+)/gi,(g,b)=>/\b(if|wish|though)$/i.test(b.trim())?null:`there ${/were/i.test(g[1])?'was':'is'} ${g[2]} ${g[3]}`,'後面是單數時用 there is。'],
[/\bthere (is|was) a lot of (people|[a-z]+s)\b/gi,g=>V.head.has(low(g[2]))&&low(g[2])!=='people'?null:`there ${/was/i.test(g[1])?'were':'are'} a lot of ${g[2]}`,'後面是複數時用 there are。'],
[/\bthere (is|was|'s) (many|several|two|three|four|five|a few)\b/gi,g=>`there ${/was/i.test(g[1])?'were':'are'} ${g[2]}`,'後面是複數時用 there are。'],
[/\bfor (get|improve|learn|become|buy|find|meet|eat|save|earn|understand|speak|pass|see) (?=a|an|the|my|more|better|money|english|new|some|it|him|her|them)/gi,g=>'to '+g[1]+' ','「為了做某事」用 to＋動詞原形；for 後面接名詞或 V-ing。'],
[/\bmany people ([a-z]+s)\b/gi,g=>{const v=V.S.get(low(g[1]));return v&&!V.head.has(low(g[1]))?'many people '+v:null},'people 是複數，動詞不加 s。'],
[/\bpeople (is|was|has|goes|likes|wants|needs|thinks|says|does|doesn't)\b/gi,(g,b)=>/\b(of|for|with|by|to|among|between|about|these|the)$/i.test(b.trim())?null:'people '+({is:'are',was:'were',has:'have',goes:'go',likes:'like',wants:'want',needs:'need',thinks:'think',says:'say',does:'do',"doesn't":"don't"})[low(g[1])],'people 是複數，動詞也用複數。'],
[/\b(i|we|they|you|he|she) (hope|hopes|think|thinks) (can|could|will|is|was)\b/gi,(g,b)=>/\b(do|does|did|what|who|which|that)\b/i.test(b)?null:`${g[1]} ${g[2]} ${/^(can|could|will)$/i.test(g[3])?low(g[1])==='i'?'I':low(g[1]):'it'} ${g[3]}`,'hope、think 後面是完整的句子，不能省略主詞。'],
[/\b(let|lets|make|makes|made) (me|him|her|them|us|you|it) to (?=[a-z]+)/gi,(g,b,a)=>V.B.has(low(a.match(/^[a-z]+/i)?.[0]||''))?g[1]+' '+g[2]+' ':null,'let、make 後面接「人＋動詞原形」，不加 to。'],
[/\b(suggest|suggests|suggested|recommend|recommends|recommended) (me|him|her|them|us|you) to\b/gi,g=>`${g[1]} ${({me:'I',him:'he',her:'she',them:'they',us:'we',you:'you'})[low(g[2])]}`,'suggest 後面接完整的句子：suggest (that) I take …，不用「人＋to」。'],
[/^how to ([^?]*)\?/gi,g=>`how do I ${g[1]}?`,'How to … 只是片語。問句要有主詞和助動詞：How do I …？'],
[/^(i) and (my [a-z]+|[a-z]+)(?= (am|is|are|was|were|go|went|like|have|had|will|can|want|play|played|live|work)\b)/gi,g=>`${g[2].replace(/^my/i,'My')} and I`,'英文習慣把自己放後面：My friend and I。'],
/* 助動詞 */
[/\b(can|could|will|would|should|must|might|can't|cannot|couldn't|won't|wouldn't|shouldn't)( not)? to (?=([a-z]+))/gi,(g,b)=>V.B.has(low(g[3]))&&!/\b(what|all|everything|whatever|best) (i|we|you|he|she|they)$/i.test(b.trim())&&!/\b(the|a|my|his|her|their|our|your)$/i.test(b.trim())?g[1]+(g[2]||'')+' ':null,'can、will、should 這類助動詞後面直接接動詞原形，不加 to。'],
[new RegExp(`\\b(can|could|will|would|should|must|might|can't|cannot|couldn't|won't|wouldn't|shouldn't)( not)?( ${ADV})? ([a-z]+)\\b`,'gi'),(g,b)=>{const x=low(g[4]);if(V.B.has(x)||/(^|\b(why|how|when|where))\s*$/i.test(b)||/\b(the|a|my|his|her|their|our|your|free|good)$/i.test(b.trim()))return null;const v=((!V.head.has(x)||/^(swimming|shopping|cooking|singing|dancing|running|reading|writing|speaking|playing|working|talking|driving|sleeping|eating|going)$/.test(x))&&V.G.get(x))||V.S.get(x)||V.P.get(x);return v&&!(V.N.has(x)&&!V.P.has(x)&&!/ing$/.test(x))&&x!=='being'?g[1]+(g[2]||'')+(g[3]||'')+' '+v:null},'can、will、should 這類助動詞後面用動詞原形。'],
[new RegExp(`\\b(do|does|did) (i|you|we|they|he|she|it)( ${ADV})? ([a-z]+)\\b`,'gi'),g=>{const x=low(g[4]);if(V.B.has(x))return null;const v=V.P.get(x)||V.S.get(x);if(!v)return null;return `${V.P.has(x)&&low(g[1])!=='did'?'did':g[1]} ${g[2]}${g[3]||''} ${v}`},'問句已經用 do、does、did 表示時態，後面的動詞用原形。'],
[new RegExp(`\\b(don't|doesn't|didn't|do not|does not|did not)( ${ADV})? ([a-z]+)\\b`,'gi'),g=>{const x=low(g[3]);if(V.B.has(x))return null;const v=V.P.get(x)||V.S.get(x)||(!V.head.has(x)&&V.G.get(x));if(!v)return null;const a=V.P.has(x)&&!V.S.has(x)?/not/i.test(g[1])&&/ /.test(g[1])?'did not':"didn't":g[1];return `${a}${g[2]||''} ${v}`},"don't、doesn't、didn't 後面用動詞原形，時態由助動詞表示。"],
[/\b(want|wants|wanted|need|needs|needed|have|has|had|like|plan|planned|decide|decided|hope|hoped|try|tried|going|able|ready|happy|glad|nice|would like|love) to ([a-z]+)\b/gi,g=>{const x=low(g[2]);if(V.B.has(x))return null;const v=(!V.head.has(x)&&V.G.get(x))||V.P.get(x)||V.S.get(x);return v&&!V.N.has(x)?g[1]+' to '+v:null},'to 後面接動詞原形。'],
[/\blook(s|ed|ing)? forward to ([a-z]+)\b/gi,g=>{const x=low(g[2]);return V.B.has(x)&&new RegExp(`^(${PURE}|receive|discuss|visit)$`).test(x)&&!/^(work|help|talk)$/.test(x)?`look${g[1]||''} forward to ${V.ing.get(x)}`:null},'look forward to 的 to 是介系詞，後面接 V-ing。'],
[/\b(enjoy|enjoys|enjoyed|finish|finished|avoid|avoided|practiced|consider|considered) to ([a-z]+)\b/gi,g=>V.ing.has(low(g[2]))?g[1]+' '+V.ing.get(low(g[2])):null,'enjoy、finish、avoid、practice 後面接 V-ing。'],
[new RegExp(`\\b(enjoy|enjoys|enjoyed|finish|finished|avoid|practice|interested in|good at|bad at|afraid of|tired of|instead of|thank you for|thanks for|think about|dream of|before|without) (${PURE})\\b`,'gi'),(g,b,a)=>/^(work|play|help|talk|study|use|move|need|stay|read|be|sleep|try|do|feel|find|open|close|wash|ride|drive|swim)$/i.test(g[2])&&!/^ (the|a|my|your|to|tv|music|english|me|him|her|them|games?|basketball|books?|in|on|with|for)\b/i.test(a)||/^(before|without)$/i.test(g[1])&&/^(play|work|use|help|need|have|do)$/i.test(g[2])?null:g[1]+' '+V.ing.get(low(g[2])),'這些字後面的動詞要用 V-ing。'],
[/\b(want|wants|wanted|decide|decided|hope|hoped|agree|agreed|promise|promised|refuse|refused) ([a-z]+ing)\b/gi,g=>{const x=low(g[2]),v=V.G.get(x);return v&&!V.head.has(x)?g[1]+' to '+v:null},'want、decide、hope 後面接 to＋動詞原形。'],
[new RegExp(`\\b(i|we|they|you|he|she) (want|wants|wanted|need to|hope|decide|decided) (${PURE})\\b`,'gi'),(g,b,a)=>/to$/i.test(g[2])||/^(help|work|talk|need|use|think|feel|play|drive|ride|sleep|stay|move)$/i.test(g[3])&&!/^ (to|the|a|my|in|on|with)\b/i.test(a)?null:`${g[1]} ${g[2]} to ${g[3]}`,'want、hope、decide 後面接動詞時要加 to。'],
[new RegExp(`\\b(spend|spends|spent) ([^.!?]{2,28}?) to (${PURE})\\b`,'gi'),g=>/\b(money|time|minutes?|hours?|days?|weeks?|months?|years?|dollars)$/i.test(g[2])?`${g[1]} ${g[2]} ${V.ing.get(low(g[3]))}`:null,'spend 時間或金錢後面接 V-ing。'],
[new RegExp(`\\b(i|we|they|you|he|she)( really| also| don't| doesn't)? (like|likes|love|loves|hate|hates) (${PURE}|cook|travel)\\b`,'gi'),(g,b,a)=>/\b(if|what|who|as|would|'d|feel|look)$/i.test(b.trim())||NV.test(g[4])&&!OBJ.test(a)||/^travel$/i.test(g[4])?null:`${g[1]}${g[2]||''} ${g[3]} ${V.ing.get(low(g[4]))}`,'like、love、hate 後面的動詞用 V-ing，或用 to＋原形。'],
[new RegExp(`\\b(forget|forgot|remember|remembered|need|needs|needed|learn|learned|try|plan|planned) (${PURE})\\b`,'gi'),(g,b,a)=>NV.test(g[2])&&!OBJ.test(a)||/^(think|feel)$/i.test(g[2])||/\b(the|a|no|my|your|his|her|their|our|in|of)$/i.test(b.trim())||/^(help|work|clean|open)$/i.test(g[2])||/n't$|\bnot$/i.test(b.trim())&&/^need$/i.test(g[1])?null:g[1]+' to '+g[2],'這個動詞後面再接動詞時，中間要加 to。'],
[new RegExp(`\\b(first time|second time|last time) (?:to )?(${PURE})\\b`,'gi'),(g,b)=>/\b(my|our|his|her|their)$/i.test(b.trim())&&/\b(is|was)\b/i.test(b)?`${g[1]} ${V.ing.get(low(g[2]))}`:null,'「第一次做某事」說 my first time＋V-ing。'],
/* be 動詞 */
[new RegExp(`\\b(i) (?:am not|'m not) (know|understand|agree|like|want|need|think|believe|remember)\\b`,'gi'),g=>`${g[1]} don't ${g[2]}`,"一般動詞的否定用 don't，不用 be 動詞。"],
[/\band (i|my [a-z]+|you) are agree\b/gi,g=>`and ${g[1]} agree`,'agree 本身就是動詞，前面不加 be 動詞。'],
[/\b(yesterday|last night|last week|last month|last year),? (i|he|she|it|we|they|you) (am|is|are)\b/gi,g=>`${g[0].slice(0,-g[3].length)}${be(g[2],true)}`,'過去的時間用 was 或 were。'],
[/\b(am|is|are|was|were) used to (get|go|eat|work|live|drive|drink|wake|sleep|study|speak|cook|take) (?=up|to|early|late|alone|here|in|with|the|a|hard|at|on|english|spicy)/gi,(g,b)=>/\b(i|we|they|he|she|you)$/i.test(b.trim())?`${g[1]} used to ${V.ing.get(low(g[2]))} `:null,'「習慣做某事」是 be used to＋V-ing。'],
[/\b(can|will|could|must|want to|wants to|hope to) success\b(?= ?[.,!?]|$| in\b)/gi,g=>g[1]+' succeed','success 是名詞，動詞是 succeed。'],
[/\b(am|is|are|was|were) (so |very |really )(boring|exciting|tiring|disappointing|surprising) to (see|hear|meet|know|go|be|visit)\b/gi,(g,b)=>/\b(i|we|they|he|she)$/i.test(b.trim())?`${g[1]} ${g[2]}${low(g[3]).replace(/ing$/,'ed')} to ${g[4]}`:null,'形容人的感受用 -ed。'],
[/\b(they|we) are (my|his|her|our|your|their) ((?:good |best |new |old )?)([a-z]+)(?= ?[.,!?]|$)/gi,g=>COUNT.has(low(g[4]))&&!/^(team|family|class|company)$/i.test(g[4])?`${g[1]} are ${g[2]} ${g[3]}${plural(low(g[4]))}`:null,'主詞是複數，後面的名詞也用複數。'],
[/\b(is|was) broke(?= ?[.,!?]|$)/gi,(g,b)=>/\b(phone|computer|car|bike|watch|machine|window|door|it|tv|printer|laptop|chair|glass|cup)$/i.test(b.trim())?g[1]+' broken':null,'東西壞了用 broken；broke 當形容詞是「沒錢」。'],
[/\b(speak|sing|play|dance|cook|swim|write|play guitar|play the guitar|play the piano|play piano|speak english|sing songs) (very )?good(?= ?[.,!?]|$)/gi,g=>`${g[1]} ${g[2]||''}well`,'修飾動詞用副詞 well，不用 good。'],
[/\b(am|'m|is|are|was|were|'re) (not |very |so |really )?interesting in\b/gi,g=>`${g[1]} ${g[2]||''}interested in`,'「對…有興趣」是 be interested in；interesting 形容事物有趣。'],
[/\b(movie|book|class|game|story|film|lesson|meeting|party|trip|job|show|speech|weather|news) (is|was) (very |so |really |too |a little )?(bored|excited|interested|confused|tired|surprised|disappointed)\b/gi,g=>`${g[1]} ${g[2]} ${g[3]||''}${g[4].replace(/ed$/i,'')+'ing'}`,'形容事物給人的感受用 -ing；人的感受用 -ed。'],
[/\b(it)( very| so| really| too| not)? (hot|cold|good|important|easy|difficult|far|expensive|cheap|nice|late|hard|true|fun|delicious|beautiful|interesting|boring|sunny|cloudy|windy)\b(?! [a-z]+ (?:is|was)\b)/gi,(g,b)=>START(b)&&!qWord(b)?`${g[1]} is${g[2]||''} ${g[3]}`:null,'形容詞前面要有 be 動詞：It is hot。'],
[/\b(i|we|they|he|she) (am|is|are) (here|there|busy|sick|married|single|in [a-z]+|a [a-z]+) (since (?!i\b|we\b|they\b|he\b|she\b)[a-z0-9]+)/gi,g=>`${g[1]} ${/^(he|she)$/i.test(g[1])?'has':'have'} been ${g[3]} ${g[4]}`,'since 表示從過去持續到現在，用 have been 或 has been。'],
[new RegExp(`\\b(i am|i'm|he is|he's|she is|she's|we are|we're|they are|they're|you are|you're) (${STATE}|go|eat|come|see|make|take|buy|speak|learn|say|tell|feel|enjoy|write|read|listen|watch|play|live|work|study|stay|wait)\\b`,'gi'),(g,b,a)=>{const s=g[1].match(/^\w+/)[0],v=low(g[2]),S3=/^(he|she)$/i.test(s);if(/^like$/.test(v)&&!/^ (to|it|them|him|her|coffee|music|english)\b/i.test(a))return null;if(/^(love|hope|work|play|study|live|own|read)$/.test(v)&&/^ ?[.,!?]/.test(a)&&v!=='work'&&v!=='study')return null;return /^(own)$/.test(v)?null:new RegExp(`^(${STATE})$`).test(v)?`${s} ${S3?sForm(v):v}`:`${g[1]} ${V.ing.get(v)}`},(f,t)=>/ing$/.test(t)?'be 動詞後面不能直接接動詞原形。正在做用 be＋V-ing；平常的習慣就拿掉 be 動詞。':'這個字本身就是動詞，前面不加 be 動詞。'],
[new RegExp(`\\b(i|he|she|we|they)( very| so| really| too| not)? (${ADJ})\\b`,'gi'),(g,b,a,c)=>START(b)&&!qWord(b)?`${g[1]} ${be(g[1],c.past)}${g[2]||''} ${g[3]}`:null,'形容詞前面要有 be 動詞：I am tired。'],
[/\b(i|he|she|we|they) (from) (?=[a-z])/gi,(g,b,a,c)=>START(b)?`${g[1]} ${be(g[1],c.past)} from `:null,'「我來自…」要有 be 動詞：I am from …'],
[/\b(i|he|she|we|they) (not )?([a-z]+ing)\b/gi,(g,b,a,c)=>V.G.has(low(g[3]))&&!V.head.has(low(g[3]))&&START(b)&&!/\b(am|is|are|was|were)$/i.test(b.trim())?`${g[1]} ${be(g[1],c.past)} ${g[2]||''}${g[3]}`:null,'V-ing 不能單獨當動詞，前面要有 be 動詞。'],
[/\b(i|we|they|you|he|she) (feel|feels|felt|am|is|are|was|were) (very |so |really |a little )?(boring|exciting|tiring|interesting|confusing|surprising|disappointing|relaxing)\b(?= ?(?:[.,!?]|$|because|when|about|today|now))/gi,(g,b)=>`${g[1]} ${g[2]} ${g[3]||''}${({boring:'bored',exciting:'excited',tiring:'tired',interesting:'interested',confusing:'confused',surprising:'surprised',disappointing:'disappointed',relaxing:'relaxed'})[low(g[4])]}`,'形容人的感受用 -ed；-ing 形容讓人有這種感受的事物。'],
[new RegExp(`\\b(am|is|are) (${NUM}|[a-z]+ty(?:-[a-z]+)?) years?(?= ?(?:[.,!?]|$|and\\b|now\\b))`,'gi'),(g,b)=>/\b(i|he|she|they|we|you|son|daughter|brother|sister|father|mother)$/i.test(b.trim())?`${g[1]} ${g[2]} years old`:null,'年齡說 … years old，或只說數字。'],
[new RegExp(`\\b(my|his|her|our|your|the) ([a-z]+) (is|are|was|were) (work|live|study|go|come|eat|cook|wait|play|learn|write|read|watch) (?=in|at|to|from|for|a|the|tv|dinner|english|with|on)`,'gi'),(g,b)=>V.N.has(low(g[2]))||V.N.has(low(g[2]).replace(/s$/,''))?`${g[1]} ${g[2]} ${g[3]} ${V.ing.get(low(g[4]))} `:null,'be 動詞後面不能直接接動詞原形。正在做用 be＋V-ing；平常的習慣就拿掉 be 動詞。'],
/* 完成式 */
[/\b(i|we|they|he|she) (?:am|is|are) ([a-z]+ing) ([^.!?]{0,30}?)(since (?!i\b|we\b|they\b|he\b|she\b)[a-z0-9]+)/gi,g=>V.G.has(low(g[2]))?`${g[1]} ${/^(he|she)$/i.test(g[1])?'has':'have'} been ${g[2]} ${g[3]}${g[4]}`:null,'since 表示從過去持續到現在，用 have been＋V-ing。'],
[/\b(can|could|will|would|should) (you|i|we|they|he|she) ([a-z]+)\b/gi,g=>{const x=low(g[3]),v=V.P.get(x)||V.S.get(x);return v&&!V.B.has(x)?`${g[1]} ${g[2]} ${v}`:null},'can、could、will 的問句，後面的動詞用原形。'],
[new RegExp(`\\b(have|has|had|'ve)( not| never| already| just| ever)? ([a-z]+)\\b`,'gi'),(g,b)=>{const x=low(g[3]),v=V.P.get(x);if(v&&V.past.get(v)===x&&V.pp.get(v)!==x&&!V.B.has(x))return `${g[1]}${g[2]||''} ${V.pp.get(v)}`;return /^(go|eat|see|take|write|give|begin|forget|speak|become|know|finish|learn|buy|meet)$/.test(x)&&(g[2]||/^(go|eat|see|take|give|finish|buy|meet)$/.test(x))&&!/\b(to|will|can|should|would|did|do|does|you|i|we|they)$/i.test(g[2]?b.trim():/^(has|had|'ve)$/i.test(g[1])?'':'to')?`${g[1]}${g[2]||''} ${V.pp.get(x)}`:null},'have、has、had 後面用過去分詞（p.p.）。'],
[new RegExp(`\\b(i|we|they|he|she) (live|lives|work|works|study|studies|learn|learns|know|knows|stay|stays)\\b([^.!?]*?) (since (?!i\\b)[a-z0-9]|for (?:${NUM}|many|several|a few|a long) (?:${UNIT}s?|time))`,'gi'),g=>{const v=V.B.has(low(g[2]))?low(g[2]):V.S.get(low(g[2]));return v?`${g[1]} ${/^(he|she)$/i.test(g[1])?'has':'have'} ${V.pp.get(v)}${g[3]} ${g[4]}`:null},'從過去持續到現在，用現在完成式 have/has＋p.p.。'],
[/\b(have|has) (live|work|study) (?=in\b|here\b|there\b|for\b|at\b|english\b)/gi,g=>`${g[1]} ${V.pp.get(low(g[2]))} `,'have、has 後面用過去分詞（p.p.）。'],
/* 過去的時間 */
[/\b(i|we|they|you|he|she)( have| has|'ve) (just |already |also )?([a-z]+)( to)?\b/gi,(g,b,a,c)=>{if(!c.mark)return null;const x=low(g[4]);if(x==='been')return `${g[1]} ${g[3]||''}${g[5]?'went to':/^(i|he|she)$/i.test(g[1])?'was':'were'}`;const v=V.P.get(x);return v&&V.pp.get(v)===x?`${g[1]} ${g[3]||''}${V.past.get(v)}${g[5]||''}`:null},'有 yesterday、last year、ago 這種明確的過去時間，用過去式，不用現在完成式。'],
[new RegExp(`\\b(i|we|they|you|he|she|it)( ${ADV})? (am|is|are)\\b`,'gi'),(g,b,a,c)=>c.past&&!/^ going\b/.test(a)?`${g[1]}${g[2]||''} ${/^(i|he|she|it)$/i.test(g[1])?'was':'were'}`:null,'句子裡是過去的時間，be 動詞用 was 或 were。'],
[new RegExp(`\\b(i|we|they|you|he|she|it)( ${ADV})? ([a-z]+)\\b`,'gi'),(g,b,a,c)=>{const x=low(g[3]),v=V.B.has(x)?x:V.S.get(x);if(!c.past&&!(c.mark&&JOIN.test(b))||!v||qWord(b)||!subjOk(b)&&!JOIN.test(b)||/^(think|know|believe|hope|guess|remember|say|hear|need|want|wonder|suppose|read|understand|wish|mean|bet|agree)$/.test(v)||V.past.get(v)===x)return null;return `${g[1]}${g[2]||''} ${V.past.get(v)}`},'句子裡是過去的時間（yesterday、last、ago），動詞用過去式。'],
/* 主詞和動詞一致 */
[/\b(he|she|it) (?:are|am)\b/gi,(g,b)=>START(b)?`${g[1]} is`:null,'主詞是 he、she、it，be 動詞用 is。'],
[/\b(he|she) like (?=[a-z])/gi,(g,b)=>START(b)?`${g[1]} likes `:null,'主詞是 he、she，現在式動詞要加 s。'],
[new RegExp(`\\b(my|his|her|our|your|their|the|this|that) ((?:little |older |younger |elder |best |new |old )?)([a-z]+)( ${ADV})? (don't|have|cook|like|love|${PURE})\\b`,'gi'),(g,b,a)=>{const n=low(g[3]),v=low(g[5]);if(!V.N1.has(n)||/s$/.test(n)&&n!=='boss'||/^(?:the|a|an|my|his|her|our|your|their) [a-z]+ and$/i.test(b.trim())||/^(people|police|staff|children|men|women|team|family|way|time|day|one|same|other|parent|kid)$/.test(n)||V.B.has(n)&&!COUNT.has(n)||/^(plan|answer|question|report|phone|park)$/.test(n)||b.trim()&&!START(b)||/^(be|read)$/.test(v)||NV.test(v)&&v!=='have'&&!OBJ.test(a))return null;return `${g[1]} ${g[2]}${g[3]}${g[4]||''} ${v==="don't"?"doesn't":sForm(v)}`},'主詞是單數名詞，現在式動詞要加 s。'],
[/\b(he|she|it) (don't|have|do)\b/gi,(g,b)=>subjOk(b)?`${g[1]} ${({"don't":"doesn't",have:'has',do:'does'})[low(g[2])]}`:null,"主詞是 he、she、it 時用 doesn't、has、does。"],
[new RegExp(`\\b(he|she|it)( ${ADV})? ([a-z]+)\\b`,'gi'),(g,b,a)=>{const x=low(g[3]);return V.B.has(x)&&!/^(do|have)$/.test(x)&&!(V.past.get(x)===x)&&!V.P.has(x)&&!/^(cast|thrust|burst|spread|shed|bet|wed|quit|split|spit|rid|cost|hurt|broadcast|forecast|knit|slit|upset|beat|sweat|wet|fit)$/.test(x)&&!/\blest\b/i.test(b)&&subjOk(b)&&!qWord(b)&&!/\b(do|does|did|can|could|will|would|should|must|may|might|suggest|recommend|insist|let|make|help|watch|see|saw|hear|heard|made|request|ask)\b/i.test(b)&&!/^(well|just|even|then|right|back|over|own|long|still|past|further|better|clear|open|close|last|first|second|best|worst|free|down|round|like|please|live)$/.test(x)&&!(low(g[1])==='it'&&!START(b))?`${g[1]}${g[2]||''} ${sForm(x)}`:null},'主詞是 he、she、it，現在式動詞要加 s。'],
[/\b(i|we|they|you) (has|is|was|does|doesn't)\b/gi,(g,b)=>{if(/\b(of|for|with|to|like|than|and|between|what|about|who|from|at|on|by|see|everything|all|thing|believe|one|or|either|neither|nor|whether)\b[^,]*$/i.test(b)||/\bthat\b|\bwhere\b|\bhow\b/i.test(b))return null;const i=/^i$/i.test(g[1]),v=low(g[2]);if(i&&v==='was')return null;return `${g[1]} ${({has:'have',is:i?'am':'are',was:'were',does:'do',"doesn't":"don't"})[v]}`},'動詞要配合主詞：I am、you are、we have。'],
[/\b(i|we|they) ([a-z]+s)\b/gi,(g,b)=>{const x=low(g[2]),v=V.S.get(x);return v&&!V.head.has(x)&&!/^(is|has|was|does)$/.test(x)&&START(b)&&!(V.N1.has(v)&&!/^(work|play|help|love|hope)$/.test(v))?`${g[1]} ${v}`:null},'主詞是 I、we、they 時，現在式動詞不加 s。'],
/* 名詞 */
[/\ba (good|bad|great|big|useful|important|new|nice) (news|information|advice|weather|music|homework|furniture|equipment)\b/gi,(g,b,a)=>/^ [a-z]+(?: |$)/i.test(a)&&!ENDN(a)?null:(/weather/i.test(g[2])?'':'some ')+g[1]+' '+g[2],'這個名詞不可數，前面不用 a。'],
[/\bevery ([a-z]+s)\b(?!')/gi,g=>{const x=low(g[1]),n=x.replace(/ies$/,'y').replace(/([sxz]|ch|sh)es$/,'$1').replace(/([^s])s$/,'$1');return n!==x&&V.N1.has(n)&&!V.head.has(x)?'every '+n:null},'every 後面用單數名詞。'],
[/\bcheap price\b(?= ?[.,!?]|$)/gi,(g,b)=>/\b(and|very|is|are)$/i.test(b.trim())?'cheap':null,'東西便宜說 cheap；price 用 low 形容。'],
[/\b(informations|advices|furnitures|equipments|homeworks|luggages|knowledges|softwares|moneys|musics|housewo?rks|breads|baggages)\b/gi,g=>g[1].replace(/s$/i,''),'這個名詞不可數，不加 s。'],
[/\bpeoples\b(?!')/gi,()=>'people','people 已經是複數，不加 s。'],
[/\b(childs|childrens|mans|womans|foots|tooths|mouses)\b(?!')/gi,g=>({childs:'children',childrens:'children',mans:'men',womans:'women',foots:'feet',tooths:'teeth',mouses:'mice'})[low(g[1])],'這個字的複數是不規則變化。'],
[new RegExp(`\\b(many|a few|several|few) (${UNC.replace('|time','').replace('|water','|water')})\\b(?! [a-z]+s\\b)`,'gi'),g=>(/few|several/i.test(g[1])?'some ':'a lot of ')+g[2],'這個名詞不可數，不能用 many 或 few，用 a lot of 或 some。'],
[/\b(an?) (information|advice|furniture|equipment|homework|luggage|software|news)\b(?! [a-z]+)/gi,(g,b,a)=>'some '+g[2],'這個名詞不可數，前面不用 a，用 some 或 a piece of。'],
[/\b(too |so |very )?much (people|friends|books|things|students|cars|problems|questions|words|places|countries|customers|companies|times|hours|days|years|mistakes)\b/gi,(g,b)=>/^very/i.test(g[1]||'')?null:(g[1]||'')+'many '+g[2],'可數名詞的複數用 many；much 接不可數名詞。'],
[new RegExp(`\\b(${NUM}|many|several|these|those|a few)( (?:big|small|new|old|good|young|little|beautiful|important|different|best|more|other|long|hard))? ([a-z]+)\\b`,'gi'),(g,b,a)=>{const x=low(g[3]),q=low(g[1]);if(!V.N1.has(x)||/s$/.test(x)||NOPL.test(x)||!ENDN(a)||/\b(page|room|chapter|number|unit|lesson|part|step|level|question|gate|platform|floor|line|no|of|half|past|at|quarter|class|type|version|bus|route|\$|us|nt)\$?$/i.test(b.trim())||/^(1|0+|01)$/.test(q)||(/^(these|those)$/.test(q)&&V.B.has(x))||/[-$:.]$/.test(b))return null;return g[1]+(g[2]||'')+' '+plural(x)},'兩個以上用複數名詞。'],
[new RegExp(`\\b(a lot of|lots of) ([a-z]+)\\b`,'gi'),(g,b,a)=>COUNT.has(low(g[2]))&&!/^(time|glass)$/i.test(g[2])&&ENDN(a)?g[1]+' '+plural(low(g[2])):null,'可數名詞接在 a lot of 後面用複數。'],
[/\b(information|homework|furniture|advice|equipment|luggage|knowledge|news|money) (are|were)\b/gi,(g,b)=>/\band( [a-z]+)?$/i.test(b.trim())||/\b(these|of)$/i.test(b.trim())?null:`${g[1]} ${/^are$/i.test(g[2])?'is':'was'}`,'不可數名詞當主詞，動詞用單數。'],
[/\bone of (my|the|his|her|our|their|your)( (?:best|good|closest|old|new|biggest|favorite|most [a-z]+))? ([a-z]+)\b/gi,(g,b,a)=>{const x=low(g[3]);return V.N1.has(x)&&!/s$/.test(x)&&!NOPL.test(x)&&ENDN(a)?`one of ${g[1]}${g[2]||''} ${plural(x)}`:null},'one of 是「其中一個」，後面用複數名詞。'],
[/\bevery (days|weeks|months|years|mornings|nights|times)\b/gi,g=>'every '+g[1].slice(0,-1),'every 後面用單數名詞。'],
[/(\w+ )everyday(?= ?[.,!?]|$)/gi,g=>g[1]+'every day','「每天」當副詞要分開寫成 every day；everyday 是形容詞「日常的」。'],
/* 比較 */
[new RegExp(`\\bmore (${COMP})\\b`,'gi'),(g,b)=>/\b(no|the|any|once)$/i.test(b.trim())||/^(later|longer)$/i.test(g[1])?null:g[1],'比較級已經有「更」的意思，不再加 more。'],
[new RegExp(`\\bmore (${Object.keys(SHORT).join('|')})(?= than| ?[.,!?]|$)`,'gi'),(g,b)=>/\b(no|one|some|any|many|much|few|nothing|something)$/i.test(b.trim())?null:SHORT[low(g[1])],'短的形容詞直接變成比較級，不用 more。'],
[new RegExp(`\\b(${COMP}|(?:more|less) [a-z]+) then (?=i|me|my|you|he|him|she|her|we|us|they|them|it|the|a|an|before|last|this|that|other)`,'gi'),(g)=>/^(later|earlier|more|less) ?(then)?$/i.test(g[1])||/^later|^earlier/i.test(g[1])?null:g[1]+' than ','「比」是 than；then 是「然後」。'],
/* 冠詞 */
[new RegExp(`\\b(i am|i'm|he is|he's|she is|she's|i was|he was|she was|you are) (${JOB})\\b`,'gi'),(g,b,a)=>ENDN(a)&&!/\b(what|who|whether)$/i.test(b.trim())?`${g[1]} ${an(g[2])} ${g[2]}`:null,'說職業或身分時，單數名詞前面要有 a 或 an。'],
[new RegExp(`\\b(i|we|they|you|he|she) (have|has|had) (${THING})\\b`,'gi'),(g,b,a)=>ENDN(a)?`${g[1]} ${g[2]} ${an(g[3])} ${g[3]}`:null,'單數的可數名詞前面要有 a 或 an。'],
[/\b(a|an) ([a-z]{2,})\b/gi,(g,b)=>{if(/^[A-Z]{2,}/.test(g[2])||/[-']$/.test(b)||/^(a|an|and|in|is|or|at|as|of|on|if|are|m|p)$/i.test(g[2])||/\b(vitamin|plan|grade|type|class|group|hepatitis|from|point)$/i.test(b.trim()))return null;const w=an(g[2]);return w===low(g[1])?null:w+' '+g[2]},(f,t)=>/^an /i.test(t)?'後面的字以母音開頭，用 an。':'後面的字以子音開頭，用 a。'],
/* 其他 */
[/\b(its) (a|an|the|very|not|so|too|raining|going|been|ok|okay|important|hard|easy|difficult|good|great|really)\b(?! [a-z]+ (?:is|was)\b)/gi,(g,b)=>START(b)?"it's "+g[2]:null,"it's 是 it is 的縮寫；its 是「它的」。"],
[/\byour welcome\b(?= ?[.,!?]|$)/gi,()=>"you're welcome","「不客氣」是 you're welcome。"],
[/\byour (going|coming|working|doing)\b/gi,(g,b)=>START(b)?"you're "+g[1]:null,"you're 是 you are 的縮寫；your 是「你的」。"],
[/\b([a-z]+) \1\b/gi,(g)=>/^(that|had|very|really|so|no|bye|ha|blah|now|long|far|many|more|knock|there|yes|please|never|never|her|is|do|big|old|again|on|in|for)$/i.test(g[1])?null:g[1],'同一個字重複了。']];
/* 大小寫與標點：用說的時候不算錯，直接整理好 */
const NAMES={english:'English',chinese:'Chinese',japanese:'Japanese',korean:'Korean',taiwan:'Taiwan',taiwanese:'Taiwanese',taipei:'Taipei',japan:'Japan',america:'America',american:'American',korea:'Korea',london:'London',tokyo:'Tokyo',monday:'Monday',tuesday:'Tuesday',wednesday:'Wednesday',thursday:'Thursday',friday:'Friday',saturday:'Saturday',sunday:'Sunday',january:'January',february:'February',april:'April',june:'June',july:'July',september:'September',october:'October',november:'November',december:'December',christmas:'Christmas'};
const cap=s=>s.replace(/^(\W*)([a-z])/,(m,a,b)=>a+b.toUpperCase());
const isQ=s=>/^(who|what|when|where|why|how|which|do|does|did|is|are|was|were|can|could|will|would|should|have you|has he|has she)\b/i.test(s)&&!/^(what a|how (nice|kind|lucky|beautiful)|when i|when we|where i|have a)\b/i.test(s);
function tidy(s,out,quiet){const put=(f,t,w)=>{if(!quiet&&f!==t)out.push({from:f,to:t,why:w})};
  s=s.replace(/(^|[\s("“])i(?=$|[\s,.!?;:)'’])/g,(m,a)=>{if(!out.some(x=>x.to==='I'))put('i','I','「我」的 I 永遠大寫。');return a+'I'});
  s=s.replace(/\b[a-z]{4,}\b/g,m=>{const t=Object.hasOwn(NAMES,m)&&NAMES[m];if(!t)return m;put(m,t,'語言、國家、星期和月份的第一個字母大寫。');return t});
  const c=cap(s);if(c!==s)put(s.trim().split(' ')[0],c.trim().split(' ')[0],'句子的第一個字母大寫。');s=c.trimEnd();
  if(!/[.!?]["”')]*$/.test(s)&&!/[,:;]$/.test(s)&&s.split(' ').length>2){const e=isQ(s)?'?':'.';put(s.split(' ').pop(),s.split(' ').pop()+e,e==='?'?'問句結尾用問號。':'句子結尾要有句號。');s=s.replace(/[,;:]$/,'')+e}
  return s}
/* 拼字：字庫沒有，而且只差一個字母就有對應的字，才提醒 */
const ABC='abcdefghijklmnopqrstuvwxyz';
function near(w){const c=new Set();for(let i=0;i<=w.length;i++){if(i<w.length)c.add(w.slice(0,i)+w.slice(i+1));if(i<w.length-1)c.add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));for(const x of ABC){c.add(w.slice(0,i)+x+w.slice(i));if(i<w.length)c.add(w.slice(0,i)+x+w.slice(i+1))}}
  return [...c].filter(x=>x!==w&&FORMS.has(x)&&x[0]===w[0]).sort((a,b)=>DB.W[FORMS.get(a)][6]-DB.W[FORMS.get(b)][6]||FORMS.get(a)-FORMS.get(b))[0]}
const KNOWN=new Set('internet online smartphone website email app blog video selfie podcast okay laptop wifi facebook youtube google line instagram netflix taiwanese karaoke ramen sushi'.split(' '));
function spell(t){const o=[],seen=new Set();for(const m of t.matchAll(/[A-Za-z][A-Za-z'’]*/g)){const w=m[0],l=low(w);if(w.length<5||/['’]/.test(w)||seen.has(l)||KNOWN.has(l)||(/^[A-Z]/.test(w)&&m.index>0&&!/[.!?]\s+$/.test(t.slice(0,m.index))))continue;seen.add(l);if(find(l)!==undefined||V.P.has(l)||V.G.has(l)||V.S.has(l)||V.head.has(l))continue;const x=near(l);if(x)o.push({from:w,to:x,why:'字庫裡沒有這個字，可能拼錯了。如果是人名或專有名詞，可以不理會。',soft:1})}return o}
const PASTT=new RegExp(`\\b(yesterday|last (?:night|week|month|year|weekend|summer|winter|spring|fall|time|${DAY})|ago)\\b`,'i');
/* 句子裡已經有過去式，就不再改其他動詞，避免改錯 */
const hasPast=s=>/\b(was|were|did|didn't|had|wasn't|weren't)\b/i.test(s)||(low(s).match(/[a-z]+/g)||[]).some(w=>V.P.has(w)&&!V.B.has(w));
/* opt.voice：語音輸入，不檢查大小寫和標點；opt.past：題目問的是過去的事 */
function run(text,opt={}){if(!V)build();
  let t=String(text).replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[，、]/g,', ').replace(/[。．]/g,'. ').replace(/？/g,'? ').replace(/！/g,'! ').replace(/[ \t\u00a0]+/g,' ').replace(/ +([,.!?;:])/g,'$1').replace(/,(?=[A-Za-z])/g,', ').trim();
  const out=[],tips=[];if(/[\u3400-\u9fff]/.test(t))tips.push('句子裡有中文。不會說的字先用簡單的英文代替，或到「搜尋」查一下。');
  const paras=t.split(/\n+/).map(p=>p.trim()).filter(Boolean).map(p=>{const S=sentences(p.replace(/([a-z]{2}[.!?])(?=(?:[A-Z][a-z]|I |i ))/g,'$1 ')).flatMap(s=>s.split(/(?<=[a-z]{2}[.!?]) (?=(?:i|he|she|it|we|they|you|my|the|but|and|so|then) )/));
    return S.map(s=>{const loc=[];const c={mark:PASTT.test(s)&&!/\b(since|for)\b/i.test(s),past:PASTT.test(s)&&!/\b(since|for) last\b/i.test(s)&&!hasPast(s)};
      for(const [re,f,why] of R)s=s.replace(re,(...a)=>{if(typeof a.at(-1)==='object')a.pop();const str=a.pop(),at=a.pop(),x=f(a,str.slice(0,at),str.slice(at+a[0].length),c);if(x==null||x===a[0])return a[0];let y=x;if(/^[A-Z]/.test(a[0]))y=y[0].toUpperCase()+y.slice(1);if(y===a[0])return a[0];loc.push({from:a[0].trim(),to:y.trim(),why:typeof why==='function'?why(a[0],y):why});return y});
      s=s.replace(/ +([,.!?;:])/g,'$1').replace(/ {2,}/g,' ');s=tidy(s,loc,opt.voice);out.push(...loc);return s}).join(' ')});
  const fixed=paras.join('\n');if(!opt.voice)out.push(...spell(fixed));
  if(opt.past&&!hasPast(fixed)&&(fixed.match(/[A-Za-z]+/g)||[]).length>3)tips.push('題目問的是過去的事，動詞用過去式，例如 went、had、was。');
  return {fixed,edits:out.filter((x,i)=>out.findIndex(y=>y.from===x.from&&y.to===x.to)===i),tips,hard:out.filter(x=>!x.soft).length}}
/* 線上文法檢查：只有按下按鈕才會送出。服務由 LanguageTool 提供，免金鑰 */
const ZH={HE_VERB_AGR:'主詞是 he、she、it 時，現在式動詞要加 s；過去的事用過去式。',NON3PRS_VERB:'主詞是 I、you、we、they 時，現在式動詞不加 s。',EN_A_VS_AN:'母音開頭的字前面用 an，子音開頭用 a。',MORFOLOGIK_RULE_EN_US:'可能拼錯了。',UPPERCASE_SENTENCE_START:'句子的第一個字母大寫。',I_LOWERCASE:'「我」的 I 永遠大寫。',ENGLISH_WORD_REPEAT_RULE:'同一個字重複了。',PEOPLE_VBZ:'people 是複數，動詞也用複數。',MANY_NN:'many 後面用複數名詞。',MUCH_COUNTABLE:'可數名詞的複數用 many。',TO_NON_BASE:'to 後面接動詞原形。',DID_BASEFORM:'did 後面用動詞原形。',DOES_X_HAS:'does 後面用動詞原形。',MD_BASEFORM:'助動詞後面用動詞原形。',HAVE_PART_AGREEMENT:'have 後面用過去分詞。',BEEN_PART_AGREEMENT:'這裡要用過去分詞或 V-ing。',THEIR_IS:'there 表示「有」，their 是「他們的」。',COMMA_COMPOUND_SENTENCE:'連接兩個完整的句子時，連接詞前面加逗號。'};
const CAT={TYPOS:'可能拼錯了。',GRAMMAR:'文法需要調整。',PUNCTUATION:'標點需要調整。',TYPOGRAPHY:'標點或空格需要調整。',CASING:'大小寫需要調整。',CONFUSED_WORDS:'容易混淆的字，請確認是不是這個意思。',COLLOCATIONS:'這樣的搭配不自然。',NONSTANDARD_PHRASES:'不是標準的說法。',STYLE:'有更簡潔的說法。',REDUNDANCY:'意思重複，可以精簡。',SEMANTICS:'前後意思可能不一致。'};
async function online(text){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
  try{const r=await fetch('https://api.languagetool.org/v2/check',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,body:new URLSearchParams({text:text.slice(0,2000),language:'en-US'})});
    if(r.status===429)return {error:'檢查次數太頻繁，請等一分鐘再試。'};if(!r.ok)return {error:'線上檢查目前無法使用，請稍後再試。'};
    const j=await r.json();let fixed=text.slice(0,2000);const M=(Array.isArray(j?.matches)?j.matches:[]).filter(m=>Number.isInteger(m?.offset)&&Number.isInteger(m?.length)&&m.offset>=0&&m.length>0&&m.offset+m.length<=fixed.length).slice(0,40);
    const edits=M.map(m=>{const id=String(m.rule?.id||''),to=String(m.replacements?.[0]?.value??'').slice(0,80);return {from:fixed.slice(m.offset,m.offset+m.length),to,why:ZH[id]||CAT[String(m.rule?.category?.id||'')]||'請確認這個地方。',note:ZH[id]?'':String(m.message||'').slice(0,300)}});
    [...M.keys()].sort((a,b)=>M[b].offset-M[a].offset).forEach(k=>{const m=M[k];if(edits[k].to)fixed=fixed.slice(0,m.offset)+edits[k].to+fixed.slice(m.offset+m.length)});
    return {fixed,edits}}
  catch(e){return {error:navigator.onLine===false?'目前沒有網路，無法使用線上檢查。':'連不上線上檢查，請稍後再試。'}}finally{clearTimeout(tm)}}
return {run,online,cap,isQ}})();
