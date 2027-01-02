/* 問答批改與限時開口共用的題目。q 每題是 [問題, 中文, 開頭提示, 參考回答, 參考回答中文]。只能加在各主題或檔案的最後 */
const ASK=[
{l:1,t:'認識新朋友',d:'名字、來自哪裡、喜歡什麼',q:[
["What's your name, and where are you from?",'你叫什麼名字？從哪裡來？','My name is … I am from …','My name is Amy. I am from Taichung, a big city in Taiwan.','我叫 Amy，我來自台灣的大城市台中。'],
['How many people are there in your family?','你家有幾個人？','There are …','There are four people in my family. I have one brother.','我家有四個人，我有一個哥哥。'],
['What do you like to do on the weekend?','週末你喜歡做什麼？','On the weekend, I like to …','On the weekend, I like to play basketball with my friends.','週末我喜歡和朋友打籃球。'],
['What food do you like, and why?','你喜歡什麼食物？為什麼？','I like … because …','I like noodles because they are cheap and easy to make.','我喜歡麵，因為便宜又好做。'],
['Do you have any questions for me?','你有問題想問我嗎？','Do you …?','Yes. Do you live near here? What do you do in your free time?','有。你住附近嗎？你有空時都做什麼？']]},
{l:1,t:'我的一天',d:'起床、上班上學、晚上',q:[
['What time do you get up every day?','你每天幾點起床？','I get up at …','I get up at seven. I eat breakfast at home with my family.','我七點起床，和家人在家吃早餐。'],
['How do you go to work or school?','你怎麼去上班或上學？','I go to … by …','I go to work by bus. It takes about thirty minutes.','我搭公車上班，大約要三十分鐘。'],
['What do you usually have for lunch?','你午餐通常吃什麼？','I usually have …','I usually have rice and vegetables. Sometimes I have soup.','我通常吃飯和青菜，有時候喝湯。'],
['What did you do last night?','你昨天晚上做了什麼？','Last night, I …','Last night, I watched a movie and went to bed early.','昨晚我看了一部電影，很早就睡了。'],
['What are you going to do tomorrow?','你明天要做什麼？','I am going to …','I am going to visit my grandmother and cook dinner for her.','我要去看外婆，還要煮晚餐給她吃。']]},
{l:2,t:'旅行',d:'去過的地方、下一趟想去哪裡',q:[
['Where did you go on your last trip?','你上次旅行去了哪裡？','I went to … with …','I went to Tainan with two friends last month. We stayed there for three days.','我上個月和兩個朋友去台南，在那裡待了三天。'],
['What was the best part of the trip?','那趟旅行最棒的是什麼？','The best part was …','The best part was the food. We tried a different restaurant every night.','最棒的是食物，我們每晚都試一家不同的餐廳。'],
['Do you prefer traveling alone or with other people?','你喜歡一個人旅行，還是和別人一起？','I prefer … because …','I prefer traveling with friends because we can share the cost and help each other.','我比較喜歡和朋友旅行，因為可以分攤費用、互相幫忙。'],
['Which country would you like to visit, and what would you do there?','你想去哪個國家？會在那裡做什麼？',"I'd like to visit … so that I can …","I'd like to visit Canada. I would go hiking and take pictures of the mountains.",'我想去加拿大，我會去健行，拍山的照片。'],
['What do you always pack when you travel?','你旅行時一定會帶什麼？','I always bring …','I always bring a power bank and some medicine. I also take a book for the plane.','我一定會帶行動電源和一些藥，也會帶一本書在飛機上看。']]},
{l:2,t:'興趣與休閒',d:'電影、音樂、運動、學新東西',q:[
['What kind of movies do you enjoy?','你喜歡看哪一種電影？','I enjoy … because …','I enjoy comedies because they help me relax after a long day.','我喜歡喜劇，因為忙了一整天後可以放鬆。'],
['Tell me about a movie you watched recently.','說說你最近看的一部電影。','I watched … It was about …','I watched a movie about a cook who opened a small restaurant. The ending was really moving.','我看了一部講廚師開小餐廳的電影，結局很感人。'],
['How often do you exercise?','你多久運動一次？','I exercise … a week.','I exercise twice a week. I usually go running in the park near my home.','我一週運動兩次，通常在我家附近的公園跑步。'],
['What is something new you want to learn this year?','今年你想學什麼新東西？','This year, I want to learn …','This year, I want to learn how to play the guitar. A friend is going to teach me.','今年我想學吉他，有個朋友會教我。'],
['Would you rather stay home or go out on a rainy day?','下雨天你寧願待在家，還是出門？',"I'd rather …","I'd rather stay home. I can read a book and drink hot tea by the window.",'我寧願待在家，可以在窗邊看書、喝熱茶。']]},
{l:3,t:'學習與成長',d:'學英文的經驗、挫折、習慣',q:[
['Why did you decide to study English?','你為什麼決定學英文？','I decided to study English because …','I decided to study English because I wanted to work with people from other countries.','我決定學英文，是因為想和其他國家的人共事。'],
['What has been the hardest part of learning English for you?','學英文對你來說最難的是什麼？','The hardest part has been …','The hardest part has been speaking. I know many words, but I need time to put them together.','最難的是口說。我知道很多字，但需要時間把它們組合起來。'],
['Describe a time when you failed at something. What did you learn?','說說一次失敗的經驗，你學到什麼？','I once … I learned that …','I once failed a driving test because I was too nervous. I learned that practice matters more than talent.','我有一次因為太緊張，駕照沒考過。我學到練習比天分重要。'],
['What habit would you like to change, and how will you do it?','你想改掉什麼習慣？打算怎麼做？',"I'd like to stop … I plan to …","I'd like to stop using my phone in bed. I plan to leave it in the living room at night.",'我想改掉在床上滑手機的習慣，打算晚上把手機放在客廳。'],
['If you could give advice to your younger self, what would you say?','如果能給年輕時的自己建議，你會說什麼？','I would tell myself to …','I would tell myself to ask more questions and not to worry about looking foolish.','我會叫自己多問問題，不要擔心看起來很笨。']]},
{l:3,t:'生活與看法',d:'科技、城市、健康，說出意見和理由',q:[
['Do you think people spend too much time on their phones?','你覺得大家花太多時間在手機上嗎？','I think … For example, …','Yes, I do. For example, many families look at their phones during dinner instead of talking.','我覺得是。例如很多家庭吃晚餐時都在看手機，沒有聊天。'],
['Would you rather live in a big city or in the countryside?','你比較想住大城市還是鄉下？',"I'd rather live in … Although …","I'd rather live in a big city. Although it is noisy, the hospitals and the buses are much better.",'我比較想住大城市。雖然吵，但醫院和公車好很多。'],
['What is the best way to deal with stress?','紓解壓力最好的方法是什麼？','In my opinion, …','In my opinion, the best way is to get enough sleep. When I am tired, small problems feel bigger.','我認為最好的方法是睡飽。我累的時候，小問題都會變得很大。'],
['Is it better to buy things online or in a store?','買東西是上網買好，還是去店裡買好？','It depends on …','It depends on what you need. I buy books online, but I try on shoes in a store.','要看買什麼。書我上網買，鞋子我會到店裡試穿。'],
['How has your hometown changed over the past ten years?','過去十年，你的家鄉有什麼改變？','Over the past ten years, …','Over the past ten years, many new buildings have gone up, and the old market has closed.','過去十年蓋了很多新大樓，舊市場也關了。']]},
{l:4,t:'工作介紹',d:'職務、專案、和同事合作',q:[
['Could you tell me about your current job?','可以介紹一下你現在的工作嗎？','I work as … I am responsible for …','I work as a project manager at a software company. I am responsible for the schedule and the budget.','我在軟體公司擔任專案經理，負責時程和預算。'],
['What does a typical day at work look like for you?','你平常一天的工作是什麼樣子？','I usually start by …','I usually start by checking my email. After that, I have a short meeting with my team and plan the day.','我通常先看電子郵件，接著和團隊開個短會，安排當天的工作。'],
['Tell me about a project you are proud of.','說說一個你感到自豪的專案。','Last year, I … As a result, …','Last year, I led a project to simplify our order process. As a result, delivery time dropped by two days.','去年我帶領專案簡化訂單流程，交貨時間因此縮短兩天。'],
['How do you handle a disagreement with a coworker?','和同事意見不合時，你怎麼處理？','First, I … Then, we …','First, I listen to the reasons behind their opinion. Then, we compare the options and agree on the next step.','我會先聽對方的理由，再一起比較各個選項，決定下一步。'],
['Where do you see yourself in three years?','你希望三年後自己在做什麼？','In three years, I hope to …','In three years, I hope to manage a small team and work more closely with overseas clients.','三年後我希望帶領一個小團隊，和海外客戶有更多合作。']]},
{l:4,t:'客戶與會議',d:'閒聊、說明問題、提出建議',q:[
['How was your flight? Did you have any trouble getting here?','航班還順利嗎？過來有遇到什麼麻煩嗎？','It was … Fortunately, …','It was a little delayed, but fortunately, the taxi ride was quick. Thank you for asking.','有點延誤，幸好計程車很快就到了。謝謝關心。'],
['Why is the shipment late, and what are you doing about it?','為什麼出貨延遲？你們怎麼處理？','I apologize for … We have …','I apologize for the delay. Our supplier ran out of parts, and we have already found another one.','很抱歉延誤了。我們的供應商零件缺貨，我們已經找到另一家。'],
['Your price is higher than your competitors. Why should we choose you?','你們的價格比競爭對手高，為什麼要選你們？','Our price includes … In addition, …','Our price includes training and two years of support. In addition, our products last much longer.','我們的價格包含訓練和兩年支援，而且產品耐用得多。'],
['Could you summarize what we agreed on today?','可以總結一下我們今天的共識嗎？','We agreed to … The next step is …','We agreed to start the trial in March. The next step is to sign the contract by Friday.','我們同意三月開始試用，下一步是在星期五前簽約。'],
['What would you suggest we do to improve this service?','你建議我們怎麼改善這項服務？','I would suggest … because …','I would suggest adding a chat option on the website because many customers do not like making phone calls.','我建議在網站加上線上對話，因為很多客戶不喜歡打電話。']]},
{l:5,t:'社會議題',d:'教育、環境、科技，形式接近托福口說',q:[
['Should university education be free for everyone? Explain your view.','大學教育應該對所有人免費嗎？請說明你的看法。','I believe that … The main reason is …','I believe that it should be affordable rather than free. The main reason is that universities need stable funding to keep their quality.','我認為應該是負擔得起，而不是免費。主要原因是大學需要穩定的經費來維持品質。'],
['Some people think remote work harms teamwork. Do you agree?','有人認為遠距工作會傷害團隊合作，你同意嗎？','I partly agree. On the one hand, … On the other hand, …','I partly agree. On the one hand, new employees find it harder to ask for help. On the other hand, experienced teams often work well online.','我部分同意。一方面，新進員工比較難開口求助；另一方面，有經驗的團隊在線上往往合作得很好。'],
['What is the most effective way for a city to reduce pollution?','城市減少汙染最有效的方法是什麼？','The most effective way is … This would …','The most effective way is to improve public transportation. This would reduce traffic without forcing people to change their routines.','最有效的方法是改善大眾運輸，這樣能減少車流，又不必強迫大家改變作息。'],
['How will artificial intelligence change the way people learn languages?','人工智慧會怎麼改變人們學語言的方式？','It is likely that … However, …','It is likely that learners will get instant feedback at any time. However, they will still need real conversations to build confidence.','學習者很可能隨時都能得到即時回饋，不過他們仍然需要真實的對話來建立信心。'],
['Is it more important to preserve old buildings or to build modern housing?','保存舊建築和興建現代住宅，哪個比較重要？','While …, I would argue that …','While old buildings give a city its character, I would argue that housing should come first when rents are rising quickly.','雖然舊建築讓城市有特色，但我認為租金快速上漲時，應該以住宅為優先。']]},
{l:5,t:'經驗與抽象問題',d:'描述、比較、假設',q:[
['Describe a person who has influenced you, and explain how.','描述一位影響你的人，並說明他怎麼影響你。','One person who has influenced me is …','One person who has influenced me is my high school teacher. She taught me to question what I read instead of simply accepting it.','影響我的人之一是我的高中老師，她教我對讀到的東西提出質疑，而不是直接接受。'],
['Compare the way your parents grew up with the way you grew up.','比較你父母和你成長的方式。','Compared with my parents, I …','Compared with my parents, I had far more choices. They started working early, whereas I was able to finish college.','和父母相比，我的選擇多很多。他們很早就開始工作，而我能念完大學。'],
['If you had unlimited time and money, what problem would you try to solve?','如果有無限的時間和金錢，你想解決什麼問題？','If I had …, I would …','If I had unlimited resources, I would improve health care in remote areas, where patients often travel for hours to see a doctor.','如果有無限的資源，我會改善偏遠地區的醫療，那裡的病人常要花好幾個小時才能看到醫生。'],
['Is failure necessary for success? Support your answer with an example.','失敗是成功的必要條件嗎？請舉例說明。','I would say that … A good example is …','I would say that failure is useful but not necessary. A good example is a pilot, who learns mostly from training rather than from mistakes.','我會說失敗有用，但不是必要的。飛行員就是好例子，他們主要從訓練中學習，而不是從錯誤中學習。'],
['How do you decide whether a source of information is reliable?','你怎麼判斷資訊來源可不可靠？','First, I check … I also …','First, I check who wrote it and when. I also look for other sources that report the same facts.','我會先看是誰寫的、什麼時候寫的，也會找其他報導相同事實的來源。']]}
];

/* 對話救場句。c 每組是 [句子的主要部分, 中文, 例句（{ } 是要填的字）, 例句中文, 三個錯誤選項, 用在什麼時候] */
const RESCUE=[
{t:'沒聽清楚',d:'請對方再說一次、說慢一點',c:[
['say that again','再說一次','Sorry, could you say that {again}?','不好意思，可以再說一次嗎？',['more','another','often'],'最常用、最自然，熟人和客戶都適合。'],
['slow down a little','說慢一點','Could you {slow} down a little, please?','可以請你說慢一點嗎？',['low','late','lie'],'對方說太快時，不用道歉太多次，直接請對方放慢。'],
['catch the last part','聽到最後那段','I didn\'t {catch} the last part.','最後那段我沒聽清楚。',['touch','listen','hold'],'只漏掉一部分時，說出是哪一段，對方比較好重複。'],
['what does … mean','…是什麼意思','Sorry, what does that word {mean}?','不好意思，那個字是什麼意思？',['means','say','meaning'],'問意思的固定問法，mean 用原形。'],
['how do you spell','怎麼拼','How do you {spell} that?','那個怎麼拼？',['write down','word','letter'],'聽人名、地名、電子郵件時很好用。'],
['speak up','說大聲一點',"Could you speak {up}? It's noisy here.",'可以說大聲一點嗎？這裡很吵。',['on','big','over'],'請對方音量大一點。用在電話或吵雜的地方。'],
['did you say … or …','你說的是…還是…','Did you {say} fifteen or fifty?','你說的是十五還是五十？',['said','tell','speak'],'數字聽不清楚時，把兩種可能都說出來，讓對方選。'],
['write it down','寫下來','Could you {write} it down for me?','可以幫我寫下來嗎？',['wrote','spell','draw'],'地址、時間這類重要資訊，請對方寫下來最保險。']]},
{t:'確認有沒有聽懂',d:'用自己的話重說一次',c:[
['let me make sure','讓我確認一下','Let me make {sure} I understand.','讓我確認一下我有沒有聽懂。',['true','right','surely'],'先說這句，再用自己的話重說重點。'],
['so you mean','所以你的意思是','So you {mean} we should start earlier?','所以你的意思是，我們應該早點開始？',['say to','meaning','think to'],'重述對方的話，語調上揚就是問句。'],
['in other words','換句話說','In other {words}, the plan has changed.','換句話說，計畫改了。',['way','say','things'],'words 用複數。'],
['is that right','對嗎','We meet at the station at nine. Is that {right}?','我們九點在車站見，對嗎？',['true of','correctly','okay with'],'說完自己的理解後，補上這句讓對方確認。'],
['what do you mean by','你說…是什麼意思','What do you mean {by} "flexible"?','你說「有彈性」是什麼意思？',['with','for','to'],'想請對方解釋某個說法時用 by。'],
['for example','例如','Could you give me an {example}?','可以舉個例子嗎？',['sample of','exam','instance of'],'聽不懂抽象的說明時，請對方舉例最有效。'],
['I see what you mean','我懂你的意思','I {see} what you mean.','我懂你的意思。',['look','watch','know of'],'see 在這裡是「明白」。'],
["I'm not sure I follow","我不太確定有沒有跟上","Sorry, I'm not sure I {follow}.",'抱歉，我不太確定有沒有聽懂。',['go','catch','arrive'],'follow 是「聽懂、跟上」，比 I don\'t understand 委婉。']]},
{t:'爭取時間想',d:'不要沉默，先說一句話墊著',c:[
['let me think','讓我想想','Let me {think} for a second.','讓我想一下。',['thinking','to think','thought'],'let 後面接原形。說完停兩三秒很正常。'],
["that's a good question",'這是好問題',"That's a good {question}.",'這是個好問題。',['ask','problem','answer'],'回答前的緩衝句，會議和面試常用。'],
['how should I put it','我該怎麼說呢','How should I {put} it?','我該怎麼說呢？',['speak','place','tell'],'put 在這裡是「表達」。找不到適合的字時用。'],
['what I mean is','我的意思是','What I mean {is} we need more time.','我的意思是，我們需要更多時間。',['are','be','it'],'剛才說得不清楚，想重說一次時用。'],
["it's on the tip of my tongue",'話到嘴邊',"The word is on the {tip} of my tongue.",'那個字就在嘴邊。',['top','end','point'],'想不起某個字時用，對方常會幫你猜。'],
['off the top of my head','憑印象、沒細想',"Off the {top} of my head, maybe twenty people.",'憑印象說，大概二十個人。',['tip','up','front'],'先給大概的答案，表示沒有查證。'],
['give me a moment','給我一點時間','Give me a {moment} to check.','給我一點時間查一下。',['time ago','while ago','minutes'],'需要查資料時用，也可以說 Give me a second。'],
['to be honest','老實說','To be {honest}, I have never thought about it.','老實說，我從來沒想過這件事。',['honestly','honesty','true'],'開頭用，接著說出真正的想法。']]},
{t:'接話與插話',d:'讓對話繼續下去',c:[
['how about you','你呢','I like hiking. How {about} you?','我喜歡健行，你呢？',['is','for','are'],'回答完就把問題丟回去，對話才會繼續。'],
['really? tell me more','真的嗎？多說一點','Really? Tell me {more}.','真的嗎？多說一點。',['again more','much','else'],'表示有興趣，讓對方多說。'],
['sorry to interrupt','抱歉打斷一下','Sorry to {interrupt}, but I have a question.','抱歉打斷一下，我有個問題。',['interrupting','break','stop off'],'插話前先說這句，再接 but。'],
['can I add something','我可以補充一點嗎','Can I {add} something here?','這裡我可以補充一點嗎？',['plus','put up','adding'],'會議上想補充意見時用。'],
['going back to','回到剛才說的','{Going} back to the budget, we need to cut costs.','回到剛才的預算，我們需要降低成本。',['Gone','Return','Went'],'話題跑遠了，用這句拉回來。'],
['by the way','對了、順帶一提','By the {way}, did you see the news?','對了，你看到新聞了嗎？',['road','side','time'],'換到不太相關的話題時用。'],
['speaking of','說到…','Speaking {of} food, are you hungry?','說到吃的，你餓了嗎？',['to','on','with'],'從對方剛說的話接到新話題。'],
['me neither','我也沒有、我也不','A: I don\'t like spicy food. B: Me {neither}.','A：我不喜歡吃辣。B：我也不喜歡。',['too','either not','also'],'對方說否定句時用 Me neither；肯定句用 Me too。']]},
{t:'說不出來時換個說法',d:'忘記單字也能說下去',c:[
["it's a kind of",'它是一種',"It's a {kind} of fruit.",'它是一種水果。',['kinds','like','way'],'忘記單字時，先說它是哪一類。'],
["it's used for",'它是用來…的',"It's {used} for opening bottles.",'它是用來開瓶子的。',['use','using','useful'],'說出用途，for 後面接 V-ing。'],
["it's similar to",'它和…很像',"It's similar {to} a mango, but smaller.",'它和芒果很像，但比較小。',['with','as','like'],'similar 後面用 to。'],
["I don't know the word for",'我不知道…怎麼說',"I don't know the word {for} this in English.",'我不知道這個的英文怎麼說。',['of','to','about'],'直接承認，再用手勢或描述補充。'],
['the opposite of','…的相反',"It's the {opposite} of expensive.",'就是「昂貴」的相反。',['other','against','different'],'想不起 cheap 時，可以說 the opposite of expensive。'],
['something like that','像那樣的','It costs fifty dollars or something {like} that.','大概五十元左右吧。',['as','similar','same'],'不確定細節時放在句尾。'],
['how do you say','…怎麼說','How do you {say} this in English?','這個英文怎麼說？',['speak','tell','call it'],'問說法用 say。'],
['let me put it another way','讓我換個說法','Let me put it another {way}.','讓我換個說法。',['word','road','side'],'對方聽不懂時，用更簡單的句子重說。']]},
{t:'有禮貌地結束對話',d:'道別、約下次、掛電話',c:[
['it was nice talking to you','很高興和你聊天','It was nice {talking} to you.','很高興和你聊天。',['talk','talked','to talked'],'道別時用。第一次見面也可以說 nice meeting you。'],
['I should get going','我該走了','I should get {going}.','我該走了。',['go','to go out','went'],'比 I have to go 更自然，也比較客氣。'],
["let's keep in touch",'保持聯絡',"Let's {keep} in touch.",'我們保持聯絡。',['make','hold','stay on'],'交換聯絡方式後常用。'],
["I'll let you go",'我就不打擾你了',"I'll {let} you go. Talk to you soon.",'我就不打擾你了，下次再聊。',['make','leave','allow'],'講電話時，客氣地結束通話。'],
['have a good one','祝你有美好的一天','Have a good {one}!','祝你有美好的一天！',['day time','it','once'],'店員和鄰居之間很常聽到，白天晚上都能用。'],
['catch up later','之後再聊近況',"Let's catch {up} later.",'我們之後再聊聊近況。',['on','over','with'],'遇到朋友但趕時間時用。'],
["I won't take up any more of your time",'不再占用你的時間',"I won't take {up} any more of your time.",'我不再占用你的時間了。',['out','off','on'],'商務拜訪或會議結束時用。'],
['thanks for your time','謝謝你撥時間','Thanks {for} your time today.','謝謝你今天撥時間。',['to','of','with'],'會議或面談結束時用，for 後面接感謝的事。']]}
];

/* AI 對話練習包的情境：[中文名稱, 給 AI 的角色說明, 你的任務, 適合的最低程度] */
const SCENES=[
['在咖啡店點餐','You are a friendly barista at a busy coffee shop.','點一杯飲料和一份點心，問清楚價錢',1],
['認識新鄰居','You are my new neighbor, and we meet for the first time in the elevator.','自我介紹，聊聊住在這裡多久',1],
['問路','You are a local person on the street. I am a tourist looking for the train station.','問出怎麼走、要走多久',1],
['和朋友約週末','You are my friend, and we are planning what to do this weekend.','決定時間、地點和活動',2],
['飯店入住','You are a hotel receptionist. There is a small problem with my reservation.','說明訂房資料，解決問題',2],
['看醫生','You are a doctor at a clinic. Ask me about my symptoms.','說明哪裡不舒服、多久了',2],
['退換商品','You are a store clerk. I bought something that does not work.','說明問題，要求退款或換貨',3],
['聊電影和影集','You are a coworker who loves movies. We are chatting at lunch.','介紹一部作品，說出喜歡的原因',3],
['求職面試','You are a hiring manager interviewing me for an office job.','介紹經歷，回答優缺點',4],
['和客戶視訊會議','You are an overseas client who is worried about a late delivery.','說明原因，提出補救辦法',4],
['談價格','You are a buyer who wants a 15 percent discount.','守住價格，找出雙方都能接受的條件',4],
['討論社會議題','You are a well-informed friend who politely disagrees with me.','說明立場，回應反對意見',5]
];
