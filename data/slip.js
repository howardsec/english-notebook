/* 個人弱點課。k 是儲存用的代號，不能改也不能重複；g 是相關文法課的位置；m 用來認出批改原因屬於哪一課（由上往下比對）。
   x 每行：錯句|正確的句子|中文。新的課加在最後 */
window.SLIPS=[
{k:'a',t:'there is 和 there are',g:6,m:/there is|there are/,p:['中文的「某處有」，英文用 there is 或 there are，不用 have。','後面是單數或不可數用 there is，複數用 there are。','句子開頭是地點時，先寫 In Taiwan, 再接 there are。'],x:`There have many people in the park.|There are many people in the park.|公園裡有很多人。
There is many cars on the road.|There are many cars on the road.|路上有很多車。
There are a book on the desk.|There is a book on the desk.|桌上有一本書。
In Taiwan has many night markets.|In Taiwan, there are many night markets.|台灣有很多夜市。
There have two meeting rooms.|There are two meeting rooms.|有兩間會議室。
There is a lot of people here.|There are a lot of people here.|這裡有很多人。
There have a problem.|There is a problem.|有一個問題。
There is many good restaurants near my office.|There are many good restaurants near my office.|我公司附近有很多好餐廳。`},
{k:'b',t:'問句和句子裡的問句',g:5,m:/^(?!ever).*問句(?!結尾)|問看法用 what|how long 已經|How to|does 後面/,p:['問句要把 do、does、did 或 be 動詞放到主詞前面。','用了 do、does、did，後面的動詞就用原形。','句子裡面的問句用直述句順序：I know where he lives。'],x:`Where you live?|Where do you live?|你住在哪裡？
What you want to eat?|What do you want to eat?|你想吃什麼？
Did you went to the meeting?|Did you go to the meeting?|你有去開會嗎？
Did you ate lunch?|Did you eat lunch?|你吃午餐了嗎？
How to go to the station?|How do I go to the station?|車站怎麼去？
He asked me where do I live.|He asked me where I live.|他問我住在哪裡。
She asked me what is my name.|She asked me what my name is.|她問我叫什麼名字。
Could you told me the price?|Could you tell me the price?|可以告訴我價錢嗎？`},
{k:'c',t:'過去式與完成式',g:8,m:/^(?!主詞).*過去式|過去分詞|過去的時間|現在完成式|從過去持續|開始的時間點|ever 用在/,p:['有 yesterday、last week、ago 這類過去時間，動詞用過去式。','從過去持續到現在，用 have 或 has 加過去分詞。','for 接一段時間，since 接開始的時間點。'],x:`I go to school yesterday.|I went to school yesterday.|我昨天去學校。
I meet my friend last week.|I met my friend last week.|我上週和朋友見面。
Yesterday I am very busy.|Yesterday I was very busy.|我昨天很忙。
I live here for ten years.|I have lived here for ten years.|我住在這裡十年了。
I have known him since three years.|I have known him for three years.|我認識他三年了。
I buyed a new phone.|I bought a new phone.|我買了一支新手機。
I am here since Monday.|I have been here since Monday.|我從星期一就在這裡。
I have seen him yesterday.|I saw him yesterday.|我昨天看到他。`},
{k:'d',t:'助動詞後面用原形',g:7,m:/助動詞|can、|did 後面|don't、doesn't、didn't|success 是名詞|be able to/,p:['can、will、should、must 後面直接接動詞原形，不加 to，也不加 s。','don’t、doesn’t、didn’t 後面也用動詞原形。'],x:`She can speaks three languages.|She can speak three languages.|她會說三種語言。
I can swimming.|I can swim.|我會游泳。
You must to finish it today.|You must finish it today.|你今天一定要完成。
I didn't went to work.|I didn't go to work.|我沒有去上班。
He didn't knew the answer.|He didn't know the answer.|他不知道答案。
I can to help you.|I can help you.|我可以幫你。
She didn't saw my message.|She didn't see my message.|她沒有看到我的訊息。
We will going there tomorrow.|We will go there tomorrow.|我們明天會去那裡。`},
{k:'e',t:'第三人稱單數動詞',g:3,m:/he、she|單數名詞，現在式|現在式動詞|動詞要配合主詞|主詞是單數|people 是複數|當主詞，動詞用單數/,p:['主詞是 he、she、it 或單數名詞，現在式動詞要加 s。','否定用 doesn’t，後面的動詞不再加 s。','people 是複數，用 people are、people like。'],x:`He go to work every day.|He goes to work every day.|他每天去上班。
She don't like coffee.|She doesn't like coffee.|她不喜歡咖啡。
My mother cook dinner every day.|My mother cooks dinner every day.|我媽媽每天煮晚餐。
My brother have a car.|My brother has a car.|我哥哥有一輛車。
We goes to the gym on Friday.|We go to the gym on Friday.|我們星期五去健身房。
People is friendly here.|People are friendly here.|這裡的人很友善。
He don't have time.|He doesn't have time.|他沒有時間。
My sister like music.|My sister likes music.|我妹妹喜歡音樂。`},
{k:'f',t:'be 動詞多了或少了',g:0,m:/be 動詞(?!後面放|放在)|I am from|本身就是動詞|It depends|只加 no/,p:['形容詞前面要有 be 動詞：I am tired。','agree、like、depend 本身就是動詞，前面不加 be 動詞。','正在做的事用 be 動詞加 V-ing。'],x:`I am agree with you.|I agree with you.|我同意你。
I very happy today.|I am very happy today.|我今天很開心。
I from Taiwan.|I am from Taiwan.|我來自台灣。
He working now.|He is working now.|他正在工作。
I am very like this song.|I really like this song.|我很喜歡這首歌。
I am not understand the question.|I don't understand the question.|我不懂這個問題。
I tired after work.|I am tired after work.|我下班後很累。
It very hot today.|It is very hot today.|今天很熱。`},
{k:'g',t:'to 加原形，還是 V-ing',g:14,m:/V-ing|動詞原形|動詞時要加 to|中間要加 to|不用「人＋to」/,p:['want、need、decide、hope 後面用 to 加動詞原形。','enjoy、finish、avoid、practice 後面用 V-ing。','look forward to 和 be used to 的 to 是介系詞，後面用 V-ing。','let、make 後面是「人加動詞原形」。'],x:`I want go home.|I want to go home.|我想回家。
I enjoy to read books.|I enjoy reading books.|我喜歡看書。
I look forward to meet you.|I look forward to meeting you.|我很期待見到你。
I need buy some milk.|I need to buy some milk.|我需要買一些牛奶。
I spent two hours to study English.|I spent two hours studying English.|我花了兩小時讀英文。
My boss made me to work late.|My boss made me work late.|老闆讓我加班。
We went to shopping on Sunday.|We went shopping on Sunday.|我們星期天去購物。
I have to waiting for him.|I have to wait for him.|我必須等他。`},
{k:'h',t:'a、an、the',g:2,m:/^(?!.*不可數).*用 an?[，。]|a 或 an|不加 the|不再加冠詞/,p:['單數可數名詞前面通常要有 a、an、the 或 my 這類字。','看發音決定：母音開頭用 an，子音開頭用 a。','城市和大部分的國家名稱前面不加 the。'],x:`I am student.|I am a student.|我是學生。
She is engineer.|She is an engineer.|她是工程師。
I ate a apple.|I ate an apple.|我吃了一顆蘋果。
He is a honest man.|He is an honest man.|他是誠實的人。
She took an bus to work.|She took a bus to work.|她搭公車上班。
I live in the Tainan.|I live in Tainan.|我住在台南。
He works as a engineer.|He works as an engineer.|他的工作是工程師。
She is nurse.|She is a nurse.|她是護理師。`},
{k:'i',t:'單複數與不可數名詞',g:15,m:/複數|不可數|every 後面用單數|people 已經/,p:['兩個以上的可數名詞用複數。','information、homework、advice、news 不可數，不加 s，前面也不用 a。','one of 後面用複數，every 後面用單數。'],x:`I have two brother.|I have two brothers.|我有兩個兄弟。
I need more informations.|I need more information.|我需要更多資訊。
He is one of my friend.|He is one of my friends.|他是我的一個朋友。
Every students has a book.|Every student has a book.|每個學生都有一本書。
She gave me a advice.|She gave me some advice.|她給我一些建議。
I have many homework today.|I have a lot of homework today.|我今天有很多功課。
We bought two ticket.|We bought two tickets.|我們買了兩張票。
I have a lot of friend.|I have a lot of friends.|我有很多朋友。`},
{k:'j',t:'連接兩個句子',g:16,m:/但是|所以」|because of|子句|省略主詞|一次否定|連接詞前面|any。$/,p:['although 和 but 只用一個，because 和 so 只用一個。','because 接完整的句子，because of 接名詞。','if、when 後面說未來的事，也用現在式。'],x:`Although it was raining, but we went out.|Although it was raining, we went out.|雖然下雨，我們還是出門了。
Because I was tired, so I went home.|Because I was tired, I went home.|因為累了，所以我回家。
If it will rain, I will stay home.|If it rains, I will stay home.|如果下雨，我會待在家。
I will call you when I will arrive.|I will call you when I arrive.|我到了會打給你。
I hope can see you soon.|I hope I can see you soon.|希望很快能見到你。
I was late because of I missed the bus.|I was late because I missed the bus.|我遲到是因為沒趕上公車。
I don't have no money.|I don't have any money.|我沒有錢。
I think is a good idea.|I think it is a good idea.|我覺得這是好主意。`},
{k:'k',t:'形容詞、副詞與比較',g:10,m:/比較級|「比」是|-ed|-ing 形容|形容事物有趣|副詞|very 不能|和…一樣|和…不同|almost|prefer|^(?!東西壞了).*形容詞/,p:['人的感受用 -ed（I am bored），事物給人的感受用 -ing（The movie is boring）。','已經是 cheaper、taller 就不再加 more。','「比」寫 than，不是 then。','修飾動詞用副詞：speak well，不是 speak good。'],x:`I am boring.|I am bored.|我覺得無聊。
This one is more cheaper.|This one is cheaper.|這個比較便宜。
He is taller then me.|He is taller than me.|他比我高。
I very like music.|I really like music.|我很喜歡音樂。
The movie was very bored.|The movie was very boring.|那部電影很無聊。
I feel very exciting.|I feel very excited.|我覺得很興奮。
He works hardly.|He works hard.|他工作很努力。
It is more easy.|It is easier.|這比較簡單。`},
{k:'l',t:'介系詞',g:11,m:/前面用 (on|at|in)|用 in the|at night|on the weekend|不加介系詞|要加 (to|for)|不加 (about|with|on|to)|depend on|interested in|good at|married to|arrive|on foot|on my own|according to|前面不加 to/,p:['星期幾用 on，月份用 in，幾點鐘用 at。','listen to、wait for、interested in、good at 要整組記。','discuss、marry、contact 後面直接接受詞。','home、there、here 前面不加 to。'],x:`I have a meeting in Monday.|I have a meeting on Monday.|我星期一有會議。
I listen music every day.|I listen to music every day.|我每天聽音樂。
We discussed about the plan.|We discussed the plan.|我們討論了這個計畫。
I go to home at six.|I go home at six.|我六點回家。
I am interested about history.|I am interested in history.|我對歷史有興趣。
She is good in math.|She is good at math.|她擅長數學。
My birthday is on May.|My birthday is in May.|我的生日在五月。
The meeting starts in seven o'clock.|The meeting starts at seven o'clock.|會議七點開始。`},
{k:'m',t:'用對動詞和說法',g:28,m:/turn o|^(?!「我」的).*「.+」|price|拿|說 |years old|too|tell|say|return|my opinion|broken|cheap|ride/,p:['開關電器用 turn on 和 turn off，不用 open 和 close。','borrow 是向別人借，lend 是借給別人。','price 用 high 或 low，東西本身才用 expensive 或 cheap。'],x:`Please open the light.|Please turn on the light.|請開燈。
The price is too expensive.|The price is too high.|價格太高了。
Can you borrow me a pen?|Can you lend me a pen?|可以借我一枝筆嗎？
You should eat medicine.|You should take medicine.|你應該吃藥。
He said me the truth.|He told me the truth.|他告訴我實話。
Yesterday night I saw TV.|Last night I watched TV.|我昨晚看電視。
I did a mistake.|I made a mistake.|我犯了一個錯。
I am 30 years.|I am 30 years old.|我三十歲。`}
].map(s=>({...s,x:s.x.split('\n').map(l=>l.split('|'))}));
