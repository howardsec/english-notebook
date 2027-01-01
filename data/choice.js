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
g:{end:['談成了','你保持專業的語氣，也談到了可以接受的條件。'],g:2}}},
{l:1,t:'在商店找東西',s:'你在商店想買牛奶，但是找不到。',v:1,n:{
a:{p:['Hello. Are you looking for something?','你好，你在找東西嗎？'],o:[
['Yes. Where is the milk, please?','對，請問牛奶在哪裡？',2,'Where is …? 是找東西最基本的問法，加上 please 更有禮貌。','b'],
['Milk.','牛奶。',1,'對方猜得到，但說 Where is the milk? 才是完整的問題。','c'],
['I am looking you.','我在看你。',0,"對方問你在找什麼。找東西要說 I'm looking for milk。",'c']]},
b:{p:["It's next to the eggs, over there.",'在雞蛋旁邊，那邊。'],o:[
['Next to the eggs. Thank you!','在雞蛋旁邊，謝謝！',2,'重複一次位置，可以確認自己沒聽錯。','d'],
['OK.','好。',1,'可以，但加上 Thank you 更有禮貌。','d'],
["I don't want eggs.",'我不要雞蛋。',0,'對方是用雞蛋說明位置。next to 是「在……旁邊」。','e']]},
c:{p:['Do you want to buy milk?','你想買牛奶嗎？'],o:[
['Yes, I do. Where is it?','是的，它在哪裡？',2,'Do you …? 用 Yes, I do 回答，再問位置。','b'],
['Yes, I am.','是，我是。',1,'對方聽得懂，但 Do you 開頭的問題要用 I do 回答。','b'],
['No, I want.','不，我要。',0,'前後矛盾，也少了要買的東西。可以說 Yes, I want to buy milk。','e']]},
d:{p:["You're welcome. Do you need a bag?",'不客氣。你需要袋子嗎？'],o:[
['No, thank you. I have one.','不用，謝謝，我有帶。',2,'拒絕時說 No, thank you，再說明原因，很自然。','g'],
['No need.','不需要。',1,'聽得懂，但比較像中文直接翻譯。說 No, thank you 就好。','g'],
['I am a bag.','我是一個袋子。',0,'I am 是「我是」。需要袋子要說 Yes, please。','f']]},
e:{p:["Sorry? The milk is over there. I'll show you.",'不好意思？牛奶在那邊，我帶你去。'],o:[
["Thank you. You're very kind.",'謝謝，你人真好。',2,'別人特別幫忙時，You are very kind 是很好的回應。','d'],
['Yes, go.','對，去。',0,'聽起來像在命令對方。說 Thank you 就可以了。','f'],
['Thanks.','謝了。',1,'簡短但沒問題。','d']]},
f:{end:['買到了，但有點混亂','你買到了牛奶，不過店員一直看起來很困惑。下次試試 Where is …, please?'],g:1},
g:{end:['順利買到牛奶','店員笑著說：See you next time!'],g:2}}},
{l:1,t:'約朋友看電影',s:'星期五放學後，你想約朋友 Mia 週六去看電影。',v:0,n:{
a:{p:["Hi! It's Friday! Do you have any plans for tomorrow?",'嗨！星期五了！你明天有什麼計畫嗎？'],o:[
["I want to see a movie. Do you want to come?",'我想去看電影，你要一起來嗎？',2,'先說自己的計畫，再用 Do you want to …? 邀請對方。','b'],
['I see a movie.','我看電影。',1,'聽得懂，但說計畫要用 I want to 或 I am going to，也沒有邀請對方。','c'],
['Yes, tomorrow is Saturday.','對，明天是星期六。',0,'對方問你的計畫，不是問星期幾。','c']]},
b:{p:['That sounds fun! What time does it start?','聽起來很好玩！幾點開始？'],o:[
['It starts at two in the afternoon.','下午兩點開始。',2,'時間用 at，再加上 in the afternoon 說明是下午。','d'],
['Two.','兩點。',1,'可以，但說 At two o\'clock 更清楚。','d'],
['It is two hours.','有兩個小時。',0,'What time 是問幾點，How long 才是問多久。','e']]},
c:{p:['Oh, are you going to a movie tomorrow?','喔，你明天要去看電影嗎？'],o:[
['Yes, I am. Come with me!','對，跟我一起去吧！',2,'Are you …? 用 Yes, I am 回答，再提出邀請。','b'],
['Yes, I do.','是的。',1,'Are you 開頭的問題，要用 I am 回答。','b'],
['No, I go yesterday.','不，我去昨天。',0,'yesterday 要用過去式 went，而且對方問的是明天。','f']]},
d:{p:['Great! Where should we meet?','太好了！我們在哪裡碰面？'],o:[
["Let's meet at the bus stop at one thirty.",'我們一點半在公車站碰面吧。',2,"Let's 後面用原形動詞。地點和時間都說清楚，就不會走失。",'g'],
['Bus stop.','公車站。',1,'地點有了，但沒說幾點碰面。','g'],
['I meet you yesterday.','我昨天遇見你。',0,"約時間要說 Let's meet at …。",'f']]},
e:{p:['Two hours? OK, but when does it start?','兩小時？好，但是幾點開始？'],o:[
["Oh, sorry. It starts at two o'clock.",'喔，抱歉，兩點開始。',2,'弄錯了就說聲 sorry，再重新回答。','d'],
['Start at two.','兩點開始。',1,'對方聽得懂，但句子少了主詞 it。','d'],
['Yes, it does.','是的，它會。',0,'對方問 when，要回答時間。','f']]},
f:{end:['沒有約成','Mia 說：Maybe next time! 約人時，把「做什麼、幾點、在哪裡」說清楚就好。'],g:0},
g:{end:['約好了','Mia 說：See you tomorrow! 你們約好明天一起看電影。'],g:2}}},
{l:1,t:'身體不舒服',s:'上課時你肚子痛，老師走過來關心你。',v:0,n:{
a:{p:["You don't look well. Are you OK?",'你看起來不太舒服，還好嗎？'],o:[
['No, I have a stomachache.','不太好，我肚子痛。',2,'身體不舒服用 I have a + 症狀，例如 stomachache、headache、fever。','b'],
['My stomach is not good.','我的肚子不好。',1,'老師聽得懂，但說 I have a stomachache 才自然。','b'],
["I'm fine, thank you. And you?",'我很好，謝謝，你呢？',0,'你其實不舒服，不用照課本回答。直接說出哪裡不舒服。','c']]},
b:{p:["I'm sorry to hear that. When did it start?",'真可憐。什麼時候開始的？'],o:[
['It started this morning.','今天早上開始的。',2,'問 When did …? 要用過去式 started 回答。','d'],
['This morning.','今天早上。',1,'回答正確，說完整的句子更好。','d'],
['I start at school.','我在學校開始。',0,'對方問的是時間，不是地點。','c']]},
c:{p:['Hmm. Tell me, where does it hurt?','嗯，告訴我，哪裡痛？'],o:[
['It hurts here. My stomach hurts.','這裡痛，我肚子痛。',2,'hurt 是「痛」，主詞可以是身體部位。','d'],
['Here.','這裡。',1,'可以一邊用手指，不過說出部位更清楚。','d'],
['I hurt you.','我弄傷你。',0,'意思變成你傷到老師。要說 My stomach hurts。','f']]},
d:{p:['OK. Do you want to go to the nurse or call your mom?','好。你想去找護理師，還是打電話給媽媽？'],o:[
['Can I go to the nurse, please?','我可以去找護理師嗎？',2,'Can I …, please? 是請求允許的好說法。','e'],
['Nurse.','護理師。',1,'有選擇，但太短。','e'],
['Yes, I do.','是，我要。',0,'A or B 的問題，要選一個回答。','f']]},
e:{p:["Sure. I'll go with you. Can you walk?",'當然，我陪你去。你可以走嗎？'],o:[
['Yes, I can. Thank you, teacher.','可以，謝謝老師。',2,'Can you …? 用 Yes, I can 回答，再說謝謝。','g'],
['I walk every day.','我每天走路。',0,'對方問的是現在能不能走，不是問習慣。','f'],
['Yes.','可以。',1,'可以，加上 Thank you 更有禮貌。','g']]},
f:{end:['老師還是不太確定','老師請護理師來教室看你。記住 I have a stomachache，就能很快說清楚。'],g:1},
g:{end:['得到照顧','你在保健室休息了一會兒，感覺好多了。'],g:2}}},
{l:2,t:'換一件襯衫',s:'昨天買的襯衫太小，你回到店裡想換大一號。',v:0,n:{
a:{p:['Good afternoon. How can I help you?','午安，需要什麼服務嗎？'],o:[
["Hi. I bought this shirt yesterday, but it's too small. Could I exchange it?",'你好，我昨天買了這件襯衫，但太小了。可以換嗎？',2,'說明何時買、有什麼問題、想怎麼處理，店員馬上就能幫忙。','b'],
['This shirt is small.','這件襯衫很小。',1,'說出了問題，但沒說你想要換貨還是退錢。','c'],
['I want to change my clothes.','我想換衣服。',0,'change my clothes 是「換穿衣服」。換貨要說 exchange。','c']]},
b:{p:['No problem. Do you have the receipt?','沒問題，您有收據嗎？'],o:[
['Yes, here it is.','有，在這裡。',2,'拿出單一物品時說 Here it is。','d'],
["I'm afraid I lost it, but I paid by credit card.",'我可能弄丟了，不過我是刷卡付款的。',1,'沒有收據時，提供其他證明是好方法。有帶的話，直接說 Here it is。','e'],
['What is receipt?','什麼是收據？',0,'receipt 是收據，p 不發音。沒聽懂可以說 Sorry, what do you mean by that?','e']]},
c:{p:['I see. Would you like a refund or a different size?','了解。您想要退錢，還是換尺寸？'],o:[
["I'd like a larger size, please.",'我想要大一點的尺寸，謝謝。',2,"I'd like 比 I want 客氣，larger 是 large 的比較級。",'b'],
['Bigger.','大一點。',1,'對方聽得懂，但說成完整的句子比較有禮貌。','b'],
['Yes, please.','好，謝謝。',0,'對方給了兩個選擇，要說出你要哪一個。','f']]},
d:{p:["Thank you. I'm sorry, we don't have a large in blue. Would white be OK?",'謝謝。抱歉，藍色沒有大號了，白色可以嗎？'],o:[
['White is fine. Can I try it on first?','白色可以。我能先試穿嗎？',2,'try it on 是「試穿」，代名詞 it 要放在中間。','g'],
['OK, white.','好，白色。',1,'可以，不過先試穿比較保險。','g'],
['Why you have no blue?','你為什麼沒有藍色？',0,'語氣像在責怪，文法也少了助動詞 do。可以問 When will you have it in blue?','f']]},
e:{p:["That's all right. I can look it up. What's your phone number?",'沒關係，我可以查。您的電話號碼是？'],o:[
["It's 0912-345-678. Thanks for checking.",'是 0912-345-678，謝謝你幫忙查。',2,'提供資料，再謝謝對方幫忙。','d'],
['Why?','為什麼？',0,'對方想幫你查購買紀錄。不想給的話，可以問 Is there another way to check?','f'],
['0912-345-678.','0912-345-678。',1,'回答清楚，加上一句謝謝會更好。','d']]},
f:{end:['沒有換成','店員請你想清楚再過來。換貨時，先說 I\'d like to exchange this 就對了。'],g:0},
g:{end:['換到合身的襯衫','新襯衫很合身，店員也祝你有美好的一天。'],g:2}}},
{l:2,t:'飯店入住',s:'你到了飯店櫃台，準備辦理入住。',v:1,n:{
a:{p:['Good evening. Welcome to the Harbor Hotel.','晚安，歡迎光臨海港飯店。'],o:[
['Good evening. I have a reservation under the name Lin.','晚安，我有訂房，登記的姓是林。',2,'under the name … 是「用……的名字訂的」，櫃台最需要這個資訊。','b'],
['I want to check in.','我要入住。',1,'目的清楚，但加上訂房的名字會更快。','c'],
['I am a room.','我是一個房間。',0,'要說 I have a reservation（我有訂房）。','c']]},
b:{p:["Thank you. I have two nights, in a room with one large bed. Is that correct?",'謝謝。這裡登記的是兩晚，一張大床的房間，對嗎？'],o:[
['Two nights is right, but I booked a room with two beds.','兩晚沒錯，但我訂的是兩張床的房間。',2,'先確認對的部分，再指出不對的地方，清楚又有禮貌。','d'],
['No! Wrong room!','不對！房間錯了！',0,'語氣太衝，也沒說正確的是什麼。','e'],
['Two beds.','兩張床。',1,'指出了重點，但說成完整的句子，對方比較不會誤會。','d']]},
c:{p:['Certainly. May I have your name, please?','沒問題，請問您的大名？'],o:[
["It's Lin. L-I-N.",'我姓林，L-I-N。',2,'把名字拼出來，可以避免打錯。','b'],
['Lin.','林。',1,'可以，但拼出來更保險。','b'],
['Yes, you may.','是，你可以。',0,'May I have your name? 是在問你的名字，直接回答名字就好。','e']]},
d:{p:["I'm sorry about that. I can change it now. May I see your passport?",'非常抱歉，我現在就幫您更改。可以看一下您的護照嗎？'],o:[
['Sure, here you are. What time is breakfast?','當然，給您。早餐是幾點？',2,'遞東西時說 Here you are，順便問需要的資訊。','g'],
['Here.','這裡。',1,'聽得懂，但 Here you are 比較客氣。','g'],
["I don't see my passport.",'我沒看見我的護照。',0,'對方是想看你的護照。沒帶在身上可以說 I left it in my bag. One moment, please.','f']]},
e:{p:["I'm sorry. Could you tell me what you booked?",'抱歉，可以告訴我您訂的是什麼嗎？'],o:[
['I booked a room with two beds for two nights.','我訂了兩晚、兩張床的房間。',2,'用過去式 booked，把床數和天數都說清楚。','d'],
['Check your computer.','去看你的電腦。',0,'像在命令對方。可以說 Could you check again, please?','f'],
['Two beds, two nights.','兩張床，兩晚。',1,'資訊完整，只是比較簡短。','d']]},
f:{end:['等了很久才入住','櫃台花了一些時間確認資料。先說名字和訂房內容，就會快很多。'],g:1},
g:{end:['順利入住','櫃台給了你房卡，說早餐從七點開始。'],g:2}}},
{l:2,t:'打電話預約看診',s:'你感冒了，打電話到診所預約。',v:0,n:{
a:{p:['Good morning, Green Clinic. How can I help you?','早安，綠地診所，需要什麼服務嗎？'],o:[
["Good morning. I'd like to make an appointment with a doctor.",'早安，我想預約看醫生。',2,'make an appointment 是「預約」，看醫生、剪頭髮都可以用。','b'],
['I want to see doctor today.','我今天想看醫生。',1,'意思清楚，但 doctor 前面要加 a 或 the。','b'],
['I have a date with a doctor.','我和醫生有約會。',0,'date 通常指約會。看診要說 appointment。','c']]},
b:{p:["Sure. What's the problem?",'好的，您哪裡不舒服？'],o:[
["I've had a fever and a sore throat since yesterday.",'我從昨天開始發燒、喉嚨痛。',2,"從過去持續到現在，用 I've had … since …。",'d'],
['I have a fever.','我發燒。',1,'正確，再說明開始的時間會更有幫助。','d'],
['No problem.','沒問題。',0,"What's the problem? 在這裡是問症狀，不是問有沒有問題。",'c']]},
c:{p:["Sorry, I didn't understand. Are you sick?",'抱歉，我沒聽懂。您生病了嗎？'],o:[
['Yes. I have a fever, and I need to see a doctor.','對，我發燒，需要看醫生。',2,'說出症狀和需求，對方就知道怎麼幫你。','d'],
['Yes, sick.','對，生病。',1,'對方聽得懂，但沒有說症狀。','d'],
['Yes, you are sick.','對，你生病了。',0,'主詞說反了，要說 I am sick。','f']]},
d:{p:['We have openings at eleven this morning or four this afternoon.','今天早上十一點和下午四點有空。'],o:[
["Eleven works for me. Should I bring anything?",'十一點可以。我需要帶什麼嗎？',2,'… works for me 是「這時間我可以」，很常用。','e'],
['Eleven.','十一點。',1,'可以，不過有點簡短。','e'],
['Both are good. You choose.','兩個都好，你選。',0,'對方無法替你決定。選一個時間說出來就好。','f']]},
e:{p:['Just your health insurance card. May I have your name?','帶健保卡就好。請問您的大名？'],o:[
["It's Chen Yi-Ting. I'll be there at eleven. Thank you.",'我叫陳怡婷，我十一點會到，謝謝。',2,'重複一次時間，雙方都不會記錯。','g'],
['My name is at eleven.','我的名字是十一點。',0,'把兩件事混在一起了。先說名字，再說時間。','f'],
['Chen Yi-Ting.','陳怡婷。',1,'回答了問題，可以再確認一次時間。','g']]},
f:{end:['預約沒有完成','對方請你晚點再打來。先準備好症狀、方便的時間和名字。'],g:0},
g:{end:['預約成功','你準時到診所，很快就看到醫生了。'],g:2}}},
{l:3,t:'班機取消改搭',s:'你要轉機去大阪，但班機臨時取消，你走到航空公司櫃台。',v:0,n:{
a:{p:["Hello. I'm sorry, but flight 208 has been canceled. How can I help?",'您好，很抱歉，208 號班機取消了。我能怎麼幫您？'],o:[
['I was supposed to be on that flight. Could you put me on the next one to Osaka?','我原本要搭那班飛機。可以幫我改到下一班去大阪的嗎？',2,'be supposed to 是「本來應該」。說明情況後，直接提出你要的安排。','b'],
['My flight is canceled. What now?','我的班機取消了，現在怎麼辦？',1,'情緒可以理解，但說出你想要的安排會更快。','c'],
['This is your fault!','這是你的錯！',0,'取消班機通常不是櫃台人員能決定的，責怪對方無法解決問題。','c']]},
b:{p:['The next flight is full, but there are seats on one that leaves at 9 p.m.','下一班客滿了，不過晚上九點那班還有位子。'],o:[
["I have a meeting tomorrow morning, so 9 p.m. would work. Is there an extra charge?",'我明天早上要開會，所以九點可以。需要加錢嗎？',2,'說明你的限制，並確認費用，避免之後有問題。','d'],
['Fine, 9 p.m.','好，九點。',1,'可以，不過最好先問有沒有額外的費用。','d'],
["I don't care. I need to go now.",'我不管，我現在就要走。',0,"I don't care 很不禮貌。可以問 Are there any other options?",'e']]},
c:{p:["I understand this is frustrating. Where are you flying to, and when do you need to arrive?",'我了解這很令人沮喪。您要飛去哪裡？什麼時候需要抵達？'],o:[
["I'm going to Osaka, and I need to be there by tomorrow morning.",'我要去大阪，明天早上以前必須到。',2,'by tomorrow morning 表示期限，對方就能找適合的班次。','b'],
['Osaka. As soon as possible.','大阪，越快越好。',1,'目的地清楚，但說出確切的期限更有幫助。','b'],
['Just fix it.','快處理就對了。',0,'沒有提供資訊，對方無法幫你安排。','f']]},
d:{p:['There is no extra charge. Would you like a meal voucher while you wait?','不需要加錢。等候時要不要給您一張餐券？'],o:[
['Yes, please. Will my luggage be transferred automatically?','好，謝謝。我的行李會自動轉過去嗎？',2,'改班機時，記得確認行李。will be transferred 是未來的被動。','g'],
['Yes, thanks.','好，謝謝。',1,'有禮貌，不過別忘了問行李。','g'],
['Is that all?','就這樣？',0,'聽起來像是嫌不夠。想要更多協助可以問 Is there a lounge I could use?','f']]},
e:{p:["I'm afraid there is nothing earlier. Shall I book the 9 p.m. flight for you?",'恐怕沒有更早的班次了。要幫您訂九點那班嗎？'],o:[
["Yes, please. I'm sorry, it's been a long day.",'好，麻煩你。抱歉，今天真的很累。',2,'語氣不好時，簡單道歉並說明，可以緩和氣氛。','d'],
['If there is no other choice.','如果沒有別的選擇的話。',1,'對方聽得懂，但語氣有點勉強。','d'],
['No. I want to talk to someone else.','不要，我要找別人談。',0,'已經沒有更早的班次，換人也一樣，還可能錯過九點的位子。','f']]},
f:{end:['多花了很多時間','最後你排了很久的隊才改到隔天的班機。先說目的地和期限，會快很多。'],g:0},
g:{end:['改到當天晚上的班機','你拿到新的登機證和餐券，趕得上明天的會議。'],g:2}}},
{l:3,t:'和室友談噪音',s:'室友 Ryan 常常半夜開著喇叭打電動，你睡不好，想和他談一談。',v:1,n:{
a:{p:["Hey, what's up? You look tired.",'嘿，怎麼了？你看起來很累。'],o:[
["Do you have a minute? I'd like to talk about something.",'你有空嗎？我想談一件事。',2,'先問對方有沒有空，再開口談，比較不會讓人覺得被指責。','b'],
["I couldn't sleep last night.",'我昨晚睡不著。',1,'可以帶出話題，但對方不一定知道和他有關。','c'],
["You are so noisy!",'你好吵！',0,'一開口就批評，對方容易生氣。先用 I 開頭說明自己的感受。','d']]},
b:{p:['Sure. Is something wrong?','好啊，有什麼不對嗎？'],o:[
["I've been having trouble sleeping because I can hear your games at night.",'我最近睡不好，因為晚上聽得到你打電動的聲音。',2,'用 I 開頭說明影響，have trouble + V-ing 是「……有困難」。','e'],
['Your games are too loud.','你的遊戲太大聲了。',1,'直接說出問題，但聽起來像在指責。','d'],
['Nothing. Forget it.','沒事，算了。',0,'不說出來，問題就不會改變。','f']]},
c:{p:['Oh no. Was it too hot, or something else?','喔不，是太熱，還是別的原因？'],o:[
['Actually, it was the sound from your games. I have to get up early.','其實是你打電動的聲音，我得早起。',2,'Actually 可以溫和地帶出真正的原因，再說明為什麼對你很重要。','e'],
["It was you.",'是你。',0,'太直接，也沒說清楚是什麼事。','d'],
['It was a bit loud.','有點吵。',1,'暗示了問題，但對方可能不知道是自己造成的。','d']]},
d:{p:["Whoa, really? I didn't know you could hear it.",'哇，真的嗎？我不知道你聽得到。'],o:[
["I know you didn't mean to. Could we find a solution together?",'我知道你不是故意的。我們可以一起想辦法嗎？',2,"You didn't mean to 表示你理解對方，接著一起找解決方法。",'e'],
['Well, now you know.','嗯，現在你知道了。',1,'聽起來有點諷刺。','e'],
["Of course I can! Are you stupid?",'當然聽得到！你笨嗎？',0,'罵人只會讓對方不想配合。','f']]},
e:{p:["I'm really sorry. I usually play after work. What should I do?",'真的很抱歉，我通常下班後才玩。我該怎麼做？'],o:[
['Would you mind using headphones after eleven?','十一點以後可以麻煩你戴耳機嗎？',2,'Would you mind + V-ing? 很客氣，也提出具體、做得到的辦法。','g'],
["Don't play games anymore.",'不要再打電動了。',0,'要求太多，對方很難接受。提出折衷的辦法比較好。','f'],
['Please be quiet at night.','晚上請安靜。',1,'要求合理，但說出時間和做法會更清楚。','g']]},
f:{end:['氣氛變得尷尬','問題沒有解決，你們好幾天沒說話。用 I 開頭說明感受，再提出具體的辦法，通常比較有效。'],g:0},
g:{end:['找到折衷的辦法','Ryan 說：No problem at all. 從那天起，你終於能睡好覺了。'],g:2}}},
{l:3,t:'咖啡店兼職面試',s:'你應徵咖啡店的兼職，店長正在面試你。',v:0,n:{
a:{p:['Thanks for coming in. So, why do you want to work here?','謝謝你過來。你為什麼想在這裡工作？'],o:[
["I enjoy talking to people, and I'd like to learn how to make good coffee.",'我喜歡和人聊天，也想學怎麼煮好咖啡。',2,'說出個人特質和想學的東西，都和這份工作有關。','b'],
['I need money.','我需要錢。',0,'也許是實話，但店長想知道的是你為什麼適合這裡。','c'],
['I like coffee.','我喜歡咖啡。',1,'有關係，但多說一點自己能做什麼會更好。','b']]},
b:{p:['Good. Have you ever worked with customers before?','很好。你以前有接觸客人的經驗嗎？'],o:[
["Not in a café, but I helped at my aunt's shop for two summers, so I'm used to serving customers.",'沒有在咖啡店做過，不過我在阿姨的店幫忙過兩個暑假，所以習慣招呼客人。',2,'沒有直接的經驗時，說出相關的經驗，並說明學到什麼。','d'],
['No, never.','沒有，從來沒有。',1,'誠實，但可以補充其他相關的經驗，或說你學得很快。','d'],
['Yes, I am a customer.','有，我是客人。',0,'對方問的是服務客人的經驗，不是你當客人的經驗。','c']]},
c:{p:['I see. What are you good at, then?','我了解了。那你擅長什麼？'],o:[
["I'm good at remembering things, and I stay calm when it gets busy.",'我記性很好，忙的時候也能保持冷靜。',2,'be good at + V-ing。選和工作有關的優點來說。','d'],
['I am good at sleeping.','我很會睡覺。',0,'開玩笑的時機不對，會讓人覺得你不認真。','f'],
["I'm hard-working.",'我很勤勞。',1,'是優點，但加上例子才有說服力。','d']]},
d:{p:['Our weekends are very busy. Could you work on Saturdays?','我們週末很忙，你星期六可以上班嗎？'],o:[
["Yes, I'm free all day on Saturdays. I have class on Sunday mornings, though.",'可以，我星期六整天都有空。不過星期天早上我有課。',2,'清楚說出可以和不可以的時間。though 放在句尾是「不過」。','e'],
['Maybe.','也許。',0,'店長需要排班，回答要明確。不確定的話，說出什麼時候能確認。','f'],
['Yes, I can.','可以。',1,'正確。順便說明其他時間能不能上班會更好。','e']]},
e:{p:['Perfect. Do you have any questions for me?','太好了。你有問題想問我嗎？'],o:[
['Yes. Will there be training for new staff?','有，新進員工會有訓練嗎？',2,'問訓練或工作內容，表示你真的有興趣。','g'],
['How long is the break?','休息多久？',1,'可以問，但第一個就問休息時間，印象比較普通。','g'],
['No. Can I go now?','沒有，我可以走了嗎？',0,'聽起來很急著離開。沒有問題可以說 No, you have covered everything. Thank you.','f']]},
f:{end:['沒有收到通知','店長說會再聯絡，但一直沒有消息。面試前先準備：為什麼想來、有什麼經驗、哪些時間可以上班。'],g:0},
g:{end:['錄取了','店長說：Can you start next Saturday? 你得到了這份工作。'],g:2}}},
{l:4,t:'臨時更改會議時間',s:'你和客戶約好星期四開會，但主管臨時要出差，你打電話給客戶改時間。',v:1,n:{
a:{p:['Good morning, this is David Park.','早安，我是 David Park。'],o:[
["Good morning, Mr. Park. This is Jamie Wu from Sunrise Design. I'm calling about our meeting on Thursday.",'朴先生早安，我是日昇設計的吳家明，想談一下星期四的會議。',2,'先說姓名、公司和來電目的，是商務電話的標準開場。','b'],
["Hi, it's me. About Thursday…",'嗨，是我，關於星期四……',0,'對方不一定認得你的聲音。商務電話一定要先報上姓名和公司。','c'],
['Hello, I want to change the meeting.','你好，我想改會議時間。',1,'目的清楚，但沒有說你是誰，語氣也比較直接。','c']]},
b:{p:['Yes, of course. Is everything still on schedule?','當然記得，一切都照原定計畫嗎？'],o:[
["I'm afraid something has come up. Would it be possible to move the meeting to next week?",'不好意思，臨時有事。會議能不能改到下週？',2,"I'm afraid 引出壞消息，Would it be possible to …? 是很客氣的請求。",'d'],
["My boss can't come.",'我老闆不能來。',1,'說明了原因，但要接著提出新的時間。','d'],
['No. We cancel it.','沒有，我們取消。',0,'是改期，不是取消。用字不精確會讓客戶誤會。','e']]},
c:{p:["Sorry, who's calling, please?",'不好意思，請問您是哪位？'],o:[
["I apologize. This is Jamie Wu from Sunrise Design, regarding Thursday's meeting.",'抱歉，我是日昇設計的吳家明，想談星期四的會議。',2,'regarding 是「關於」，比 about 更正式。','b'],
['Jamie.','家明。',1,'有名字，但沒有公司，對方可能還是想不起來。','b'],
["You don't remember me?",'你不記得我了嗎？',0,'會讓對方尷尬。直接再介紹一次就好。','f']]},
d:{p:['I see. My schedule is quite tight next week. What did you have in mind?','了解。我下週行程很滿，您想約什麼時候？'],o:[
['Would either Tuesday morning or Wednesday afternoon suit you?','星期二早上或星期三下午，哪個時間您方便？',2,'給兩個明確的選項，對方最容易決定。suit 是「適合」。','g'],
['Any time is fine.','什麼時候都可以。',1,'很有彈性，但把安排的工作丟給對方了。提出兩個時段會更好。','g'],
['You decide. Just tell me.','你決定，告訴我就好。',0,'是你要改期，應該由你提出時間，而且語氣太隨便。','f']]},
e:{p:["Cancel? I've already prepared the documents.",'取消？我文件都準備好了。'],o:[
["I'm sorry, I didn't make that clear. We'd only like to postpone it to next week.",'抱歉，我沒說清楚。我們只是想延到下週。',2,'承認自己沒說清楚，再更正。postpone 是「延後」。','d'],
["No, not cancel. Change.",'不，不是取消，是更改。',1,'更正了，但太簡短，也沒有道歉。','d'],
['Then keep them for later.','那你就先留著。',0,'沒有顧慮到對方花的時間，會留下不好的印象。','f']]},
f:{end:['客戶不太高興','會議最後用 Email 改期，但客戶回得很冷淡。改期時記得：報上姓名、道歉、提出兩個新時段。'],g:0},
g:{end:['會議順利改期','客戶選了星期三下午，並請你寄新的會議邀請。'],g:2}}},
{l:4,t:'工作量太大',s:'你手上已經有三個專案，主管又要交給你新的工作。',v:0,n:{
a:{p:["I'd like you to take over the website project as well. Can you start today?",'我想請你也接手網站專案。今天可以開始嗎？'],o:[
["I'd be glad to help. Could we look at my current workload first?",'我很樂意幫忙。我們可以先看一下我目前的工作量嗎？',2,'先表達意願，再提出限制，不會讓人覺得你在推託。','b'],
["I'm already very busy.",'我已經很忙了。',1,'是事實，但沒有資訊，主管無法判斷要怎麼調整。','c'],
["That's not my job.",'那不是我的工作。',0,'這樣說會顯得不願意合作。','c']]},
b:{p:["Good idea. What are you working on right now?",'好主意。你現在手上有哪些工作？'],o:[
['Three projects. Two are due this Friday, and each needs about two more days.','三個專案，其中兩個這週五到期，各還需要大約兩天。',2,'用數量、期限和所需時間說明，主管一看就懂。','d'],
['A lot of things.','很多事。',0,'太籠統，主管還是不知道問題在哪裡。','e'],
['Three projects.','三個專案。',1,'有數字，但加上期限才看得出時間不夠。','d']]},
c:{p:['I understand, but this one is important. What is taking up your time?','我了解，但這個很重要。你的時間都花在哪裡？'],o:[
["I have three projects, and two of them are due on Friday. I'm worried about missing those deadlines.",'我有三個專案，兩個星期五到期。我擔心會趕不上。',2,'用事實說明，並指出對公司的影響：可能趕不上期限。','d'],
['Reports, mostly.','大部分是報告。',1,'回答了，但說出數量和期限更有說服力。','d'],
['Everything takes time.','什麼事都要花時間。',0,'像在抱怨，沒有提供資訊。','f']]},
d:{p:['I see the problem. What do you suggest?','我了解問題了。你有什麼建議？'],o:[
['If I could start on the website next Monday, I would be able to finish the other two on time.','如果網站能下週一再開始，另外兩個就能準時完成。',2,'提出具體的解決方案，而不只是說明困難。','g'],
['Maybe someone else can do it.','也許別人可以做。',1,'是一個選項，但說出誰有空、或你能分擔哪部分會更好。','g'],
["I don't know. You're the manager.",'我不知道，你才是主管。',0,'把問題丟回去，會讓主管覺得你不負責任。','f']]},
e:{p:['Could you be more specific? I need to plan the schedule.','可以說具體一點嗎？我要排時程。'],o:[
['Of course. I have three projects, and two are due this Friday.','當然。我有三個專案，兩個這週五到期。',2,'對方要具體資訊，就給數字和日期。','d'],
['I can send you a list later.','我晚點可以寄清單給你。',1,'可以，但主管現在就需要決定。','d'],
["It's hard to explain.",'很難解釋。',0,'談工作量之前，先把清單準備好。','f']]},
f:{end:['工作還是全部落在你身上','主管以為你只是心情不好。下次帶著清單、期限和建議去談。'],g:0},
g:{end:['重新排定優先順序','主管同意下週一再開始，也請一位同事先幫忙準備資料。'],g:2}}},
{l:4,t:'展覽攤位接待客戶',s:'你在商展顧攤位，一位訪客停下來看你們的省電燈具。',v:1,n:{
a:{p:['Hmm, these lights look interesting.','嗯，這些燈看起來很有意思。'],o:[
['Thank you. What kind of space are you looking to light?','謝謝。您想用在什麼樣的空間？',2,'先了解對方的需求，再介紹產品，比馬上推銷有效。','b'],
['They are very good. Please buy.','非常好，請買。',0,'太急著推銷，訪客通常會直接離開。','c'],
['Yes, they are our newest product.','對，這是我們最新的產品。',1,'介紹了產品，但還不知道對方需要什麼。','b']]},
b:{p:['We run a chain of twelve restaurants. Our electricity bills are getting higher.','我們經營十二家連鎖餐廳，電費越來越高。'],o:[
['I see. Restaurants that switched to our lights cut their lighting costs by about 40 percent.','了解。換成我們燈具的餐廳，照明費用大約省了四成。',2,'針對對方的問題，用同業的數字回應。','d'],
['Electricity is expensive everywhere.','到處電費都很貴。',0,'只是附和，沒有說明你能怎麼幫忙。','c'],
['Our lights can save energy.','我們的燈可以省電。',1,'方向正確，加上數字會更有說服力。','d']]},
c:{p:["I'm just looking around, thanks.",'我只是隨便看看，謝謝。'],o:[
["Of course, take your time. If lighting costs are a concern, I can show you a quick comparison.",'當然，慢慢看。如果您在意照明費用，我可以讓您看一份簡單的比較。',2,'給對方空間，同時留下一個有用的理由繼續談。','d'],
['OK.','好。',1,'有禮貌，但錯過了介紹的機會。','d'],
["But you haven't seen everything!",'可是你還沒看完！',0,'給對方壓力，反而會讓他離開。','f']]},
d:{p:['That sounds promising. How long do they last?','聽起來不錯。可以用多久？'],o:[
["About 50,000 hours, and they come with a five-year warranty.",'大約五萬小時，並附五年保固。',2,'具體的數字加上保固，能讓人放心。come with 是「附有」。','e'],
['A very long time.','非常久。',0,'沒有數字，聽起來不可靠。','f'],
['About 50,000 hours.','大約五萬小時。',1,'清楚，再提到保固會更好。','e']]},
e:{p:["I'd have to discuss this with my partner.",'我得和合夥人討論一下。'],o:[
["Certainly. May I send you a quote for twelve locations? I just need your email address.",'沒問題。我可以寄十二家店的報價給您嗎？只需要您的 Email。',2,'提出具體的下一步，並取得聯絡方式。','g'],
['OK, please come back later.','好，請晚點再回來。',1,'有禮貌，但展覽結束後就很難再聯絡到人了。','g'],
['You should decide today.','你應該今天決定。',0,'催促對方會破壞剛建立的信任。','f']]},
f:{end:['訪客離開了','對方拿了一張傳單就走了。記得先問需求，再用數字回答。'],g:0},
g:{end:['得到聯絡方式','對方留下名片，並請你下週寄報價。'],g:2}}},
{l:5,t:'主持意見分歧的會議',s:'你主持會議，兩個部門對預算的用途意見不同，氣氛有點緊張。',v:0,n:{
a:{p:["Frankly, spending more on advertising is a waste. We need engineers, not posters.",'坦白說，花更多錢打廣告是浪費。我們需要的是工程師，不是海報。'],o:[
["I can see why hiring is a priority for you. Before we compare the two, could marketing share the reasoning behind their request?",'我能理解招募對你們很重要。在比較之前，可以請行銷部說明提案的理由嗎？',2,'先肯定一方的考量，再邀請另一方發言，維持中立。','b'],
["Let's hear from marketing.",'我們聽聽行銷部的意見。',1,'有把發言權交給另一方，但先回應剛才的意見會更好。','b'],
["I agree. Advertising is useless.",'我同意，廣告沒用。',0,'主持人選邊站，另一方就很難再好好討論。','c']]},
b:{p:['Without advertising, no one will know the product exists. Our last campaign brought in 300 new clients.','沒有廣告，就沒有人知道產品存在。上次的活動帶來了三百個新客戶。'],o:[
["So both teams want growth; the disagreement is about what should come first. Is that a fair summary?",'所以兩個部門都想要成長，分歧在於先後順序。這樣說恰當嗎？',2,'找出共同的目標，把對立轉成順序的問題，並請大家確認。','d'],
["That's a good number.",'這個數字不錯。',1,'有回應，但沒有推動討論往前。','d'],
['Can you prove that number?','你能證明那個數字嗎？',0,'在這個時機質疑，會讓人覺得被針對。可以會後再請對方提供資料。','c']]},
c:{p:["With respect, I don't think we're being heard.",'恕我直言，我覺得我們的意見沒有被聽進去。'],o:[
["You're right, and I apologize. Please take two minutes to walk us through your concerns.",'你說得對，我很抱歉。請用兩分鐘說明你們的顧慮。',2,'承認疏失，並給出明確的發言時間。walk us through 是「帶我們了解」。','d'],
["Let's move on.",'我們繼續下一題。',0,'忽略對方的感受，衝突只會延後發生。','f'],
['OK, go ahead.','好，請說。',1,'給了發言的機會，但先承認對方的感受會更好。','d']]},
d:{p:['If we have to choose, what criteria are we using?','如果一定要選，我們用什麼標準？'],o:[
['I suggest two: the expected return within six months, and the risk of doing nothing. Does anyone object?','我建議兩項：六個月內的預期效益，以及不做的風險。有人反對嗎？',2,'提出客觀、可以衡量的標準，並徵求同意。','e'],
["Whatever is cheaper.",'哪個便宜選哪個。',0,'只看價格，沒有考慮效益，兩邊都不會服氣。','f'],
['What do you all think?','大家覺得呢？',1,'開放討論很好，但主持人先提出草案會更有效率。','e']]},
e:{p:["That seems fair. But we don't have those figures yet.",'聽起來很公平，但我們還沒有這些數字。'],o:[
["Then let's have each team submit its figures by Wednesday, and we'll decide on Thursday.",'那請兩個部門星期三以前提出數字，我們星期四決定。',2,'結論要有負責人、期限和下一步。','g'],
["Let's talk about it another time.",'我們改天再談。',0,'沒有期限和分工，下次會議又會回到原點。','f'],
['Please prepare them soon.','請盡快準備。',1,'方向正確，但 soon 太模糊，說出日期比較好。','g']]},
f:{end:['會議沒有結論','兩個部門會後都寫信向你抱怨。主持人的工作是保持中立、找出共同目標，並訂出下一步。'],g:0},
g:{end:['達成共識','兩個部門都同意用同樣的標準比較，星期四就能做決定。'],g:2}}},
{l:5,t:'研討會問答',s:'你剛在學術研討會發表完研究，台下的學者開始提問。',v:1,n:{
a:{p:["Thank you for an interesting talk. I wonder, though, whether your sample is large enough to support that conclusion.",'謝謝您精彩的發表。不過我想知道，您的樣本是否足以支持那個結論。'],o:[
["That's a fair point. With 80 participants, the findings should be treated as preliminary, and we are planning a larger study.",'您說得有道理。受試者只有八十人，所以結果應視為初步發現，我們正在規劃更大的研究。',2,'承認限制、說明該如何解讀，並提出後續計畫。','b'],
['Yes, it is large enough.','是的，夠大。',1,'直接回答了，但沒有提出理由。','c'],
["You obviously didn't listen to my talk.",'你顯然沒有在聽我的發表。',0,'攻擊提問的人，會讓全場對你的研究失去信任。','c']]},
b:{p:['I appreciate your honesty. Could the effect be explained by age rather than training?','謝謝您的坦白。這個效果會不會是年齡造成的，而不是訓練？'],o:[
['We controlled for age in the analysis, and the effect remained significant. I can show you the table.','我們在分析中控制了年齡，效果仍然顯著。我可以給您看表格。',2,'control for 是「控制變項」。用分析的結果回答，並主動提供證據。','e'],
["I don't think so.",'我不這麼認為。',1,'有立場，但學術討論需要理由。','d'],
['Age is not important.','年齡不重要。',0,'沒有證據就排除，聽起來太武斷。','d']]},
c:{p:["Perhaps I should rephrase. On what basis did you decide the sample size?",'或許我該換個說法。您是根據什麼決定樣本數的？'],o:[
["We based it on two earlier studies with similar designs, though I acknowledge that a larger sample would be more convincing.",'我們參考兩項設計相似的早期研究，不過我承認更大的樣本會更有說服力。',2,'說明依據，同時承認限制，顯得客觀。','b'],
['It was all we could get.','我們只找得到這麼多人。',1,'誠實，但也要說明這對結論有什麼影響。','b'],
['Everyone does it this way.','大家都這樣做。',0,'這不是理由。應該引用具體的研究。','f']]},
d:{p:["Did you test for that, or is it an assumption?",'您有檢驗過嗎？還是只是假設？'],o:[
["We did include age as a variable. Its influence was small, but I should have mentioned that in the talk.",'我們確實把年齡納入變項，影響很小，但我應該在發表時說明的。',2,'did + 原形動詞可以強調「確實有做」。補充資訊，也承認漏講了。','e'],
['We did test it.','我們有檢驗。',1,'回答了問題，但沒有說出結果。','e'],
["It's just common sense.",'這只是常識。',0,'在學術場合，常識不能當作證據。','f']]},
e:{p:["Thank you. And how might these results apply outside the laboratory?",'謝謝。那這些結果在實驗室以外可以怎麼應用？'],o:[
["I'd be cautious about generalizing at this stage, but they may be useful for designing short training programs.",'現階段我不敢說一定適用，但也許有助於設計短期的訓練課程。',2,'用 cautious、may 保留語氣，同時提出合理的應用。','g'],
['They will change education forever.','它們會永遠改變教育。',0,'說得太絕對，超出了資料能支持的範圍。','f'],
['They may be useful in schools.','也許在學校有用。',1,'有保留語氣，但可以說得更具體。','g']]},
f:{end:['提問的人沒有被說服','主持人宣布時間到了。回答質疑時，先承認限制，再用資料說明，最後才談應用。'],g:0},
g:{end:['贏得尊重','會後有兩位學者來找你交換名片，想一起做後續的研究。'],g:2}}},
{l:5,t:'協商合約條款',s:'你代表公司和供應商談年度合約，對方希望縮短付款期限。',v:0,n:{
a:{p:["We're generally happy with the draft, but we'd need payment within 30 days instead of 60.",'我們大致滿意這份草約，但付款期限希望從六十天改成三十天。'],o:[
['I understand cash flow matters to you. May I ask what is driving the change?','我了解現金流對你們很重要。可以請問為什麼要調整嗎？',2,'先了解對方真正的需求，才找得到交換的條件。','b'],
["That's impossible.",'不可能。',0,'直接拒絕會讓協商一開始就卡住。','c'],
['Sixty days is our standard policy.','六十天是我們的標準規定。',1,'說明了立場，但沒有了解對方的原因。','c']]},
b:{p:['Our material costs have gone up, and we now have to pay our own suppliers sooner.','我們的原料成本上漲，現在也得更早付款給自己的供應商。'],o:[
['In that case, we could consider 45 days, provided that you hold the current price for twelve months.','這樣的話，我們可以考慮四十五天，條件是現行價格維持十二個月。',2,'讓步的同時提出交換條件。provided that 是「只要、條件是」。','d'],
['OK, 30 days then.','好，那就三十天。',1,'對方會很高興，但你沒有換到任何條件。','e'],
["That's your problem, not ours.",'那是你們的問題，不是我們的。',0,'年度合約是長期的合作，這樣說會傷害關係。','f']]},
c:{p:["I see. Is there any flexibility at all on your side?",'了解。您那邊有任何彈性嗎？'],o:[
['There may be, if we can agree on the other terms. Could you tell me more about your situation?','如果其他條件談得攏，也許有。可以多說明一下你們的情況嗎？',2,'保留空間，但把讓步和其他條件綁在一起。','b'],
['Not really.','沒什麼彈性。',0,'關上了門。就算立場堅定，也可以問對方還在意哪些條件。','f'],
['Maybe a little.','也許有一點。',1,'有彈性，但先了解對方的原因再讓步會更好。','b']]},
d:{p:["Twelve months is a long time. We could hold the price for six.",'十二個月很久，我們可以維持六個月。'],o:[
['How about nine months, with a review after that? That would share the risk more evenly.','九個月，之後再檢討如何？這樣風險分擔得比較平均。',2,'提出折衷的數字，並說明為什麼公平。','g'],
['Six is fine.','六個月可以。',1,'可以接受，不過還有再談的空間。','g'],
['Twelve or nothing.','不是十二個月就不用談。',0,'最後通牒很容易讓已經有進展的協商破局。','f']]},
e:{p:["Excellent. We'll also be raising prices by five percent, by the way.",'太好了。對了，我們的價格也會調漲百分之五。'],o:[
["I'm afraid I can only agree to shorter payment terms if the price stays the same.",'恐怕只有價格不變，我才能同意縮短付款期限。',2,'only … if … 清楚說明讓步的條件，把兩件事綁在一起談。','d'],
['Five percent is a lot.','百分之五很多。',1,'表達了不滿，但沒有提出你的條件。','d'],
['Fine, whatever you say.','好吧，你說了算。',0,'連續讓步，沒有任何回報。','f']]},
f:{end:['協商沒有達成好的結果','合約不是破局，就是條件對你們不利。記得：先問原因，再用條件交換條件。'],g:0},
g:{end:['雙方都能接受','付款期限縮短到四十五天，價格也在合約期間維持穩定。'],g:2}}}
];
