/* 連音與弱讀。c 每組是 [詞組, 中文, 例句（{ } 裡是答案）, 例句中文, 聽起來像, 錯誤選項, 說明, 朗讀用的縮讀拼法（可省略）]
   只有字典收錄的縮讀（wanna、gonna 等）才改變朗讀文字，其他交給語音自然連讀。
   錯題用「主題＋位置」辨識，新增時只能加在各主題的最後，新主題加在陣列的最後。下面的重音也一樣 */
const LINKS=[
{t:'to 的縮讀',r:'to 在句子裡很少唸成清楚的「ㄊㄨ」，通常是又短又輕的 tə，還會和前面的字黏在一起。',c:[
['want to','想要','I {want to} go home early today.','我今天想早點回家。','wanna',["won't",'went to'],'t 幾乎消失，兩個字併成 wanna。這是口語，正式寫作仍寫 want to。','wanna'],
['going to','將要','We\'re {going to} be late.','我們要遲到了。','gonna',['not going to','sorry to'],'表示「將要」時常唸成 gonna。後面接地點時，例如 going to school，不能唸 gonna。','gonna'],
['got to','必須','I\'ve {got to} finish this first.','我必須先把這個做完。','gotta',['had to','agreed to'],'兩個 t 合成一個，美式還會唸得像輕輕的 d。','gotta'],
['have to','必須','You {have to} sign here.','您必須在這裡簽名。','haf-tə',['had to','ought to'],'後面接無聲的 t，所以 have 的 v 變成 f。'],
['has to','必須','She {has to} work this Saturday.','她這個星期六必須上班。','has-tə',['had to','asked to'],'has 的 s 平常唸 z，接 to 時變成 s。'],
['used to','以前常常','We {used to} live near the beach.','我們以前住在海邊附近。','yoos-tə',['had to','chose to'],'d 聽不到，used 的 s 也變成無聲的 s。'],
['need to','需要','Do you {need to} take a break?','你需要休息一下嗎？','nee-tə',['want to','have to'],'d 和 t 的位置相同，d 只停一下不發出來。'],
['supposed to','應該','The train is {supposed to} arrive at nine.','火車應該九點到。','spos-tə',['about to','going to'],'第一個音節變得很輕，d 也聽不到。']]},
{t:'子音接母音',r:'前一個字以子音結尾、後一個字以母音開頭時，子音會移到後面一起唸，聽起來像同一個字。',c:[
['pick it up','撿起來','Could you {pick it up} for me?','可以幫我撿起來嗎？','pi-ki-tup',['pack it up','pick them up'],'k 接到 it，t 接到 up。'],
['turn it off','關掉','Please {turn it off} before you leave.','離開前請把它關掉。','tur-ni-toff',['turn it on','turn it up'],'n 接到 it，t 接到 off。on 和 off 只差在最後，要聽到句子結束。'],
['check it out','看看；了解一下','Let\'s {check it out} this weekend.','我們這個週末去看看吧。','che-ki-tout',['take it out','check out'],'k 接到 it，t 接到 out。'],
['an hour','一個小時','It takes {an hour} by bus.','搭公車要一個小時。','ə-nour',['an evening','four hours'],'hour 的 h 不發音，所以前面用 an，n 會接過去。'],
['come in','進來','You can {come in} now.','你現在可以進來了。','cu-min',['come on','call in'],'m 接到 in。'],
['look at','看','{Look at} this picture.','看這張照片。','loo-kət',['Look for','Look into'],'k 接到 at，at 唸得很輕。'],
['one of us','我們其中一個','{One of us} has to stay.','我們其中一個人必須留下來。','wu-nə-vus',['None of us','One of them'],'n 接到 of，of 的 f 唸 v，再接到 us。'],
['far away','很遠','The station isn\'t {far away}.','車站不遠。','fa-rə-way',['far from here','a long way'],'美式的 r 會接到 away。英式單獨唸 far 時沒有 r，接母音時 r 又會出現。']]},
{t:'和 you 黏在一起',r:'t、d、s 後面接 y 時，兩個音會融合成新的音：t 變「ㄑ」、d 變「ㄐ」、s 變「ㄒ」。',c:[
['did you','你……了嗎','{Did you} lock the door?','你鎖門了嗎？','di-joo',['Do you','Would you'],'d 加 y 融合成 dʒ，和 job 的開頭相同。'],
['would you','你願意……嗎','{Would you} like some tea?','你想喝茶嗎？','woo-joo',['Did you','Do you'],'d 加 y 融合成 dʒ。'],
['could you','可以請你……嗎','{Could you} open the window?','可以麻煩你開窗嗎？','koo-joo',['Can you','Did you'],'d 加 y 融合成 dʒ。'],
['don\'t you','你不……嗎','Why {don\'t you} ask her?','你何不問問她？','don-choo',["didn't you","won't you"],'t 加 y 融合成 tʃ，和 chair 的開頭相同。'],
['meet you','認識你；見到你','It\'s nice to {meet you}.','很高興認識你。','mee-choo',['see you','meet them'],'t 加 y 融合成 tʃ。'],
['what you','你……的事','I know {what you} mean.','我懂你的意思。','wu-choo',['what they','what we'],'t 加 y 融合成 tʃ。'],
['miss you','想念你','We\'ll {miss you} at the office.','我們在辦公室會想念你的。','mi-shoo',['meet you','miss her'],'s 加 y 融合成 ʃ，和 she 的開頭相同。'],
['last year','去年','Sales went up {last year}.','去年銷售成長了。','las-cheer',['this year','last week'],'t 加 y 融合成 tʃ。']]},
{t:'輕輕帶過的小字',r:'and、of、for、can 這類小字不是重點，母音會變成很輕的 ə。聽不清楚時，先抓前後的重要單字。',c:[
['and','和','I\'d like bread {and} butter.','我想要麵包和奶油。','n',['or','with'],'常常只剩一個 n。'],
['a cup of','一杯','I need {a cup of} coffee.','我需要一杯咖啡。','ə-cu-pə',['my cup of','a pot of'],'of 只剩下 ə，f 聽不到。'],
['for','給；為了','This is {for} you.','這是給你的。','fər',['from','about'],'母音變成 ə，不唸成 four。'],
['to','到','I walk {to} work.','我走路去上班。','tə',['from','after'],'母音變成 ə，不唸成 two。'],
['at','在','Let\'s meet {at} the station.','我們在車站見吧。','ət',['near','behind'],'母音變成 ə，t 也很輕。'],
['can','可以','I {can} help you with that.','我可以幫你處理那件事。','kən',["can't",'could'],'肯定的 can 唸得輕而短；否定的 can\'t 唸得重，母音完整。分辨時聽輕重，不要只等 t。'],
['more than','超過','We have {more than} ten orders.','我們有超過十張訂單。','mor-ðən',['fewer than','about'],'than 的母音變成 ə。'],
['as soon as','一……就','Call me {as soon as} you arrive.','你一到就打電話給我。','əz-soo-nəz',['just before','soon after'],'兩個 as 都唸得很輕，soon 的 n 接到後面的 as。']]},
{t:'變短的代名詞與助動詞',r:'he、him、her 在句子中間時，h 常常不見。have 接在 should、could 後面時只剩 əv。',c:[
['tell him','告訴他','Please {tell him} the news.','請告訴他這個消息。','te-lim',['tell us','tell her'],'him 的 h 不見，l 接到 im。'],
['ask her','問她','I\'ll {ask her} tomorrow.','我明天會問她。','as-kər',['ask them','ask him'],'her 的 h 不見，k 接到 ər。'],
['give them','給他們','{Give them} five minutes.','給他們五分鐘。','gi-vəm',['Give me','Give us'],'them 常只剩 əm，寫成 \'em。'],
['should have','早該','You {should have} called me.','你早該打電話給我。','shoo-dəv',['could have',"shouldn't have"],'have 只剩 əv。聽起來像 should of，但寫成 of 是錯的。'],
['must have','一定已經','He {must have} forgotten.','他一定是忘了。','mus-təv',['might have','may have'],'t 接到 əv。'],
['could have','本來可能','It {could have} been worse.','情況本來可能更糟。','koo-dəv',['should have','would have'],'d 接到 əv。'],
['what are','……是什麼','{What are} you doing?','你在做什麼？','wu-dər',['Where are','How are'],'美式的 t 夾在兩個母音之間，唸得像輕輕的 d，are 只剩 ər。'],
['I\'ll','我將會','{I\'ll} see you tomorrow.','明天見。','al',["We'll","He'll"],'will 只剩一個 l，整個字常唸得像 all。']]},
{t:'聽不到的 t 和 d',r:'t 和 d 夾在子音中間時常常不發音。兩個位置相同的子音相連時，前一個只停頓，不發出來。',c:[
['next door','隔壁','She lives {next door}.','她住在隔壁。','neks-door',['near the door','next to me'],'t 夾在 s 和 d 中間，聽不到。'],
['last night','昨晚','I slept well {last night}.','我昨晚睡得很好。','las-night',['that night','at night'],'last 的 t 聽不到。'],
['sit down','坐下','Please {sit down} over there.','請在那邊坐下。','si-down',['slow down','lie down'],'t 和 d 位置相同，t 只停一下。'],
['good day','美好的一天','Have a {good day}.','祝你有美好的一天。','goo-day',['great day','good time'],'兩個 d 只唸一次，中間停一下。'],
['just now','剛剛','He called {just now}.','他剛剛打電話來。','jus-now',['just once','last night'],'just 的 t 聽不到。'],
['must be','一定是','You {must be} tired.','你一定累了。','mus-be',['may be',"can't be"],'must 的 t 聽不到。'],
['let me','讓我','{Let me} check the schedule.','讓我查一下時間表。','lemme',['Let them',"Let's"],'t 消失，兩個字併成 lemme。只用在口語。','lemme'],
['give me','給我','{Give me} a second.','等我一下。','gimme',['Give us','Give her'],'v 消失，兩個字併成 gimme。只用在很熟的人之間。','gimme']]},
{t:'美式的 t 與口語縮讀',r:'美式英文的 t 夾在兩個母音之間時，唸得像輕輕的 d，例如 water。英式多半保留 t。',c:[
['a lot of','很多','We have {a lot of} work today.','我們今天有很多工作。','ə-lah-də',['a little','a bit of'],'t 像輕輕的 d，of 只剩 ə。'],
['out of','用完；沒有','We\'re {out of} milk.','我們沒有牛奶了。','outta',['short of','low on'],'t 像輕輕的 d，of 只剩 ə。','outta'],
['kind of','有點','I\'m {kind of} hungry.','我有點餓。','kinda',['a bit','really'],'d 和 of 黏在一起，併成 kinda。','kinda'],
['don\'t know','不知道','I {don\'t know} the answer.','我不知道答案。','dunno',["didn't know",'know'],'很快地說時併成 dunno。只用在口語。','dunno'],
['get it','懂；了解','I don\'t {get it}.','我不懂。','ge-dit',['need it','get them'],'t 像輕輕的 d，再接到 it。'],
['water','水','Can I have some {water}?','可以給我一些水嗎？','wah-dər',['butter','more'],'字中間的 t 也一樣，better、city 都是。'],
['put it on','放在……上','You can {put it on} the table.','你可以把它放在桌上。','poo-di-don',['put them on','leave it on'],'兩個 t 都像輕輕的 d，一路連到 on。'],
['not at all','一點也不','{Not at all}. I\'m happy to help.','一點也不麻煩，我很樂意幫忙。','nah-də-dall',["That's all",'Nothing at all'],'三個字連成一串，兩個 t 都像輕輕的 d。']]}];

/* 單字重音。c 每組是 [用 - 分開的音節, 重音位置（從 0 開始）, 中文, 補充, 例句（重音會隨詞性改變的字才需要）] */
const STRESS=[
{t:'名詞在前，動詞在後',d:'record、present、permit',r:'拼法相同的兩音節字，當名詞時重音多半在第一音節，當動詞時在第二音節。',c:[
['rec-ord',0,'n. 紀錄','','We set a new sales record.'],['re-cord',1,'v. 錄製；記錄','','Please record the meeting.'],
['pres-ent',0,'n. 禮物','','She gave me a present.'],['pre-sent',1,'v. 報告；呈現','','I will present the results tomorrow.'],
['in-crease',0,'n. 增加','','There was an increase in sales.'],['in-crease',1,'v. 增加','','We need to increase our sales.'],
['im-port',0,'n. 進口','','This car is an import.'],['im-port',1,'v. 進口','','They import coffee from Brazil.'],
['per-mit',0,'n. 許可證','','You need a parking permit.'],['per-mit',1,'v. 允許','','We do not permit smoking here.'],
['con-tract',0,'n. 合約','','Please sign the contract.'],['con-tract',1,'v. 收縮','','Metals contract when they get cold.'],
['ob-ject',0,'n. 物品','','What is that strange object?'],['ob-ject',1,'v. 反對','','I object to this plan.'],
['proj-ect',0,'n. 專案','','The project starts in May.'],['pro-ject',1,'v. 預估；投射','','They project a loss this year.'],
['re-fund',0,'n. 退款','','I would like a refund.'],['re-fund',1,'v. 退款給……','','We will refund your money.'],
['con-flict',0,'n. 衝突','','There is a conflict in my schedule.'],['con-flict',1,'v. 互相衝突','','The two reports conflict with each other.']]},
{t:'看字尾找重音',d:'-tion、-ic、-ity 的前一個音節',r:'看到 -tion、-sion、-ic、-ical、-ity、-graphy、-cian 這些字尾，重音就在字尾的前一個音節。',c:[
['in-for-ma-tion',2,'資訊'],['ed-u-ca-tion',2,'教育'],['de-ci-sion',1,'決定'],['di-rec-tion',1,'方向'],['ec-o-nom-ic',2,'經濟的'],['sci-en-tif-ic',2,'科學的'],
['a-bil-i-ty',1,'能力'],['e-lec-tric-i-ty',2,'電'],['pho-tog-ra-phy',1,'攝影'],['po-lit-i-cal',1,'政治的'],['mu-si-cian',1,'音樂家'],['spe-cif-ic',1,'明確的；特定的']]},
{t:'同一家族，重音會移動',d:'photograph、photographer',r:'同一個字加上不同字尾，重音可能換位置，母音也會跟著改變。一家子放在一起記。',c:[
['pho-to-graph',0,'照片'],['pho-tog-ra-pher',1,'攝影師'],['pho-to-graph-ic',2,'攝影的'],['e-con-o-my',1,'經濟'],['ec-o-nom-i-cal',2,'節省的'],['e-con-o-mist',1,'經濟學家'],
['pol-i-tics',0,'政治'],['pol-i-ti-cian',2,'政治人物'],['or-i-gin',0,'起源'],['o-rig-i-nal',1,'原本的；原創的'],['in-dus-try',0,'產業'],['in-dus-tri-al',1,'工業的'],['per-son',0,'人'],['per-son-al-i-ty',2,'個性']]},
{t:'重音在第一音節',d:'calendar、customer、benefit',r:'這些常用字的重音都在最前面，很多人會不小心唸到後面。',c:[
['cal-en-dar',0,'行事曆'],['man-ag-er',0,'經理'],['hos-pi-tal',0,'醫院'],['sal-a-ry',0,'薪水'],['cus-tom-er',0,'顧客'],['doc-u-ment',0,'文件'],['ben-e-fit',0,'好處；福利'],
['reg-is-ter',0,'登記；註冊'],['char-ac-ter',0,'角色；個性'],['at-mos-phere',0,'氣氛；大氣'],['in-ter-view',0,'面試；訪談'],['pur-chase',0,'購買','名詞和動詞的重音都在第一音節。'],['com-ment',0,'評論','名詞和動詞的重音都在第一音節。'],['ex-er-cise',0,'運動；練習']]},
{t:'重音在第二音節',d:'hotel、develop、percent',r:'這些字的第一音節很輕，母音常常只唸成 ə 或短音，重音落在第二音節。',c:[
['ho-tel',1,'飯店'],['e-vent',1,'活動；事件'],['po-lice',1,'警察'],['i-de-a',1,'主意'],['mu-se-um',1,'博物館'],['de-vel-op',1,'發展；開發'],['de-ter-mine',1,'決定；查明'],['com-put-er',1,'電腦'],
['im-por-tant',1,'重要的'],['ad-vice',1,'建議'],['per-cent',1,'百分之……'],['ca-reer',1,'職業生涯','唸錯成第一音節時，容易聽成 carrier。'],['suc-cess',1,'成功'],['de-liv-er',1,'遞送'],['con-sid-er',1,'考慮'],['to-mor-row',1,'明天']]},
{t:'重音在最後一個音節',d:'engineer、volunteer、guarantee',r:'字尾 -eer、-ee、-ese 通常自己帶重音。under-、over-、dis- 等開頭的動詞，重音也常在後面。',c:[
['en-gi-neer',2,'工程師'],['vol-un-teer',2,'志工；自願'],['Jap-a-nese',2,'日本的；日語'],['Tai-wan-ese',2,'台灣的；台灣人'],['ref-u-gee',2,'難民'],['guar-an-tee',2,'保證'],
['un-der-stand',2,'了解'],['rec-om-mend',2,'推薦'],['in-tro-duce',2,'介紹'],['dis-a-gree',2,'不同意'],['af-ter-noon',2,'下午'],['o-ver-seas',2,'海外的；在海外']]},
{t:'四個音節以上的長字',d:'university、opportunity、necessary',r:'長字先找到重音，其他音節輕輕帶過。多數仍然可以從字尾判斷。',c:[
['u-ni-ver-si-ty',2,'大學'],['op-por-tu-ni-ty',2,'機會'],['re-spon-si-bil-i-ty',3,'責任'],['com-mu-ni-ca-tion',3,'溝通'],['or-ga-ni-za-tion',3,'組織'],['in-ter-na-tion-al',2,'國際的'],['qual-i-fi-ca-tion',3,'資格'],
['char-ac-ter-is-tic',3,'特徵'],['im-me-di-ate-ly',1,'立刻'],['nec-es-sar-y',0,'必要的','英式常把 -sary 唸得很短，重音位置不變。'],['tem-po-rar-y',0,'暫時的','英式常把 -rary 唸得很短，重音位置不變。'],['pro-nun-ci-a-tion',3,'發音','注意拼法：名詞沒有 pronounce 的 ou。'],['ad-min-is-tra-tion',3,'行政；管理'],['en-vi-ron-men-tal',3,'環境的']]}];
