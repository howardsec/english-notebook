/* 句子改寫。c 是 [原句, 改寫後的中文, 要求, 給定的開頭, 可以接受的寫法（用 | 隔開，第一個當參考答案，不含開頭和句尾標點）, 補充說明]
   比對時不看大小寫、標點和縮寫（don't 和 do not 相同）。每個程度至少要有一個主題
   錯題用「主題＋位置」辨識，新的句子只能加在各主題的最後，新主題加在陣列的最後 */
const REWRITE=[
{l:1,t:'否定句和疑問句',d:'She likes coffee. 改成否定、改成問句',r:'有 be 動詞或 can 時，直接加 not，或移到主詞前面。一般動詞要用 do、does、did 幫忙，後面的動詞變回原形。',c:[
['She likes coffee.','她不喜歡咖啡。','改成否定句','She',"doesn't like coffee",'主詞是 she，用 doesn\'t，likes 變回 like。'],
['They are at home.','他們在家嗎？','改成疑問句','Are','they at home','be 動詞移到主詞前面。'],
['He can swim.','他不會游泳。','改成否定句','He',"can't swim",'can 的否定是 can\'t 或 cannot。'],
['You have a pen.','你有筆嗎？','改成疑問句','Do','you have a pen','一般動詞的問句，句首用 Do。'],
['I am tired.','我不累。','改成否定句','I','am not tired','be 動詞後面直接加 not。'],
['Tom watched TV last night.','Tom 昨晚沒有看電視。','改成否定句','Tom',"didn't watch TV last night|didn't watch television last night",'過去式用 didn\'t，watched 變回 watch。'],
['Your sister works here.','你姊姊在這裡工作嗎？','改成疑問句','Does','your sister work here','句首用了 Does，works 變回 work。'],
['We went to school yesterday.','我們昨天有去學校嗎？','改成疑問句','Did','we go to school yesterday|you go to school yesterday','句首用了 Did，went 變回 go。']]},
{l:2,t:'合併兩個句子',d:'用 because、although、when、if 連接',r:'英文用一個連接詞就夠了：although 不再加 but，because 不再加 so。',c:[
['I was tired. I went to bed early.','因為很累，我很早就去睡了。','用 because 合併','I went to bed early','because I was tired'],
['It was raining. We played outside.','雖然在下雨，我們還是在外面玩。','用 although 合併','Although','it was raining, we played outside|it was raining, we still played outside','有 although 就不再加 but。'],
['I missed the bus. I was late.','我錯過公車，所以遲到了。','用 so 合併','I missed the bus,','so I was late'],
['She was cooking. The phone rang.','她在煮飯時，電話響了。','用 when 合併','She was cooking','when the phone rang','正在進行的事用過去進行式，突然發生的事用過去式。'],
['Finish your homework. Then you can watch TV.','寫完功課之後，你就可以看電視。','用 after 合併','You can watch TV','after you finish your homework|after finishing your homework|after you have finished your homework|after you finish your homework first'],
['Maybe it will rain tomorrow. Then we will stay home.','如果明天下雨，我們就待在家。','用 if 合併','If','it rains tomorrow, we will stay home|it rains tomorrow, then we will stay home|it rains tomorrow, we will stay at home|tomorrow it rains, we will stay home','if 的子句說未來的事，用現在式 rains。'],
["He drinks coffee. He doesn't drink tea.",'他喝咖啡，但不喝茶。','用 but 合併','He drinks coffee,',"but he doesn't drink tea|but doesn't drink tea|but not tea"],
['We had dinner. After that, we went for a walk.','我們散步之前先吃了晚餐。','用 before 合併','We had dinner','before we went for a walk|before going for a walk','先發生的事放在 before 前面。']]},
{l:2,t:'比較句換句話說',d:'Tom is taller than Ken. 換成 shorter',r:'同一件事可以用比較級、最高級或 as ... as 來說。not as ... as 是「沒有那麼……」。',c:[
['Tom is taller than Ken.','Ken 比 Tom 矮。','用 shorter 改寫','Ken','is shorter than Tom|is shorter than Tom is'],
['My bag is smaller than yours.','我的包包沒有你的大。','用 as ... as 改寫','My bag is not','as big as yours|as large as yours|so big as yours|so large as yours','smaller than 等於 not as big as。'],
['No one in the class runs faster than Amy.','Amy 是班上跑最快的人。','用最高級改寫','Amy is the','fastest runner in the class|fastest in the class|fastest runner in class|fastest student in the class|fastest person in the class|fastest runner of the class'],
['Mia is 160 cm tall. Her sister is 160 cm tall, too.','Mia 和她妹妹一樣高。','用 as ... as 合併','Mia is','as tall as her sister|just as tall as her sister|as tall as her sister is'],
['I have never seen a better movie.','這是我看過最好看的電影。','用最高級改寫','This is the','best movie I have ever seen|best movie that I have ever seen|best movie I ever saw','最高級常搭配 I have ever + p.p.。'],
['Tea is cheaper than coffee here.','這裡的咖啡比茶貴。','用 expensive 改寫','Coffee is','more expensive than tea here|more expensive than tea is here|more expensive here than tea|more expensive than tea'],
['This question is easier than that one.','這一題沒有那一題難。','用 difficult 改寫','This question is not','as difficult as that one|so difficult as that one|as difficult as that one is|as difficult as that question'],
['Taipei is bigger than Keelung.','基隆沒有台北大。','用 as ... as 改寫','Keelung is not','as big as Taipei|as large as Taipei|so big as Taipei|so large as Taipei|as big as Taipei is']]},
{l:3,t:'主動改被動',d:'They speak English. 改成 English is spoken.',r:'受詞移到前面當主詞，動詞改成 be 動詞 + p.p.，時態由 be 動詞表示。不知道或不重要的人，可以省略 by。',c:[
['Someone stole my bike last night.','我的腳踏車昨晚被偷了。','改成被動','My bike','was stolen last night|was stolen by someone last night|was stolen last night by someone','過去式用 was，steal 的 p.p. 是 stolen。'],
['They speak English in many countries.','很多國家都說英文。','改成被動','English','is spoken in many countries|is spoken by them in many countries|is spoken in many countries by them'],
['The chef cooks the fish every morning.','魚每天早上由主廚烹調。','改成被動','The fish','is cooked by the chef every morning|is cooked every morning by the chef','every morning 是現在式，用 is cooked。'],
['We will announce the results on Friday.','結果將在星期五公布。','改成被動','The results','will be announced on Friday|will be announced by us on Friday|will be announced on Friday by us','will 後面用 be + p.p.。'],
['They are repairing the road.','道路正在維修。','改成被動','The road','is being repaired|is being repaired by them','正在進行的被動是 is being + p.p.。'],
['Somebody has opened the box.','盒子已經被打開了。','改成被動','The box','has been opened|has been opened by somebody','完成式的被動是 has been + p.p.。'],
['You must return the books by Monday.','書必須在星期一以前歸還。','改成被動','The books','must be returned by Monday|must be returned by you by Monday|must be returned by Monday by you'],
['Did they invite Anna?','Anna 有被邀請嗎？','改成被動','Was','Anna invited|Anna invited by them','過去式問句把 was 移到主詞前面，invite 改成 invited。']]},
{l:3,t:'用關係子句合併',d:'I have a friend. She lives in Canada.',r:'人用 who，東西用 which，兩者都可以用 that。whose 表示「……的」，where 指地點，when 指時間。合併後，被代替的字要拿掉。',c:[
['I have a friend. She lives in Canada.','我有一個住在加拿大的朋友。','用 who 合併','I have a friend','who lives in Canada|that lives in Canada|living in Canada','who 代替了 she，she 要拿掉。'],
['This is the book. I bought it yesterday.','這是我昨天買的書。','用 that 合併','This is the book','that I bought yesterday|which I bought yesterday|I bought yesterday','that 代替了 it，句尾不再寫 it。'],
['The man is my uncle. He is wearing a hat.','那個戴帽子的男人是我叔叔。','用 who 合併','The man','who is wearing a hat is my uncle|that is wearing a hat is my uncle|wearing a hat is my uncle|who wears a hat is my uncle','關係子句緊跟在 The man 後面。'],
['That is the girl. Her father is a pilot.','那就是爸爸是機師的女孩。','用 whose 合併','That is the girl','whose father is a pilot','whose 代替了 her。'],
['I remember the day. We met on that day.','我記得我們相遇的那一天。','用 when 合併','I remember the day','when we met|on which we met|that we met|we met'],
['This is the town. I grew up there.','這是我長大的小鎮。','用 where 合併','This is the town','where I grew up|in which I grew up|that I grew up in|which I grew up in|I grew up in','where 代替了 there。'],
['The cake was delicious. My mother made it.','我媽媽做的蛋糕很好吃。','用 that 合併','The cake','that my mother made was delicious|which my mother made was delicious|my mother made was delicious|that was made by my mother was delicious|made by my mother was delicious'],
['She passed the exam. This surprised everyone.','她通過考試，這讓大家都很驚訝。','用 which 合併','She passed the exam,','which surprised everyone','逗號 + which 可以指前面整件事。']]},
{l:4,t:'換字改寫（商務）',d:'用 despite、due to、spend 等字改寫',r:'換了連接的字，後面的形式也要跟著換：despite、due to 後面接名詞，spend、mind 後面接 V-ing。',c:[
['Although it rained, the event went well.','儘管下雨，活動還是很順利。','用 despite 改寫','Despite','the rain, the event went well|rain, the event went well|the rain, the event still went well','despite 後面接名詞，it rained 改成 the rain。'],
['The flight was canceled because the weather was bad.','班機因為天氣不佳而取消。','用 due to 改寫','The flight was canceled','due to bad weather|due to the bad weather','due to 後面接名詞。'],
['Please contact us if you have any questions.','如有任何問題，請隨時與我們聯絡。','用 hesitate 改寫','Please do not','hesitate to contact us if you have any questions|hesitate to contact us should you have any questions|hesitate to contact us if you have questions','Please do not hesitate to ... 是商務信件常用的結尾。'],
['It took us two weeks to finish the design.','我們花了兩週完成設計。','用 spend 改寫','We spent','two weeks finishing the design|two weeks on the design|two weeks on finishing the design','spend + 時間 + V-ing。'],
['We will send the samples as soon as we get your payment.','收到您的款項後，我們就會寄出樣品。','用 upon 改寫','We will send the samples','upon receiving your payment|upon receipt of your payment|upon getting your payment|upon receiving the payment from you','upon + V-ing 是「一……就」，語氣正式。'],
['Our new printer is cheaper than the old one.','我們的新印表機比舊的便宜。','用 cost 改寫','Our new printer','costs less than the old one|costs less than the old one did|costs less than the old one does|costs less money than the old one'],
["You don't have to pay in advance.",'不需要預先付款。','用 necessary 改寫','It is','not necessary to pay in advance|not necessary for you to pay in advance|not necessary that you pay in advance'],
['Could you send me the file?','可以麻煩你把檔案寄給我嗎？','用 mind 改寫','Would you mind','sending me the file|sending the file to me','mind 後面接 V-ing。']]},
{l:5,t:'進階句型',d:'倒裝、假設語氣、強調',r:'否定的字或 should、had 移到句首時，主詞和助動詞要對調。',c:[
['If you need help, call this number.','如果需要協助，請撥打這個號碼。','用 should 開頭改寫','Should','you need help, call this number|you need help, please call this number|you need any help, call this number','省略 if，把 should 移到主詞前面，後面用原形動詞。'],
['I have never heard such a strange story.','我從來沒聽過這麼奇怪的故事。','用 never 開頭改寫','Never','have I heard such a strange story|before have I heard such a strange story','否定的字放在句首，主詞和 have 要對調。'],
["He didn't save the file, so he lost his work.",'如果他有存檔，就不會失去成果了。','用假設語氣改寫','If he had','saved the file, he would not have lost his work|saved the file, then he would not have lost his work|saved the file, he might not have lost his work|saved the file, he would not have lost it','和過去事實相反：had + p.p.，would have + p.p.。'],
['People believe that the temple is 800 years old.','大家認為這座廟有八百年歷史。','改成被動','The temple','is believed to be 800 years old|is believed by people to be 800 years old','People believe that A is ... 可以改成 A is believed to be ...。'],
['The results were surprising, so we repeated the test.','結果太令人驚訝，所以我們重做了測試。','用 so ... that 改寫','The results were','so surprising that we repeated the test'],
["She left the room. She didn't say a word.",'她一句話也沒說就離開房間。','用 without 合併','She left the room','without saying a word|without a word|without saying anything','介系詞 without 後面接 V-ing。'],
['He is tired, but he keeps working.','他雖然很累，還是繼續工作。','用 despite 改寫','Despite','being tired, he keeps working|being tired, he still keeps working|his tiredness, he keeps working|feeling tired, he keeps working','despite 後面不能接句子，is tired 改成 being tired。'],
['The noise woke me.','吵醒我的是那個噪音。','用強調句改寫','It was','the noise that woke me|the noise which woke me|the noise that woke me up','It was ... that ... 用來強調中間的部分。']]}
];
