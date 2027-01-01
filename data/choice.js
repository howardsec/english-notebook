/* 選擇式對話。n 是每一步：p 是對方說的話 [英文, 中文]，o 是三個回答 [英文, 中文, 分數 2 最適合 1 可以 0 不適合, 說明, 下一步]；end 是結局 [標題, 說明]。從 a 開始
   錯題用「情境＋第幾步」辨識，新增步驟只能加在該情境的最後，新情境加在陣列的最後 */
const CHOICE=[
{l:1,t:'買飲料',s:'你在飲料店，想買一杯冰紅茶。',v:0,n:{
a:{p:['Hi! Can I help you?','嗨！需要什麼嗎？'],o:[
['Yes, one iced tea, please.','是的，請給我一杯冰紅茶。',2,'點餐時說「數量＋東西＋please」，簡單又有禮貌。','b'],
['I want tea.','我要茶。',1,'聽得懂，但 I want 比較直接，也沒說清楚要冰的。加上 please 會更好。','c'],
['I am iced tea.','我是冰紅茶。',0,'I am 是「我是」。點餐要說 I would like 或 … please。','c']]},
b:{p:['Sure. What size would you like?','好的，要什麼大小？'],o:[
['Large, please.','大杯，謝謝。',2,'size 問的是大小，直接回答 small、medium 或 large。','d'],
['Yes, please.','好，謝謝。',0,'對方問 what，不能用 yes 回答，要說出大小。','e'],
['It is big.','它很大。',1,'對方猜得到，但說 Large, please 才自然。','d']]},
c:{p:['Hot or iced?','熱的還是冰的？'],o:[
['Iced, please.','冰的，謝謝。',2,'A or B 的問題，直接選一個回答。','b'],
['Yes.','是。',0,'對方給你兩個選擇，回答 yes 對方不知道你選哪一個。','e'],
['I like cold.','我喜歡冷的。',1,'意思到了，但點餐時說 Iced, please 更清楚。','b']]},
d:{p:["That's fifty dollars.",'一共五十元。'],o:[
['Here you are. Thank you.','給您，謝謝。',2,'付錢時說 Here you are，是很常用的說法。','f'],
['Here I am.','我在這裡。',0,'Here I am 是「我來了」。把東西給別人要說 Here you are。','g'],
['OK.','好。',1,'可以，不過加上 Here you are 和 Thank you 比較有禮貌。','f']]},
e:{p:["Sorry, I don't understand. Do you want a large iced tea?",'抱歉，我不太懂。您要一杯大杯冰紅茶嗎？'],o:[
['Yes, a large iced tea, please.','對，一杯大杯冰紅茶，謝謝。',2,'重複完整的餐點，對方就不會弄錯。','d'],
['No, thank you.','不用了，謝謝。',0,'這樣對方會以為你不買了。','g'],
['Yes.','對。',1,'可以，但加上 please 更有禮貌。','d']]},
f:{end:['順利買到飲料','店員把冰紅茶交給你，說：Have a nice day!'],g:2},
g:{end:['店員有點困惑','飲料最後還是買到了，不過中間花了一些時間比手畫腳。'],g:1}}},
{l:1,t:'認識新同學',s:'新學期第一天，坐在旁邊的同學和你說話。',v:1,n:{
a:{p:["Hi, I'm Leo. What's your name?",'嗨，我是 Leo。你叫什麼名字？'],o:[
["I'm Amy. Nice to meet you.",'我是 Amy，很高興認識你。',2,'說出名字，再加上 Nice to meet you，是第一次見面的標準說法。','b'],
['Amy.','Amy。',1,'對方聽得懂，但太短，感覺有點冷淡。','b'],
["I'm fine, thank you.",'我很好，謝謝。',0,"這是回答 How are you? 的句子。對方問的是名字。",'c']]},
b:{p:['Nice to meet you, too. Where are you from?','我也很高興認識你。你是哪裡人？'],o:[
["I'm from Tainan. How about you?",'我來自台南，你呢？',2,'回答後用 How about you? 反問，對話就能繼續。','d'],
['I go to Tainan.','我去台南。',0,"go to 是「去」。說家鄉要用 I'm from。",'d'],
['Tainan.','台南。',1,'可以，但只說地名，對話容易停住。','d']]},
c:{p:["That's good! But what's your name?",'那很好！不過你叫什麼名字？'],o:[
["Oh, sorry! I'm Amy.",'喔，抱歉！我是 Amy。',2,'聽錯了沒關係，說聲 sorry 再回答就好。','b'],
['My name Amy.','我名字 Amy。',1,'少了 is。完整說法是 My name is Amy。','b'],
['Yes, I am.','是，我是。',0,'對方問 what，要回答名字。','e']]},
d:{p:["I'm from Taipei. Do you want to eat lunch with us?",'我來自台北。你要和我們一起吃午餐嗎？'],o:[
["Yes, I'd love to. Thank you!",'好啊，我很樂意，謝謝！',2,"I'd love to 是接受邀請的好說法。",'f'],
['Yes, I like lunch.','是，我喜歡午餐。',1,'對方大概懂，但沒有直接接受邀請。','f'],
["I don't want.",'我不要。',0,"太直接，也少了受詞。想拒絕可以說 Sorry, I can't today.",'e']]},
e:{end:['對話停住了','Leo 笑了笑，轉頭拿出課本。下次試著先回答問題，再反問一句。'],g:0},
f:{end:['交到新朋友','你們一起去吃午餐，Leo 也介紹其他同學給你認識。'],g:2}}},
{l:2,t:'餐廳上錯菜',s:'你點了雞肉麵，服務生卻端來牛肉麵。',v:0,n:{
a:{p:['Here is your beef noodle soup. Enjoy!','您的牛肉麵來了，請慢用！'],o:[
["Excuse me, I think I ordered the chicken noodles.",'不好意思，我點的應該是雞肉麵。',2,'用 I think 開頭比較委婉，也清楚說出正確的餐點。','b'],
['This is wrong!','這是錯的！',0,'語氣像在責怪人，也沒說哪裡錯。','c'],
["I didn't order this.",'我沒有點這個。',1,'清楚，但沒說你點了什麼，對方還要再問一次。','c']]},
b:{p:["I'm so sorry. I'll change it right away. It will take about ten minutes.",'真的很抱歉，我馬上幫您換，大約要十分鐘。'],o:[
["That's fine. Thank you.",'沒關係，謝謝。',2,'對方已經道歉並處理，簡單接受就好。','d'],
["Ten minutes? I'm in a hurry. Could I keep this one instead?",'十分鐘？我在趕時間。我可以改吃這碗嗎？',1,'說明原因並提出替代方案，也是好做法。不趕時間的話，直接接受就可以。','e'],
['You are welcome.','不客氣。',0,"You're welcome 是回應「謝謝」。回應道歉要說 That's fine 或 No problem。",'d']]},
c:{p:["I'm sorry. What did you order?",'抱歉，請問您點的是什麼？'],o:[
['I ordered the chicken noodles.','我點的是雞肉麵。',2,'點餐已經發生，用過去式 ordered。','b'],
['I order chicken.','我點雞。',1,'聽得懂，但時態要用過去式，餐點名稱也說完整比較好。','b'],
['You should know that.','你應該知道。',0,'這樣說很不客氣，也沒有幫助解決問題。','f']]},
d:{p:["Here are your chicken noodles. The drink is free today because of our mistake.",'您的雞肉麵來了。因為我們的疏失，今天飲料免費。'],o:[
["That's very kind of you. Thank you.",'你們真好，謝謝。',2,"That's very kind of you 用在對方做了額外的好事。",'g'],
['OK.','好。',1,'可以，但對方特別補償，說聲謝謝更好。','g'],
["I don't like drinks.",'我不喜歡飲料。',0,"聽起來像在抱怨。不想要可以說 No, thank you. I'm fine.",'f']]},
e:{p:["Of course. I'll give you ten percent off.",'當然可以，我幫您打九折。'],o:[
['Thank you. I appreciate it.','謝謝，很感謝。',2,'appreciate 後面要有受詞，所以要說 I appreciate it。','g'],
['Only ten?','只有十？',0,'聽起來像在討價還價，氣氛會變差。','f'],
['Thanks.','謝了。',1,'簡短但沒有問題。','g']]},
f:{end:['問題解決，但氣氛有點僵','你吃到了東西，不過服務生看起來很緊張。遇到問題時，用 Excuse me 和 I think 開頭會好很多。'],g:1},
g:{end:['愉快解決','你有禮貌地說明問題，店家也給了很好的回應。'],g:2}}},
{l:2,t:'問路',s:'你在陌生的城市找火車站，手機沒電了。',v:1,n:{
a:{p:['Hello. You look lost. Do you need help?','你好，你看起來迷路了。需要幫忙嗎？'],o:[
['Yes, please. How can I get to the train station?','是的，麻煩你。請問火車站怎麼走？',2,'How can I get to …? 是問路最常用的句型。','b'],
['Where train station?','哪裡火車站？',1,'對方猜得到，但少了 is the。完整說法是 Where is the train station?','b'],
['I lost the train station.','我弄丟了火車站。',0,"lost 後面接東西是「弄丟」。迷路要說 I'm lost。",'c']]},
b:{p:["Go straight for two blocks and turn left at the bank. It's next to the post office.",'直走兩個街區，在銀行左轉，就在郵局旁邊。'],o:[
['So, two blocks, then left at the bank. Is that right?','所以是兩個街區，然後在銀行左轉，對嗎？',2,'重複一次重點來確認，就不容易走錯。','d'],
['OK, thank you.','好，謝謝。',1,'有禮貌，但如果沒聽清楚，最好再確認一次。','e'],
['I know.','我知道。',0,'別人幫你時說 I know，聽起來像是不需要幫忙。','f']]},
c:{p:['Sorry, you lost what? Are you looking for the station?','抱歉，你弄丟什麼？你在找車站嗎？'],o:[
["Yes, I'm looking for the train station.",'對，我在找火車站。',2,'look for 是「尋找」，用進行式表示正在找。','b'],
['Yes, station.','對，車站。',1,'可以溝通，但說完整的句子更清楚。','b'],
['No, I am lost it.','不，我迷路它。',0,"迷路是 I'm lost，後面不加 it。",'f']]},
d:{p:['Yes, two blocks, then left at the bank. It takes about ten minutes on foot.','對，兩個街區，然後在銀行左轉。走路大約十分鐘。'],o:[
['Great. Thank you so much for your help!','太好了，非常謝謝你的幫忙！',2,'Thank you for 後面接要感謝的事。','g'],
['Ten minutes is too long.','十分鐘太久了。',0,'對方好心幫忙，抱怨會讓人尷尬。想搭車可以問 Is there a bus?','f'],
['Thanks. Bye.','謝謝，再見。',1,'沒有問題，只是簡短了一點。','g']]},
e:{p:['Do you want me to say it again?','要我再說一次嗎？'],o:[
['Yes, please. Could you speak more slowly?','好，麻煩你。可以說慢一點嗎？',2,'聽不懂時用 Could you speak more slowly? 完全不用不好意思。','d'],
['No, you speak too fast.','不用，你說太快了。',0,'聽起來像在批評對方。用 Could you …? 來請求比較好。','f'],
['Again.','再一次。',1,'像在下命令，加上 please 比較好。','d']]},
f:{end:['還是有點迷路','對方指了方向就離開了，你決定到前面的商店再問一次。'],g:0},
g:{end:['順利找到車站','你照著路線走，十分鐘後看到了火車站。'],g:2}}},
{l:3,t:'向房東反映問題',s:'浴室的水龍頭漏水三天了，你打電話給房東。',v:0,n:{
a:{p:['Hello, this is Mrs. Parker.','喂，我是 Parker 太太。'],o:[
["Hi, Mrs. Parker. This is Kevin from apartment 3B. I'm calling about a problem in my bathroom.",'Parker 太太您好，我是 3B 的 Kevin。我打來是想說明浴室的問題。',2,"先說自己是誰，再用 I'm calling about 說明原因，對方很快就能進入狀況。",'b'],
['I am Kevin. My bathroom is broken.','我是 Kevin，我的浴室壞了。',1,"電話中自我介紹習慣說 This is Kevin。bathroom is broken 也太籠統。",'c'],
['Why is your apartment so bad?','你的公寓怎麼這麼糟？',0,'一開始就指責，對方會想辯解，而不是幫忙。','c']]},
b:{p:["Hi, Kevin. What's the matter?",'嗨，Kevin，怎麼了？'],o:[
['The tap has been leaking for three days, and the floor is getting wet.','水龍頭漏水三天了，地板也開始濕了。',2,'說出「什麼問題、多久了、有什麼影響」，用現在完成進行式表示持續到現在。','d'],
['The water is coming.','水來了。',0,'意思不清楚。漏水是 leak，例如 The tap is leaking。','c'],
['The tap is leaking.','水龍頭在漏水。',1,'清楚，但補充多久了、有多嚴重，對方比較好判斷。','d']]},
c:{p:["I'm sorry, I don't quite follow. What exactly is wrong?",'抱歉，我不太明白。到底是哪裡有問題？'],o:[
['The bathroom tap is leaking. It started three days ago.','浴室的水龍頭在漏水，三天前開始的。',2,'對方要你說清楚時，把問題和開始的時間一起說出來。','d'],
['Everything is wrong.','什麼都有問題。',0,'這樣還是沒有說明問題，對方幫不上忙。','f'],
['The tap is not good.','水龍頭不好。',1,'not good 太籠統，說 leaking（漏水）才知道要找誰修。','d']]},
d:{p:['I see. I can send a plumber on Friday afternoon.','我了解了。我可以請水電師傅星期五下午過去。'],o:[
["I'll be at work then. Would it be possible to come after six?",'那時我在上班。有可能六點以後來嗎？',2,'說明困難，再用 Would it be possible to …? 提出要求，客氣又具體。','e'],
['Friday is no good.','星期五不行。',1,'說了不行，但沒提出可以的時間，對話會停住。','e'],
['You must come today.','你今天一定要來。',0,'must 對房東來說太強硬。很急的話可以說 Is there any chance he could come today?','f']]},
e:{p:['How about six thirty on Friday, then?','那星期五六點半呢？'],o:[
["That works for me. Thank you for taking care of it.",'我可以，謝謝您處理。',2,'That works for me 是確認時間的自然說法，最後再道謝。','g'],
['OK, finally.','好，終於。',0,'finally 聽起來像在抱怨對方太慢。','f'],
['Yes, I can.','可以。',1,'沒有問題，只是再加一句感謝會更好。','g']]},
f:{end:['房東說會再回電','對方聽起來不太高興，也沒有確定的修理時間。說明問題時，具體和客氣一樣重要。'],g:0},
g:{end:['約好修理時間','水電師傅星期五六點半會來。你說得清楚，也找到雙方都方便的時間。'],g:2}}},
{l:3,t:'婉拒朋友的邀請',s:'朋友邀你週末去露營，但你要準備考試。',v:1,n:{
a:{p:["Hey! We're going camping this weekend. Do you want to come?",'嘿！我們週末要去露營，你要來嗎？'],o:[
["That sounds fun, but I have a big exam on Monday.",'聽起來很好玩，但我星期一有個重要考試。',2,'先肯定對方的邀請，再說原因，拒絕就不會傷感情。','b'],
["No, I don't want to.",'不，我不想。',0,'太直接，朋友可能覺得你不喜歡和他們出去。','c'],
['Maybe.','也許吧。',1,'如果已經知道不能去，含糊的回答會讓對方繼續等。','d']]},
b:{p:["Oh, that's too bad. Can't you study at the campsite?",'喔，真可惜。你不能在營地讀書嗎？'],o:[
["I wish I could, but I know I wouldn't get anything done!",'真希望可以，但我知道我一定什麼都讀不了！',2,'I wish I could 表示很想但做不到，帶點幽默，氣氛很好。','e'],
['That is a stupid idea.','那是個笨主意。',0,'即使是好朋友，stupid 也很傷人。','f'],
["No, I can't.",'不，我不行。',1,'清楚，但加上原因或 sorry 會比較溫和。','e']]},
c:{p:['Oh. Did I do something wrong?','喔，我做錯什麼了嗎？'],o:[
["Not at all! Sorry, I'm just stressed about my exam on Monday.",'完全沒有！抱歉，我只是為了星期一的考試壓力很大。',2,'馬上消除誤會，並說明真正的原因。','b'],
['No.','沒有。',1,'只回答 no，對方還是會擔心。','b'],
['Yes, you always ask me.','對，你老是找我。',0,'這樣會讓朋友以後不敢再邀你。','f']]},
d:{p:["Well, I need to book the campsite tonight. Are you in or not?",'可是我今晚就要訂營地了，你到底去不去？'],o:[
["Sorry, I should have been clearer. I can't this time because of my exam.",'抱歉，我應該說清楚一點。因為考試，這次不能去。',2,'should have been 表示「早該…但沒有」，用來承認自己沒說清楚。','e'],
["I don't know.",'我不知道。',0,'對方需要答案才能訂位，再拖下去會造成困擾。','f'],
['No, sorry.','不去，抱歉。',1,'有給答案，但說明原因會更好。','e']]},
e:{p:['No worries. Good luck with the exam!','沒關係，考試加油！'],o:[
["Thanks! Let's do something together after that.",'謝謝！考完我們一起做點什麼吧。',2,'主動提出下次的機會，讓對方知道你還是想見面。','g'],
['Thanks.','謝謝。',1,'有禮貌，不過主動約下次會更好。','g'],
['You too.','你也是。',0,'對方沒有要考試。這裡說 Thanks! Have fun! 就好。','g']]},
f:{end:['朋友有點失望','對方說了 Never mind 就結束了對話。拒絕時，先肯定再說原因會好很多。'],g:0},
g:{end:['友誼不受影響','朋友理解你的情況，也期待下次一起出去。'],g:2}}},
{l:4,t:'客戶抱怨延遲出貨',s:'你是業務，客戶打來抱怨訂單晚了一週。',v:0,n:{
a:{p:['Our order was supposed to arrive last Monday. What is going on?','我們的訂單上星期一就該到了，到底怎麼回事？'],o:[
["I'm very sorry for the delay. Could you give me your order number so I can check right away?",'非常抱歉延誤了。請給我訂單編號，我馬上查詢，好嗎？',2,'先道歉，再採取行動。客戶最想知道的是你會怎麼處理。','b'],
["It's not our fault. The shipping company was late.",'不是我們的錯，是貨運公司遲了。',0,'推卸責任會讓客戶更生氣。對客戶來說，你就是負責的窗口。','c'],
['Please wait. I will check.','請等一下，我查查看。',1,'有行動，但少了道歉，客戶會覺得你不在意。','b']]},
b:{p:["It's 4471. We have a store opening on Thursday, and we need those shelves.",'4471。我們星期四有新店開幕，需要那些架子。'],o:[
["I understand how important this is. I can see it's at our warehouse, and I can have it sent by express today.",'我了解這有多重要。我看到貨在我們倉庫，今天就可以用快遞寄出。',2,'表示理解對方的處境，再給出具體的解決方式和時間。','d'],
['It should arrive soon.','應該很快會到。',1,'soon 太模糊。客戶有明確的期限，需要具體的日期。','e'],
['You should have ordered earlier.','你們應該早點訂的。',0,'訂單是你們延誤的，這樣說會失去客戶。','g']]},
c:{p:["I don't care whose fault it is. I want to speak to your manager.",'我不管是誰的錯，我要找你的主管。'],o:[
["I apologize. That wasn't helpful of me. May I check the order first, and then connect you?",'我向您道歉，我剛才那樣說沒有幫助。能否先讓我查訂單，再為您轉接？',2,'承認自己的失誤，同時尊重客戶的要求，是挽回局面的好方法。','b'],
['My manager is busy.','我的主管很忙。',0,'直接擋下客戶的要求，只會讓情況更糟。','g'],
['OK, hold on.','好，等一下。',1,'照做沒有錯，但沒有道歉，語氣也太隨便。電話中可以說 Please hold while I transfer you.','g']]},
d:{p:['Will it definitely be here before Thursday?','星期四以前一定會到嗎？'],o:[
["Yes, it will arrive by Wednesday noon. I'll email you the tracking number within an hour.",'會的，星期三中午以前會到。我一小時內會把追蹤編號寄給您。',2,'給出期限和下一步，客戶就能安心。by 表示最晚的時間。','f'],
['I think so.','我想是吧。',1,'對方問 definitely，這樣回答不夠確定。','e'],
["I can't promise anything.",'我什麼都不能保證。',0,'可能是實話，但要同時說明你會怎麼追蹤。','g']]},
e:{p:['"Soon" is not good enough. I need a date.','「很快」不夠好，我需要一個日期。'],o:[
["You're right. It will be delivered on Wednesday by noon, and I'll confirm by email.",'您說得對。星期三中午以前會送達，我也會用 Email 確認。',2,"先說 You're right，再給具體的日期和書面確認。",'f'],
['Maybe Wednesday.','也許星期三。',1,'有日期了，但 maybe 讓客戶還是不放心。','f'],
['Please calm down.','請冷靜。',0,'叫客戶冷靜，通常會讓對方更不冷靜。','g']]},
f:{p:['All right. But this had better not happen again.','好吧。但最好不要再發生了。'],o:[
["I understand. We'll also waive the shipping fee on this order. Thank you for your patience.",'我了解。這筆訂單我們也會免收運費。謝謝您的耐心。',2,'提出補償並感謝對方的耐心。waive a fee 是免收費用。','h'],
["It won't.",'不會的。',1,'有保證，但太短，可以再加上感謝或補償。','h'],
['I hope so.','但願如此。',0,'聽起來你自己也沒把握。','g']]},
g:{end:['客戶決定考慮其他廠商','問題沒有得到具體的答覆。處理抱怨的順序是：道歉、了解、給方案、確認時間。'],g:0},
h:{end:['客戶願意繼續合作','你道歉、給了明確的時間，也提出補償，留住了這位客戶。'],g:2}}},
{l:4,t:'會議中表達不同意見',s:'主管提議把產品上市提早一個月，你覺得測試時間不夠。',v:1,n:{
a:{p:['I think we should launch in May instead of June. Any thoughts?','我認為應該五月上市，不要等到六月。大家有什麼看法？'],o:[
["I see the advantage of going early, but I'm concerned about the testing schedule.",'我了解提早的好處，不過我擔心測試的時程。',2,"先肯定優點，再用 I'm concerned about 提出疑慮，專業又不對立。",'b'],
["That's impossible.",'不可能。',0,'直接否定主管的提議，又沒有理由，很難說服人。','c'],
["I'm not sure.",'我不確定。',1,'有表達疑慮，但沒說原因，大家無法討論。','c']]},
b:{p:['How much time does testing need?','測試需要多少時間？'],o:[
['At least six weeks. In April we found eleven serious problems in just one week.','至少六週。四月時，我們光一週就找到十一個嚴重問題。',2,'用數字支持你的看法，最有說服力。','d'],
['A lot of time.','很多時間。',0,'主管問 how much，需要具體的數字才能決定。','c'],
['About six weeks.','大約六週。',1,'有數字很好，再加上理由會更有力。','d']]},
c:{p:['Could you be more specific? Why do you feel that way?','可以說得更具體嗎？你為什麼這樣想？'],o:[
["Sure. Testing takes six weeks, so a May launch would leave no time to fix problems.",'好的。測試要六週，所以五月上市就沒有時間修正問題。',2,'說明原因和結果，讓大家看到風險在哪裡。','d'],
['I just feel it.','我就是這麼覺得。',0,'在會議上，感覺不足以當作理由。','f'],
['Because testing is slow.','因為測試很慢。',1,'有理由，但聽起來像在抱怨測試團隊。換成需要的時間比較中性。','d']]},
d:{p:['But our competitor is launching in May. What do you suggest?','可是競爭對手五月就要上市了。你有什麼建議？'],o:[
['What if we release a trial version to key customers in May and do the full launch in June?','如果五月先給重要客戶試用版，六月再正式上市呢？',2,'What if …? 提出折衷方案，同時照顧到兩邊的需求。','e'],
["Let's forget about the competitor.",'別管競爭對手了。',0,'忽略主管最在意的問題，他很難同意你。','f'],
['We should wait until June.','我們應該等到六月。',1,'立場清楚，但沒有回應競爭對手的問題。','e']]},
e:{p:['Interesting. Can you put that in a short proposal by Wednesday?','有意思。你可以在星期三以前寫成簡短的提案嗎？'],o:[
["Certainly. I'll include a schedule and the risks, and send it to everyone.",'沒問題。我會列出時程和風險，寄給大家。',2,'答應並說明會包含什麼，展現你有想法、能負責。','g'],
['OK, I will try.','好，我試試看。',1,'I will try 聽起來不太有把握。可以做到就說 Certainly 或 Sure。','g'],
["That's not my job.",'那不是我的工作。',0,'提出意見後不願意跟進，會影響別人對你的信任。','f']]},
f:{end:['會議維持原案','你的擔心有道理，但沒有說服大家。下次準備好數字和替代方案。'],g:0},
g:{end:['你的建議被採納','你提出數據和折衷方案，主管請你寫成正式提案。'],g:2}}},
{l:5,t:'和教授討論延期',s:'你的研究資料出了問題，報告可能趕不上期限。',v:0,n:{
a:{p:["Come in. You said you wanted to discuss your paper?",'請進。你說想討論你的報告？'],o:[
["Yes, thank you for seeing me. I've run into a problem with my data, and I'd like your advice.",'是的，謝謝您撥空。我的資料遇到問題，想請教您的意見。',2,'先感謝，再簡述問題。說「想請教意見」比一開口就要求延期好。','b'],
['I need more time.','我需要更多時間。',1,'重點明確，但沒有背景說明，教授會覺得突然。','c'],
['The deadline is unreasonable.','這個期限不合理。',0,'把責任推給期限，會讓教授不想幫忙。','c']]},
b:{p:["I'm sorry to hear that. What happened?",'真遺憾。發生什麼事了？'],o:[
["A third of the survey responses were incomplete, so I have to collect them again.",'三分之一的問卷沒有填完整，所以我必須重新收集。',2,'具體說明問題的程度和需要做的事。','d'],
['Something went wrong with the survey.','問卷出了一些問題。',1,'太模糊，教授還得繼續追問，才知道嚴不嚴重。','d'],
["It's a long story.",'說來話長。',0,'聽起來像在迴避，教授可能以為你沒有準備。','c']]},
c:{p:["I'll need a better explanation than that. What have you completed so far?",'你得說得更清楚。目前完成了哪些部分？'],o:[
["I've finished the literature review and the method section. The delay is in the survey, because some responses were incomplete.",'文獻回顧和研究方法已經完成。延誤的是問卷，因為有些回覆不完整。',2,'先說已經完成的部分，證明你有在努力，再說明卡住的地方。','d'],
['Not much, to be honest.','老實說，不多。',0,'誠實很好，但至少要說明接下來的計畫。','f'],
['Two sections.','兩個部分。',1,'回答了問題，但說出是哪兩個部分會更有說服力。','d']]},
d:{p:['I see. How much longer do you need?','我了解了。你還需要多久？'],o:[
['It will take about ten days to collect the data again. If you could extend the deadline by two weeks, I would have time to analyze it properly.','重新收集資料大約要十天。如果您能延長兩週，我就有時間好好分析。',2,'說出需要的時間，再用 If you could …, I would … 委婉提出具體要求。','e'],
['Maybe two weeks, maybe a month.','也許兩週，也許一個月。',0,'範圍太大，教授無法判斷，也會懷疑你的計畫。','f'],
['Ten days.','十天。',1,'回答清楚，但可以趁這個機會提出你的要求。','e']]},
e:{p:['I can give you ten days, but not two weeks. Could you work with a smaller sample?','我可以給你十天，但不能兩週。你能不能用比較小的樣本？'],o:[
["I think so. I'd explain the smaller sample as a limitation in the discussion section.",'我想可以。我會在討論的部分說明樣本較小是研究限制。',2,'接受條件，並主動說明如何處理學術上的影響。','g'],
['Fine.','好吧。',1,"Fine 單獨使用，聽起來可能不太情願。可以說 That would be fine, thank you.",'g'],
["But that won't be perfect.",'可是那樣就不完美了。',0,'教授已經讓步，這樣說像是不接受。可以問怎麼把影響降到最低。','f']]},
f:{end:['教授請你先整理好再來','沒有具體的計畫，很難談延期。先準備：完成了什麼、卡在哪裡、需要幾天。'],g:0},
g:{end:['取得延期','教授同意給你十天，也對你的規劃有信心。'],g:2}}},
{l:5,t:'薪資協商',s:'你收到錄取通知，但薪水比預期低。人資主管打來確認。',v:1,n:{
a:{p:["We're delighted to offer you the position. Have you had a chance to review the offer?",'我們很高興能錄取您。您看過條件了嗎？'],o:[
["Yes, thank you. I'm excited about the role. I do have a question about the salary.",'看過了，謝謝。我對這個職位很期待，不過我對薪資有個問題。',2,'先表達興趣，再提出問題。對方會知道你是真的想加入。','b'],
['The salary is too low.','薪水太低了。',0,'一開始就否定，容易讓對方採取防備的態度。','c'],
['Yes, I have.','有，我看過了。',1,'回答了問題，但錯過主動談薪資的時機。','c']]},
b:{p:['Of course. What did you have in mind?','當然，您的期望是多少？'],o:[
["Based on my eight years of experience and market rates, I was hoping for something closer to 75,000.",'以我八年的經驗和市場行情，我希望能接近七萬五。',2,'提出依據，再用 I was hoping for 委婉說出具體數字。','d'],
['As much as possible.','越多越好。',0,'沒有數字就無法協商，也顯得沒有準備。','c'],
['75,000.','七萬五。',1,'數字明確，但沒有理由支持，對方較難向上爭取。','d']]},
c:{p:["I see. Could you tell me what you were expecting, and why?",'我了解。可以告訴我您的期望和原因嗎？'],o:[
["I was expecting around 75,000, given my experience leading two similar projects.",'考量我帶過兩個類似的專案，我的期望是七萬五左右。',2,'given 在這裡是「考量到」，後面接支持你要求的事實。','d'],
['I have a lot of bills to pay.','我有很多帳單要付。',0,'協商要談你能帶來的價值，不是個人的開銷。','f'],
['Other companies pay more.','其他公司給得更多。',1,'有參考的依據，但聽起來像在威脅。換成 market rates 比較中性。','d']]},
d:{p:["Our budget for this role is limited. The most I can offer right now is 70,000.",'這個職位的預算有限，我目前最多只能給七萬。'],o:[
["I appreciate that. Would you be open to a salary review after six months?",'謝謝您。六個月後能否重新檢視薪資呢？',2,'基本薪資談不動時，改談檢視時間、假期或獎金。Would you be open to …? 很委婉。','e'],
["Then I'm not interested.",'那我沒興趣。',0,'還有其他可以談的條件，不必馬上結束。','f'],
["All right, I'll take it.",'好，我接受。',1,'可以接受，但先問有沒有其他彈性，也不會失禮。','g']]},
e:{p:['That seems reasonable. I can put it in the contract.','聽起來合理，我可以寫進合約。'],o:[
["That would be great. I look forward to receiving the updated contract.",'太好了，我期待收到更新後的合約。',2,'確認下一步。look forward to 後面接名詞或動名詞。','g'],
['Are you sure?','你確定嗎？',0,'對方已經答應寫進合約，這樣問像在懷疑他。','g'],
['OK, thanks.','好，謝謝。',1,'可以，但正式場合可以再確認下一步。','g']]},
f:{end:['協商沒有結果','對方說會再聯絡。協商時，帶著數字、理由和替代條件，成功的機會比較大。'],g:0},
g:{end:['談成了','你保持專業的語氣，也談到了可以接受的條件。'],g:2}}}
];
