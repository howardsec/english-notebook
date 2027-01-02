/* 連載故事、能力清單、主題週、口說成長紀錄的內容。位置就是進度的代號，只能加在各清單的最後 */
/* 連載故事：e 每集 {t 標題, p [[英文, 中文]], q [[題目, [答案, 錯, 錯], 解說]], g 猜下一集的開頭}。第一個選項是答案 */
const STORIES=[
{l:1,t:'The Blue Bag',z:'藍色背包',d:'Amy 在公車站撿到一個背包，裡面有一張奇怪的紙條。',e:[
{t:'At the Bus Stop',p:[
["It is Monday morning. Amy is at the bus stop. She is late for school.",'星期一早上，Amy 在公車站，她上學快遲到了。'],
["There is a blue bag on the seat. Nobody is near it. Amy looks left and right.",'座位上有一個藍色背包，旁邊沒有人。Amy 左看右看。'],
["She opens the bag. There is an old key, a red apple and a note.",'她打開背包，裡面有一把舊鑰匙、一顆紅蘋果和一張紙條。'],
["The note says, \"Please help me, Amy.\" How does the bag know her name?",'紙條上寫著：「請幫幫我，Amy。」背包怎麼會知道她的名字？']],
q:[['What does Amy find at the bus stop?',['A blue bag','A red key','A school book'],'第二段：There is a blue bag on the seat.'],['Why is the note strange?',['It has her name on it','It is written in red and blue','There are no words on it'],'紙條上寫著 Amy 的名字。']],g:'I think the bag is from …'},
{t:'The Note',p:[
["Amy reads the note again. There is a picture on the back. It is a small house with a green door.",'Amy 又讀了一次紙條，背面有一張圖，是一間有綠色門的小房子。'],
["At school, she shows the note to her friend Leo. \"I know this house,\" he says. \"It is behind the park.\"",'在學校，她把紙條拿給朋友 Leo 看。他說：「我知道這間房子，在公園後面。」'],
["\"Who lives there?\" Amy asks. Leo thinks for a minute.",'「誰住在那裡？」Amy 問。Leo 想了一下。'],
["\"Nobody,\" he says. \"The house is empty.\"",'「沒有人。」他說，「那間房子是空的。」']],
q:[['What is on the back of the note?',['A picture of a house','A phone number','A map of the school'],'第一段：There is a picture on the back.'],['Where is the house?',['Behind the park','Next to the school','Near the bus stop'],'Leo 說 It is behind the park.']],g:'I think Amy will …'},
{t:'The Green Door',p:[
["After school, Amy and Leo walk to the park. They find the small house. The door is green and very old.",'放學後，Amy 和 Leo 走到公園，找到了那間小房子。門是綠色的，很舊。'],
["Amy takes the key out of the bag. Her hand is cold. She puts the key in the door.",'Amy 從背包拿出鑰匙，她的手很冷。她把鑰匙插進門裡。'],
["The door opens! It is dark inside. They can smell bread.",'門開了！裡面很暗，他們聞到麵包的味道。'],
["\"An empty house does not smell like bread,\" Leo says. Then they hear a cat.",'「空房子不會有麵包的味道。」Leo 說。接著他們聽到貓叫聲。']],
q:[['How do they open the door?',['With the key from the bag','With help from a man in the park','They push it hard'],'第二段：She puts the key in the door.'],['What do they smell?',['Bread','Flowers','Coffee'],'第三段：They can smell bread.']],g:'I think the cat is …'},
{t:'The White Cat',p:[
["A white cat walks to Amy. It has a blue ribbon on its neck. The ribbon is the same color as the bag.",'一隻白貓走向 Amy，脖子上有一條藍色緞帶，和背包的顏色一樣。'],
["\"Are you hungry?\" Amy asks. She gives the cat some milk from her lunch box.",'「你餓了嗎？」Amy 問。她把午餐盒裡的牛奶給貓喝。'],
["The cat drinks it all. Then it runs to the stairs and looks back at them.",'貓全部喝完了，然後跑到樓梯邊，回頭看著他們。'],
["\"It wants us to go up,\" Leo says. A light is on upstairs.",'「牠要我們上樓。」Leo 說。樓上有一盞燈亮著。']],
q:[['What does Amy give the cat?',['Milk','An apple','Bread'],'第二段：She gives the cat some milk.'],['What does the cat want them to do?',['Go upstairs','Go home','Open the window'],'Leo 說 It wants us to go up.']],g:'I think there is … upstairs.'},
{t:'Upstairs',p:[
["Amy and Leo go up the stairs slowly. They see a small room with many books and a warm lamp.",'Amy 和 Leo 慢慢走上樓，看到一個小房間，有很多書和一盞溫暖的燈。'],
["An old woman is sitting in a chair. Her foot is on a pillow. \"You came!\" she says. \"Thank you!\"",'一位老太太坐在椅子上，腳放在枕頭上。「你們來了！」她說，「謝謝你們！」'],
["\"I am Mrs. Lin,\" she says. \"I hurt my foot. I can't walk, and I don't have a phone.\"",'「我是林太太。」她說，「我的腳受傷了，不能走路，也沒有電話。」'],
["Amy is still surprised. \"But how do you know my name?\" she asks. Mrs. Lin smiles.",'Amy 還是很驚訝。「但是你怎麼知道我的名字？」她問。林太太笑了。']],
q:[["Why can't Mrs. Lin walk?",['She hurt her foot','She is too tired','She is afraid of the stairs'],'第三段：I hurt my foot.'],["What doesn't Mrs. Lin have?",['A phone','A lamp','Any books'],"第三段：I don't have a phone."]],g:'I think she knows Amy because …'},
{t:'An Old Photo',p:[
["Mrs. Lin takes a photo from a book. Two girls are in the photo. They are laughing in front of a school.",'林太太從書裡拿出一張照片。照片裡有兩個女孩，在學校前面笑著。'],
["\"This is me,\" she says. \"And this is your grandmother. We were best friends.\"",'「這是我。」她說，「這是你奶奶，我們以前是最好的朋友。」'],
["Amy looks at the photo. Her grandmother has the same eyes as Amy.",'Amy 看著照片，奶奶的眼睛和 Amy 一模一樣。'],
["\"I saw you at the bus stop many times,\" Mrs. Lin says. \"But your grandmother doesn't talk to me now.\"",'「我在公車站看過你很多次。」林太太說，「但是你奶奶現在不和我說話了。」']],
q:[['Who is in the photo with Mrs. Lin?',["Amy's grandmother","Amy's teacher","Leo's mother"],'第二段：And this is your grandmother.'],['Where did Mrs. Lin see Amy?',['At the bus stop','At the school','In the park'],'第四段：I saw you at the bus stop many times.']],g:'I think they stopped talking because …'},
{t:'Calling for Help',p:[
["First, Mrs. Lin needs a doctor. Leo runs to the shop next to the park and calls for help.",'首先，林太太需要看醫生。Leo 跑到公園旁邊的商店打電話求助。'],
["Amy stays with Mrs. Lin. She washes the red apple and cuts it into small pieces.",'Amy 留下來陪林太太，她把紅蘋果洗乾淨，切成小塊。'],
["\"Who took the bag to the bus stop?\" Amy asks. \"The boy who brings my bread,\" Mrs. Lin says. \"I told him to look for you.\"",'「誰把背包拿到公車站的？」Amy 問。「送麵包來的男孩。」林太太說，「我請他找你。」'],
["Soon a doctor comes. But someone is standing behind him. It is Amy's grandmother!",'不久醫生來了，但是他後面站著一個人，是 Amy 的奶奶！']],
q:[['Who took the bag to the bus stop?',['The boy who brings bread','The doctor at the hospital','Leo'],'第三段：The boy who brings my bread.'],['Who comes with the doctor?',["Amy's grandmother","Amy's father",'A police officer'],"第四段：It is Amy's grandmother!"]],g:'I think her grandmother will say …'},
{t:'Two Old Friends',p:[
["The room is very quiet. Grandmother looks at Mrs. Lin. Mrs. Lin looks at the floor.",'房間很安靜。奶奶看著林太太，林太太看著地板。'],
["\"You didn't come to my wedding,\" Grandmother says. \"I waited for you all day.\"",'「你沒有來我的婚禮。」奶奶說，「我等了你一整天。」'],
["\"I wrote you a letter,\" Mrs. Lin says. \"My mother was sick that day. Didn't you read it?\"",'「我寫了一封信給你。」林太太說，「那天我媽媽生病了。你沒有看到嗎？」'],
["Grandmother's face turns white. \"What letter?\" she asks.",'奶奶的臉色變白了。「什麼信？」她問。']],
q:[["Why didn't Mrs. Lin go to the wedding?",['Her mother was sick','She lost the address','She was angry'],'第三段：My mother was sick that day.'],['What did Mrs. Lin send?',['A letter','A gift','A photo'],'第三段：I wrote you a letter.']],g:'I think the letter is …'},
{t:'The Lost Letter',p:[
["The next day, Amy and her grandmother look for the letter. They open every old box at home.",'隔天，Amy 和奶奶找那封信，打開家裡每一個舊箱子。'],
["There are clothes, toys and a broken clock. There is no letter. Grandmother sits down. She is sad.",'有衣服、玩具和一個壞掉的時鐘，但是沒有信。奶奶坐下來，很難過。'],
["Amy picks up the clock. Something inside it moves. She opens the back of the clock.",'Amy 拿起時鐘，裡面有東西在動。她打開時鐘的背面。'],
["There is a yellow letter inside. And there is a little drawing on it, in a child's hand.",'裡面有一封發黃的信，上面還有一個小孩子畫的圖。']],
q:[['Where is the letter?',['Inside a clock','Under the clothes','In a toy box'],'第四段：There is a yellow letter inside.（時鐘裡）'],['How does Grandmother feel before they find it?',['Sad','Happy','Hungry'],'第二段：She is sad.']],g:'I think a child put the letter …'},
{t:'Sunday Lunch',p:[
["\"This is your father's drawing!\" Grandmother says. \"He was three years old. He hid everything in that clock.\"",'「這是你爸爸畫的！」奶奶說，「他那時候三歲，什麼東西都藏在那個時鐘裡。」'],
["They laugh and laugh. Then Grandmother reads the letter. She cries a little, but she is happy.",'他們笑個不停。然後奶奶讀了那封信，掉了幾滴眼淚，但是很開心。'],
["On Sunday, Mrs. Lin comes to lunch. Her foot is better. The white cat comes, too.",'星期天，林太太來吃午餐，她的腳好多了，白貓也來了。'],
["\"Thank you, Amy,\" Mrs. Lin says. She gives Amy the blue bag. This time, there are no secrets in it. Only warm bread.",'「謝謝你，Amy。」林太太說。她把藍色背包送給 Amy，這次裡面沒有祕密，只有溫熱的麵包。']],
q:[['Who put the letter in the clock?',["Amy's father",'Mrs. Lin','The bread boy'],'第一段：He hid everything in that clock.'],['What is in the blue bag at the end?',['Warm bread','A new key','Another letter'],'第四段：Only warm bread.']],g:'My favorite part is …'}]},
{l:3,t:'Room 407',z:'407 號房',d:'Ben 在飯店值夜班，接到一通從不存在的房間打來的電話。',e:[
{t:'The First Call',p:[
["Ben had worked at the Harbor Hotel for only two weeks. He liked the night shift because it was quiet. Most guests were asleep by eleven, and he could study at the front desk.",'Ben 在海港飯店才工作兩個星期。他喜歡夜班，因為很安靜，大部分客人十一點前就睡了，他可以在櫃檯讀書。'],
["At exactly 2:15 a.m., the phone rang. \"Could you send up an extra blanket, please?\" a woman asked politely. \"Of course,\" Ben said. \"Which room are you in?\" \"Room 407,\" she answered, and hung up.",'凌晨兩點十五分整，電話響了。「可以請你多送一條毯子上來嗎？」一位女士客氣地問。「當然可以。」Ben 說，「請問您是幾號房？」「407。」她回答，然後掛斷電話。'],
["Ben took a blanket and got into the elevator. He walked along the fourth floor, checking the numbers: 404, 405, 406, 408.",'Ben 拿了一條毯子，走進電梯。他沿著四樓走，看著房號：404、405、406、408。'],
["He walked back and looked again. There was no Room 407.",'他走回去又看了一次，沒有 407 號房。']],
q:[['Why did Ben like the night shift?',['It was quiet enough to study','It paid better than the day shift','He could sleep at work'],'第一段：it was quiet … he could study at the front desk.'],['What was strange about the call?',['The room did not exist','The guest was angry about the noise','The phone was broken'],'第四段：There was no Room 407.']],g:'I think the woman was …'},
{t:'The Manager',p:[
["In the morning, Ben told his manager, Ms. Chen, about the call. She stopped writing for a moment, but she didn't look up.",'早上，Ben 把電話的事告訴經理陳小姐。她停筆了一下，但沒有抬頭。'],
["\"Someone was probably playing a joke,\" she said. \"Next time, just ignore it.\" Then she changed the subject and asked him about the breakfast orders.",'「大概是有人在開玩笑。」她說，「下次不用理會。」接著她換了話題，問他早餐訂單的事。'],
["Ben wasn't satisfied. During his break, he checked the phone system. Every call was recorded with a number. The call at 2:15 had come from inside the hotel.",'Ben 不太相信。休息時間，他查了電話系統，每通電話都記錄了號碼。兩點十五分那通電話是從飯店裡面打來的。'],
["The line on the screen was short and clear: \"Extension 407. Duration: 18 seconds.\"",'螢幕上那一行簡短又清楚：「分機 407，通話時間 18 秒。」']],
q:[['How did Ms. Chen react?',['She told him to ignore it','She called the police right away','She laughed loudly'],'第二段：Next time, just ignore it.'],['What did Ben learn from the phone system?',['The call came from inside the hotel','The call was made from another country','The call was never recorded'],'第三段：had come from inside the hotel.']],g:'I think Ms. Chen knows …'},
{t:'The Old Map',p:[
["The next night, Ben searched the office and found an old floor plan of the hotel. It was from 1985, and the paper was so thin that he was afraid to touch it.",'隔天晚上，Ben 在辦公室裡翻找，找到一張飯店的舊平面圖。那是 1985 年的，紙薄到他不太敢碰。'],
["On the old plan, there were twelve rooms on the fourth floor. Today there were only eleven. Room 407 had been between 406 and 408.",'舊圖上四樓有十二間房，現在只有十一間。407 號房原本在 406 和 408 中間。'],
["Ben went upstairs and knocked softly on the wall between the two rooms. It sounded hollow, as if there were an empty space behind it.",'Ben 上樓，輕輕敲了兩間房中間的牆。聲音空空的，好像後面有空間。'],
["Then, very quietly, somebody knocked back.",'接著，很小聲地，有人敲了回來。']],
q:[['What had changed since 1985?',['One room had disappeared','A new floor had been added','The hotel had moved'],'第二段：舊圖有十二間，現在只有十一間。'],['What happened when Ben knocked on the wall?',['Someone knocked back','The wall broke','An alarm rang'],'第四段：somebody knocked back.']],g:'I think behind the wall there is …'},
{t:'Behind the Wall',p:[
["Ben stepped back, his heart beating fast. \"Hello?\" he whispered. There was a long silence. Then he heard a voice. \"Is it morning yet?\"",'Ben 往後退，心跳得很快。「有人嗎？」他小聲說。安靜了很久，然後他聽到一個聲音：「天亮了嗎？」'],
["It was the same woman. She didn't sound frightened. She sounded like someone waiting for a bus.",'是同一位女士。她聽起來不害怕，像是在等公車的人。'],
["\"How can I get to you?\" Ben asked. \"The way I came in,\" she said, \"through the laundry room.\" She seemed surprised that he didn't know.",'「我要怎麼過去找你？」Ben 問。「我進來的那條路。」她說，「從洗衣間。」她似乎很驚訝他不知道。'],
["Ben ran down to the basement. Behind a row of shelves, he found a narrow staircase. There were fresh footprints in the dust, and they belonged to two different people.",'Ben 跑到地下室，在一排架子後面找到一道窄樓梯。灰塵上有新的腳印，而且是兩個不同的人留下的。']],
q:[['How did the woman sound?',['Calm','Angry','Terrified'],"第二段：She didn't sound frightened."],['What did Ben find in the basement?',['A hidden staircase','A locked safe','The missing blanket'],'第四段：he found a narrow staircase.']],g:'I think the second person is …'},
{t:'The Guest',p:[
["The staircase led to a small door. Ben pushed it open and stepped into Room 407. It was clean and bright, with fresh flowers on the table.",'樓梯通往一扇小門。Ben 推開門，走進 407 號房。房間乾淨明亮，桌上有新鮮的花。'],
["An elderly woman in a neat gray dress was sitting by the window. \"You must be the new boy,\" she said. \"Did you bring the blanket?\"",'一位穿著整潔灰色洋裝的老太太坐在窗邊。「你一定是新來的。」她說，「你帶毯子來了嗎？」'],
["Her name was Grace. She explained that she had lived in the room for thirty years. \"They closed the front door of this room,\" she said, \"but I refused to leave.\"",'她叫 Grace。她說自己在這間房住了三十年。「他們把這間房的正門封起來了。」她說，「但是我不肯走。」'],
["\"Who brings you food?\" Ben asked. Before she could answer, a key turned in the door behind him.",'「誰送食物給你？」Ben 問。她還沒回答，他身後的門傳來鑰匙轉動的聲音。']],
q:[['How long had Grace lived in the room?',['Thirty years','Two weeks','Since last winter'],'第三段：for thirty years.'],['What happened at the end?',['Someone was coming in','Grace fell asleep in her chair','The lights went out'],'第四段：a key turned in the door behind him.']],g:'I think the person with the key is …'},
{t:'The Secret',p:[
["It was Ms. Chen, carrying a tray of soup and toast. When she saw Ben, she nearly dropped it. \"I asked you to ignore the call,\" she said quietly.",'是陳小姐，端著一盤湯和吐司。她看到 Ben，差點把盤子摔了。「我叫你不要理會那通電話的。」她小聲說。'],
["Ben expected her to be angry, but she looked tired instead. She put the tray on the table and sat down.",'Ben 以為她會生氣，但她看起來只是很疲倦。她把盤子放在桌上，坐了下來。'],
["\"Grace built this hotel with her husband,\" she said. \"After he died, the company bought it. They wanted every old guest to leave. I couldn't do that to her.\"",'「Grace 和她先生一起蓋了這間飯店。」她說，「他過世後，公司買下飯店，要所有長住的老客人離開，我做不到。」'],
["\"So you hid her,\" Ben said. Ms. Chen nodded. \"And tomorrow,\" she added, \"the new owners are coming to inspect every floor.\"",'「所以你把她藏起來了。」Ben 說。陳小姐點點頭，又說：「明天，新老闆要來檢查每一層樓。」']],
q:[['Who was Grace?',['She built the hotel with her husband',"She was the mother of one of the new owners",'She was a famous guest'],'第三段：Grace built this hotel with her husband.'],['What problem do they face now?',['The new owners will inspect the hotel','Grace is ill and needs to go to hospital','Ben is going to quit'],'第四段：the new owners are coming to inspect every floor.']],g:'If I were Ben, I would …'},
{t:'The Inspection',p:[
["At ten o'clock, three people in dark suits arrived. They measured the halls, counted the doors and took photos of everything.",'十點，三個穿深色西裝的人來了。他們量走廊、數房門，什麼都拍照。'],
["On the fourth floor, one of them stopped. \"This is odd,\" he said. \"From the outside I counted twelve windows, but there are only eleven rooms.\"",'到了四樓，其中一人停下來。「奇怪了。」他說，「我從外面數有十二扇窗戶，但這裡只有十一間房。」'],
["Ms. Chen's face went pale. Ben thought quickly. \"That's a storage room, sir,\" he said. \"The door has been stuck for years.\"",'陳小姐的臉色發白。Ben 很快想了一下。「那是儲藏室，先生。」他說，「門卡住好幾年了。」'],
["The man smiled. \"Then you won't mind,\" he said, \"if we open the wall.\"",'那個人笑了。「那麼你們應該不介意，」他說，「我們把牆打開吧。」']],
q:[['How did the man notice the problem?',['He counted the windows','He heard a voice behind the wall','He found the old plan'],'第二段：I counted twelve windows, but there are only eleven rooms.'],['What did Ben say about the room?',['It was used for storage','It was being painted','It belonged to a guest'],"第三段：That's a storage room, sir."]],g:'I think they will find …'},
{t:'An Empty Room',p:[
["That afternoon, workers made a hole in the wall. Ben could hardly breathe. He had had no time to warn Grace.",'那天下午，工人在牆上開了一個洞。Ben 幾乎喘不過氣，他來不及通知 Grace。'],
["But when the dust cleared, the room was empty. The bed was made, the flowers were gone, and the window was open.",'但是灰塵散去後，房間是空的。床鋪整齊，花不見了，窗戶開著。'],
["On the table there was a thick brown envelope. The man in the suit opened it and began to read. His smile slowly disappeared.",'桌上有一個厚厚的棕色信封。穿西裝的人打開來讀，臉上的笑容慢慢消失了。'],
["\"Call our lawyer,\" he told the others. \"Now.\"",'「打電話給我們的律師。」他對其他人說，「現在就打。」']],
q:[['What did they find in the room?',['An envelope','A letter from Ben','Fresh flowers'],'第三段：there was a thick brown envelope.'],['How did the man feel after reading?',['Worried','Amused','Relieved'],'笑容消失，還立刻要找律師，代表他很擔心。']],g:'I think the envelope contains …'},
{t:'The Envelope',p:[
["The papers in the envelope were forty years old. According to them, Grace had never sold her part of the hotel. She still owned the whole fourth floor.",'信封裡的文件有四十年了。根據文件，Grace 從來沒有賣掉她那一部分，整個四樓仍然是她的。'],
["\"Why didn't she tell anyone?\" Ben asked. Ms. Chen shook her head. \"Maybe she was waiting for somebody to ask.\"",'「她為什麼沒告訴任何人？」Ben 問。陳小姐搖搖頭：「也許她在等有人開口問。」'],
["They looked for Grace everywhere: the garden, the harbor, the train station. Nobody had seen an old woman in a gray dress.",'他們到處找 Grace：花園、港口、火車站，沒有人看過一位穿灰色洋裝的老太太。'],
["That night, Ben sat at the front desk, unable to study. At exactly 2:15, the phone rang.",'那天晚上，Ben 坐在櫃檯，讀不下書。兩點十五分整，電話響了。']],
q:[['What did the papers show?',['Grace still owned the fourth floor','The hotel had never had a legal owner','Ms. Chen had sold the hotel'],'第一段：She still owned the whole fourth floor.'],['Where did they look for Grace?',['The train station','The hospital','The airport'],'第三段列出花園、港口、火車站。']],g:'I think Grace is calling from …'},
{t:'Good Morning',p:[
["\"Good evening,\" said the familiar voice. \"I'm in the lobby café across the street. The chairs here are terrible. May I come home?\"",'「晚安。」熟悉的聲音說，「我在對面的咖啡廳，這裡的椅子很難坐。我可以回家了嗎？」'],
["Ben laughed out loud. He ran across the empty street with the extra blanket under his arm.",'Ben 放聲大笑，把那條毯子夾在手臂下，跑過空蕩蕩的街道。'],
["A month later, Room 407 had a proper door again. The new owners had decided that it was cheaper to be kind than to go to court.",'一個月後，407 號房重新有了正式的門。新老闆發現，友善待人比上法院便宜。'],
["Ben still works the night shift. Every night, at exactly 2:15, he makes two cups of tea, takes the elevator to the fourth floor, and knocks.",'Ben 還是上夜班。每天晚上兩點十五分整，他泡兩杯茶，搭電梯到四樓，敲敲門。']],
q:[['Where was Grace calling from?',['A café across the street','A hotel in another city','The laundry room'],"第一段：I'm in the lobby café across the street."],['Why did the owners change their minds?',['Going to court would cost more','They felt sorry for Ben','The workers refused to help them any longer'],'第三段：it was cheaper to be kind than to go to court.']],g:'My favorite character is … because …'}]},
{l:4,t:'The Leak',z:'外洩的提案',d:'Mei 的團隊準備了三個月的提案，在簡報前一天出現在對手的網站上。',e:[
{t:'The Day Before',p:[
["Mei had led the Brightwave account for three months, and tomorrow her team would finally present its proposal. The client was worth nearly a third of the agency's annual revenue, so nobody had slept much.",'Mei 負責 Brightwave 這個客戶三個月了，明天團隊終於要提案。這個客戶佔公司年營收將近三分之一，所以大家都沒怎麼睡。'],
["At 4 p.m., her colleague Daniel walked over and silently turned his laptop toward her. On the screen was the website of Northlight, their biggest competitor.",'下午四點，同事 Daniel 走過來，默默把筆電轉向她。螢幕上是最大競爭對手 Northlight 的網站。'],
["Mei read the headline twice. It was their slogan. Not a similar one, but theirs, word for word, including the comma she had argued about for a week.",'Mei 把標題讀了兩次。那是他們的標語，不是相似，而是一字不差，連她爭論了一個星期的逗號都一樣。'],
["\"Only five people have seen that line,\" Daniel said. \"And they all work here.\"",'「只有五個人看過那句話。」Daniel 說，「而且都在這裡上班。」']],
q:[['Why is this client so important?',['It brings in almost a third of the revenue','It is the agency\'s first client','It is owned by a friend of Mei'],"第一段：worth nearly a third of the agency's annual revenue."],['What does Daniel suggest?',['Someone in the company leaked it','Northlight hired a better writer than they did','The slogan was too common'],'最後一段：看過的五個人都在公司裡。']],g:'I think the leak came from …'},
{t:'Five Names',p:[
["Mei closed the door of the meeting room and wrote five names on the whiteboard: herself, Daniel, Sophie from design, Mr. Huang the director, and Kevin, the intern.",'Mei 關上會議室的門，在白板上寫了五個名字：她自己、Daniel、設計部的 Sophie、總監黃先生，還有實習生 Kevin。'],
["\"Before we accuse anyone, let's stick to the facts,\" she said. \"When was the slogan finalized?\" Daniel checked his calendar. \"Last Thursday, at around six.\"",'「在懷疑任何人之前，先看事實。」她說，「標語是什麼時候定案的？」Daniel 查了行事曆：「上星期四，大約六點。」'],
["Northlight's page had gone live on Friday at nine in the morning. Whoever had passed on the information had done so within fifteen hours.",'Northlight 的網頁是星期五早上九點上線的。不管是誰洩漏，都是在十五個小時內做的。'],
["Mei was about to erase the board when she noticed someone standing outside the glass door. It was Kevin, and he had been taking notes.",'Mei 正要擦掉白板，發現玻璃門外站著一個人。是 Kevin，他一直在做筆記。']],
q:[["What was Mei's approach?",['To look at the facts first','To blame the intern','To call the client at once'],"第二段：Before we accuse anyone, let's stick to the facts."],['How much time was there between the decision and the leak?',['Less than a day','About three days','A full week'],'第三段：within fifteen hours.']],g:'I think Kevin was …'},
{t:'The Intern',p:[
["\"I can explain,\" Kevin said, turning red. He handed over his notebook. It contained nothing but vocabulary: \"accuse,\" \"finalize,\" \"stick to the facts.\"",'「我可以解釋。」Kevin 臉紅著說。他交出筆記本，裡面只有單字：accuse、finalize、stick to the facts。'],
["\"I write down useful phrases when people speak English in meetings,\" he admitted. \"I'm trying to improve.\" Daniel tried not to laugh.",'「大家開會說英文時，我會把好用的句子記下來。」他承認，「我想進步。」Daniel 忍住不笑。'],
["Then Kevin hesitated. \"There's something else. On Thursday evening I stayed late, and I saw an email open on the shared computer. It was addressed to someone at Northlight.\"",'接著 Kevin 遲疑了一下。「還有一件事。星期四晚上我留得比較晚，看到共用電腦上開著一封電子郵件，是寄給 Northlight 的人。」'],
["\"Did you see who had written it?\" Mei asked. He shook his head. \"But it was signed with a single letter: S.\"",'「你有看到是誰寫的嗎？」Mei 問。他搖頭：「但是署名只有一個字母：S。」']],
q:[["What was in Kevin's notebook?",['Useful English phrases','Names and addresses of clients','Design drawings'],'第一段：nothing but vocabulary.'],['What did Kevin see on Thursday?',['An email to a competitor','Sophie leaving early','A stranger in the office'],'第三段：It was addressed to someone at Northlight.']],g:'I think S stands for …'},
{t:'The Wrong Person',p:[
["Everyone's first thought was Sophie. She had been quiet lately, and she had twice asked about the deadline. Mei decided to speak to her in private.",'大家第一個想到的都是 Sophie。她最近很安靜，還問過兩次截止日期。Mei 決定私下和她談。'],
["\"You think it was me,\" Sophie said before Mei could begin. She wasn't angry, just disappointed. \"I've been quiet because my father is in the hospital.\"",'「你認為是我。」Mei 還沒開口，Sophie 就說了。她沒有生氣，只是失望。「我最近話少，是因為我爸爸住院了。」'],
["Mei felt ashamed. \"I'm sorry. I should have asked how you were before I asked anything else.\" Sophie accepted the apology with a small nod.",'Mei 覺得很慚愧。「對不起，我應該先關心你，再問其他事。」Sophie 微微點頭，接受了道歉。'],
["\"But you should know,\" Sophie added, \"that I'm not the only S in this company. What is Mr. Huang's first name?\"",'「不過你應該知道，」Sophie 又說，「公司裡名字是 S 開頭的不只我一個。黃先生的名字叫什麼？」']],
q:[['Why had Sophie been quiet?',['Her father was ill','She was looking for a job','She disliked the slogan'],'第二段：my father is in the hospital.'],['What does Mei regret?',['Not asking how Sophie was first','Hiring Sophie','Missing the deadline for the slides'],'第三段：I should have asked how you were before I asked anything else.']],g:'I think Mr. Huang …'},
{t:'Samuel Huang',p:[
["His name was Samuel. He had founded the agency twelve years ago, and it made no sense that he would damage his own company. Still, Mei knocked on his door at seven that evening.",'他叫 Samuel，十二年前創辦了這家公司，沒有理由傷害自己的公司。但那天晚上七點，Mei 還是敲了他的門。'],
["He listened without interrupting. Then he took off his glasses and looked out of the window for a long time.",'他聽著，沒有打斷。然後他摘下眼鏡，看著窗外很久。'],
["\"I did write to Northlight,\" he said at last. \"But not about the slogan. I've been negotiating a merger. If we lose Brightwave, we can't survive on our own beyond March.\"",'「我確實寫信給 Northlight。」他終於說，「但不是為了標語，我一直在談合併。如果失去 Brightwave，我們自己撐不過三月。」'],
["Mei sat down slowly. \"Did you attach anything to that email?\" she asked. Mr. Huang opened his laptop, and the color left his face.",'Mei 慢慢坐下。「那封信有附件嗎？」她問。黃先生打開筆電，臉色頓時發白。']],
q:[['Why did Mr. Huang contact Northlight?',['To discuss joining the two companies','To sell them the slogan','To ask them to stop copying his work'],"第三段：I've been negotiating a merger."],['What did he probably discover?',['He had attached the wrong file','The email had never actually been sent','His laptop had been stolen'],'Mei 問附件，他一看臉色就變了。']],g:'I think the attachment was …'},
{t:'One Wrong Click',p:[
["Two files had nearly identical names. He had meant to send a financial summary. Instead, he had attached the full proposal, slogan and all.",'有兩個檔案的名稱幾乎一樣。他原本要寄財務摘要，結果附上了完整的提案，連標語都在裡面。'],
["\"So nobody betrayed us,\" Mei said. \"No,\" he replied. \"I was simply careless, and they took advantage of it.\"",'「所以沒有人背叛我們。」Mei 說。「沒有。」他回答，「只是我不小心，而他們趁機利用了。」'],
["It was now eight o'clock, and the presentation was in thirteen hours. They could complain, they could cancel, or they could come up with something new.",'現在八點了，離簡報還有十三個小時。他們可以抗議、可以取消，也可以想出新的東西。'],
["Mei went back to the team and picked up a marker. \"Forget the slogan,\" she said. \"What did the client actually tell us on the very first day?\"",'Mei 回到團隊，拿起筆。「別管標語了。」她說，「客戶第一天到底跟我們說了什麼？」']],
q:[['How did the leak happen?',['A file was attached by mistake','An employee sold it','Someone hacked the system'],'第一段：he had attached the full proposal.'],['What did Mei decide to do?',['Create something new','Cancel the meeting with the client','Sue the competitor'],'第四段：Forget the slogan …']],g:'If I were Mei, I would …'},
{t:'Thirteen Hours',p:[
["Kevin flipped through his notebook. Besides the phrases, he had written down exact sentences from every meeting. \"Here it is,\" he said. \"The client said, 'People don't trust us, and honestly, I understand why.'\"",'Kevin 翻著筆記本，除了片語，他還記下每次會議的原句。「在這裡。」他說，「客戶說：『大家不信任我們，老實說，我懂為什麼。』」'],
["The room fell silent. For three months they had been polishing a slogan about innovation, while the client had been worried about trust.",'會議室安靜下來。三個月來，他們一直在打磨一句關於創新的標語，客戶擔心的卻是信任。'],
["They worked through the night. Sophie redesigned the slides from her father's hospital room, and Daniel rewrote the budget twice.",'他們通宵工作。Sophie 在爸爸的病房裡重新設計投影片，Daniel 把預算改寫了兩次。'],
["At 8:40 a.m., Mei saved the final version. Then her phone lit up with a message from the client: \"We need to talk before you present.\"",'早上八點四十分，Mei 存好最後的版本。這時手機亮了，是客戶傳來的訊息：「簡報之前，我們需要先談談。」']],
q:[['What had the team overlooked?',['The client was worried about trust','The budget was too low for the project','The client hated the color'],'第二段：the client had been worried about trust.'],['How did Kevin help?',['He had written down what the client said','He redesigned all of the slides during the night','He called Northlight'],'第一段：he had written down exact sentences from every meeting.']],g:'I think the client wants to …'},
{t:'The Client Knows',p:[
["Ms. Novak, the client's vice president, was waiting in the lobby. \"Northlight presented to us yesterday,\" she said. \"Then this morning, somebody told me that the idea was originally yours.\"",'客戶的副總 Novak 女士在大廳等著。「Northlight 昨天向我們提案了。」她說，「今天早上，有人告訴我，那個點子原本是你們的。」'],
["Mei could have blamed the competitor. Instead, she told the truth. \"It was ours, but the leak was our own mistake. We sent them the wrong file.\"",'Mei 大可以怪罪對手，但她說了實話。「那是我們的，但外洩是我們自己的錯，我們寄錯了檔案。」'],
["Ms. Novak raised her eyebrows. \"Most agencies would never have admitted that.\" She glanced at her watch. \"You have twenty minutes. Convince me.\"",'Novak 女士揚起眉毛。「大部分的公司絕對不會承認這種事。」她看了看手錶，「你們有二十分鐘，說服我。」'],
["Mei walked into the room, connected her laptop, and found that the presentation file would not open.",'Mei 走進會議室，接上筆電，卻發現簡報檔打不開。']],
q:[['What did Mei tell Ms. Novak?',['The leak was their own fault','Northlight had stolen the file','There had been no leak'],'第二段：the leak was our own mistake.'],['How did Ms. Novak react?',['She respected the honesty','She ended the meeting','She asked for a discount'],'第三段：她說多數公司不會承認，並給了機會。']],g:'Without the file, I would …'},
{t:'Without Slides',p:[
["For a few seconds, nobody moved. Then Mei closed the laptop. \"Let me tell you a story instead,\" she said.",'有幾秒鐘，沒有人動。然後 Mei 闔上筆電。「那我改說一個故事吧。」她說。'],
["She described what had happened in the last seventeen hours: the leak, the wrong suspect, the apology, the intern's notebook. She didn't try to make anyone look good.",'她描述了過去十七個小時發生的事：外洩、懷疑錯人、道歉、實習生的筆記本。她沒有刻意替任何人說好話。'],
["\"That is our proposal,\" she concluded. \"Don't tell people that you are trustworthy. Admit your mistakes in public, fix them, and let customers watch you do it.\"",'「這就是我們的提案。」她總結，「不要告訴大家你值得信任。公開承認錯誤、改正，讓顧客看著你做到。」'],
["Ms. Novak said nothing. She wrote a single word on a piece of paper, folded it, and slid it across the table.",'Novak 女士什麼都沒說，在一張紙上寫了一個字，摺起來，從桌上推了過來。']],
q:[["What was the main idea of Mei's proposal?",['Be open about mistakes','Spend more on advertising','Hire a famous speaker'],'第三段：Admit your mistakes in public, fix them …'],['What did Mei use as her example?',["Her own team's experience","Northlight's website",'A well-known brand'],'第二段：她說的是過去十七個小時團隊發生的事。']],g:'I think the word is …'},
{t:'One Word',p:[
["Mei unfolded the paper. It said, \"Monday.\" \"That's when you start,\" Ms. Novak explained. \"But I have one condition. I want the young man with the notebook on the team.\"",'Mei 打開紙條，上面寫著「星期一」。「那是你們開始的日子。」Novak 女士說明，「不過我有一個條件，我要那個做筆記的年輕人加入團隊。」'],
["Back at the office, Mr. Huang called everyone together. He apologized in front of the whole company and announced that the merger talks were over.",'回到公司，黃先生把大家找來，在全公司面前道歉，並宣布合併談判結束了。'],
["From then on, two people had to check every file before it was sent. Somebody put up a sign above the shared computer: \"Read it again. Yes, you.\"",'從那時起，每個檔案寄出前都要兩個人檢查。有人在共用電腦上方貼了一張標語：「再看一次。對，就是你。」'],
["Kevin started a fresh notebook. On the first page he wrote a phrase he had learned the hard way: \"Honesty is not a strategy. But it works like one.\"",'Kevin 開了一本新筆記本，在第一頁寫下這次學到的一句話：「誠實不是策略，效果卻像策略一樣好。」']],
q:[['What was the condition?',['Kevin must join the team','The price must be lower than before','Mei must lead alone'],'第一段：I want the young man with the notebook on the team.'],['What changed at the company?',['Two people now check every file','The shared computer was taken away','The company merged'],'第三段：two people had to check every file before it was sent.']],g:'I learned that …'}]}];

/* 能力清單：[程度, 能力, 情境任務, 至少幾個字, 參考說法, 中文, 相關練習, 練習名稱] */
const CANDO=[
[1,'能自我介紹','第一次見到外國同學。說出你的名字、從哪裡來、喜歡什麼。',8,"Hi, I'm Kevin. I'm from Taiwan. I like music and basketball.",'嗨，我是 Kevin，我來自台灣，喜歡音樂和籃球。','ask/0','問答批改：認識新朋友'],
[1,'能點餐、買飲料','在早餐店，點一份吃的、一杯喝的，說明要外帶。',8,"Can I have a sandwich and a cup of tea, please? To go, please.",'我要一份三明治和一杯茶，謝謝。外帶。','speak/choose/0','選擇對話：買飲料'],
[1,'能問時間和地點','問路人火車站在哪裡，走路要多久。',8,"Excuse me, where is the train station? How long does it take to walk there?",'不好意思，火車站在哪裡？走路要多久？','listen/dialog/2','聽力：問路'],
[1,'能介紹家人','介紹家裡有幾個人，再說一位家人的工作或興趣。',10,"There are four people in my family. My father is a teacher. He likes to cook.",'我家有四個人。我爸爸是老師，他喜歡煮飯。','read/23','閱讀：My Family'],
[1,'能說身體不舒服','告訴老師你哪裡不舒服，想回家休息。',8,"I don't feel well. I have a headache. Can I go home?",'我不太舒服，頭痛。我可以回家嗎？','speak/choose/12','選擇對話：身體不舒服'],
[1,'能請對方再說一次','對方說得太快，請他說慢一點、再說一次。',6,"Sorry, could you say that again more slowly, please?",'不好意思，可以請你再說一次、說慢一點嗎？','speak/rescue/0','救場句：沒聽清楚'],
[2,'能訂位和訂房','打電話到餐廳，訂星期六晚上七點、四個人的位子。',12,"Hello, I'd like to book a table for four at seven on Saturday evening, please.",'你好，我想訂星期六晚上七點、四個人的位子。','listen/dialog/30','聽力：電話訂位'],
[2,'能換貨和退貨','昨天買的襯衫太小，你想換大一號，也有帶收據。',14,"I bought this shirt yesterday, but it's too small. Could I change it for a larger one? I have the receipt.",'我昨天買了這件襯衫，但是太小了。可以換大一號嗎？我有收據。','speak/choose/13','選擇對話：換一件襯衫'],
[2,'能說過去發生的事','說說上個週末做了什麼、和誰去、覺得怎麼樣。',14,"Last weekend I went hiking with my brother. The weather was great, but I was very tired afterwards.",'上週末我和哥哥去爬山。天氣很好，但是之後我很累。','grammar/8','文法：過去簡單式'],
[2,'能和醫生說明症狀','你喉嚨痛三天了，還有一點發燒，問醫生要不要吃藥。',14,"I've had a sore throat for three days, and I have a slight fever. Do I need any medicine?",'我喉嚨痛三天了，還有點發燒。我需要吃藥嗎？','listen/dialog/3','聽力：看醫生'],
[2,'能約朋友出去','約朋友週末做一件事，說明時間和見面地點。',13,"Do you want to see a movie on Sunday? We could meet at the station at two.",'星期天要不要去看電影？我們可以兩點在車站見面。','listen/dialog/4','聽力：週末計畫'],
[2,'能介紹自己的城市','告訴外國朋友你住的地方有什麼特色，建議去哪裡。',16,"I live in Tainan. It's an old city with great food. You should visit the temples and the night markets.",'我住在台南，是一座有很多美食的古城。你應該去看看廟宇和夜市。','ask/2','問答批改：旅行'],
[3,'能說明問題並要求處理','租屋處的熱水壞了兩天，請房東儘快派人修理。',17,"The hot water in my apartment hasn't worked for two days. Could you send someone to fix it as soon as possible?",'我公寓的熱水已經壞兩天了。可以請你儘快派人來修嗎？','speak/choose/4','選擇對話：向房東反映問題'],
[3,'能婉拒邀請','同事約你今晚吃飯，你沒空。有禮貌地拒絕，並提出改天。',11,"Thanks for asking, but I already have plans tonight. How about next Friday instead?",'謝謝你約我，不過我今晚有事了。改成下週五如何？','speak/choose/5','選擇對話：婉拒朋友的邀請'],
[3,'能說出意見和理由','你比較喜歡在家工作還是去辦公室？說出兩個理由。',18,"I prefer working in the office because I can talk to my coworkers directly. Besides, it's hard for me to concentrate at home.",'我比較喜歡在辦公室工作，因為可以直接和同事討論。而且我在家很難專心。','ask/5','問答批改：生活與看法'],
[3,'能在旅途中處理狀況','航班取消了，問櫃檯人員最早的替代航班，以及會不會安排住宿。',14,"My flight has been canceled. When is the next available flight, and will the airline provide a hotel?",'我的班機取消了。下一班有位子的是什麼時候？航空公司會安排飯店嗎？','speak/choose/16','選擇對話：班機取消改搭'],
[3,'能說一個完整的故事','說一次事情沒照計畫進行的經驗：發生什麼事、你怎麼做、結果如何。',31,"Last year I took the wrong train on my way to an interview. I called the company right away and explained the situation. They were kind enough to wait for me, and in the end I got the job.",'去年我去面試時搭錯火車。我馬上打電話給公司說明情況。他們願意等我，最後我得到了那份工作。','speak/talk/16','口說：自由發表'],
[3,'能卡住時繼續說','想不起某個字時，用其他說法描述「雨傘」或任何一樣東西。',12,"I can't remember the word, but it's something you use to stay dry when it rains.",'我想不起那個字，就是下雨時用來不被淋濕的東西。','speak/rescue/1','救場句'],
[4,'能在會議中報告進度','報告專案進度：完成了什麼、還剩什麼、預計何時完成。',23,"We've finished the design and are now testing the system. Two issues still need to be fixed, but we expect to complete everything by the end of next week.",'我們已經完成設計，正在測試系統。還有兩個問題要修正，預計下週底前全部完成。','speak/role','口說：角色扮演'],
[4,'能有禮貌地表達不同意見','主管想把上線日提前兩週，你認為有風險。說明理由並提出替代方案。',20,"I see your point, but I'm concerned about the testing time. Would it be possible to launch the main features first and add the rest later?",'我了解你的想法，但我擔心測試時間不夠。能不能先推出主要功能，其他的之後再加？','speak/choose/7','選擇對話：會議中表達不同意見'],
[4,'能向客戶道歉並提出補救','出貨延誤一週。向客戶道歉，說明原因，提出補救辦法。',24,"I'm very sorry about the delay. One of our suppliers had a problem, so your order will arrive a week late. We'll cover the shipping cost to make up for it.",'非常抱歉延誤了。我們的一家供應商出了問題，所以您的訂單會晚一週到。我們會負擔運費作為補償。','speak/choose/6','選擇對話：客戶抱怨延遲出貨'],
[4,'能電話改時間','打電話給客戶，把星期三的會議改到星期四下午，並確認對方方便。',14,"I'm calling about our meeting on Wednesday. Something has come up. Would Thursday afternoon work for you instead?",'我打來是關於星期三的會議。臨時有事，改到星期四下午您方便嗎？','speak/choose/19','選擇對話：臨時更改會議時間'],
[4,'能介紹公司或部門','用三句話向外國訪客介紹你的公司或部門在做什麼。',17,"Our company makes software for small businesses. My team is responsible for customer support. We help about two hundred clients every month.",'我們公司為小型企業開發軟體。我的團隊負責客戶支援，每個月協助大約兩百位客戶。','ask/6','問答批改：工作介紹'],
[4,'能在面試中說明優勢','面試官問：為什麼我們應該錄取你？用一個具體例子回答。',27,"I'm good at solving problems under pressure. In my last job, our system failed the night before a launch. I organized the team, found the cause in two hours, and we launched on time.",'我擅長在壓力下解決問題。在上一份工作，系統在上線前一晚當機，我帶領團隊在兩小時內找出原因，最後準時上線。','listen/dialog/7','聽力：工作面試'],
[5,'能摘要別人的說法','用自己的話，說出最近讀到或聽到的一個觀點，再說你同不同意。',22,"The author argues that having too many choices makes people less happy. I agree to some extent, because I often spend more time comparing products than enjoying them.",'作者認為選擇太多會讓人更不快樂。我某種程度上同意，因為我花在比較商品的時間，常常比享受它們的時間還多。','read/22','閱讀：The Paradox of Choice'],
[5,'能回應反對意見','有人說網路課程會取代大學。承認對方有道理的地方，再提出反對的理由。',22,"It's true that online courses are cheaper and more flexible. However, universities offer something that a screen can't replace, such as discussion, teamwork and long-term support from professors.",'網路課程確實比較便宜，也更有彈性。不過大學提供的東西是螢幕無法取代的，例如討論、團隊合作，以及教授長期的支持。','speak/choose/23','選擇對話：研討會問答'],
[5,'能協商條件','對方希望簽三年約，你只想簽一年。提出雙方都能接受的方案。',21,"A three-year contract is a big commitment for us. What if we sign for one year first, with an option to extend it at the same price?",'三年合約對我們來說負擔很大。如果先簽一年，並保留用同樣價格續約的選項呢？','speak/choose/24','選擇對話：協商合約條款'],
[5,'能解釋抽象概念','用簡單的例子，向沒學過的人解釋「機會成本」。',30,"Opportunity cost is what you give up when you make a choice. For example, if you spend the evening watching a movie, the cost is not just the ticket but also the time you could have spent studying.",'機會成本是你做選擇時放棄的東西。例如你花一個晚上看電影，成本不只是票價，還有原本可以用來讀書的時間。','listen/dialog/43','聽力：機會成本'],
[5,'能主持討論','會議上兩位同事意見不合。整理雙方看法，並引導大家往下走。',23,"Let me see if I understand both sides. Anna wants to lower the price, while Tom is worried about quality. Could we look at the numbers before we decide?",'我確認一下雙方的看法。Anna 想降價，Tom 則擔心品質。我們能不能先看數字再決定？','speak/choose/22','選擇對話：主持意見分歧的會議'],
[5,'能談論社會議題','說明科技如何影響人際關係，至少提出一個好處、一個壞處和你的結論。',32,"Technology helps people stay in touch with friends who live far away. On the other hand, it can make face-to-face conversations shorter and less personal. Overall, I think it is useful as long as we don't let it replace real contact.",'科技讓人能和遠方的朋友保持聯絡。另一方面，它也可能讓面對面的談話變短、變得疏遠。整體來說，只要不讓它取代真正的相處，我認為是有用的。','ask/8','問答批改：社會議題']];

/* 主題週：w 單字、r 閱讀、l 聽力、c 選擇對話、a 問答批改，都是各教材的位置；m 最低程度 */
const WEEKS=[
{t:'旅行',d:'訂票、住宿、問路、說旅途中的事',m:1,w:'map bus train ticket station airport hotel passport luggage flight journey tourist reservation destination departure arrive delay abroad scenery souvenir itinerary accommodation customs guide trip visit amenity checkout lodging',r:[24,31,18],l:[25,31,10,22],c:[3,14,16],a:[2,15,24,13]},
{t:'吃與喝',d:'點餐、訂位、聊喜歡的食物',m:1,w:'rice bread milk fruit breakfast lunch dinner menu cook delicious restaurant waiter taste sour spicy recipe ingredient flavor beverage appetite nutrition cuisine vegetarian snack dessert meal edible starch utensil perishable palatable savor',r:[26,29,34,19],l:[28,0,30,20],c:[0,2,18],a:[10,17,3]},
{t:'健康與習慣',d:'看醫生、運動、睡眠、改掉壞習慣',m:1,w:'body head tooth sick doctor medicine exercise healthy sleep rest pain fever habit stress diet symptom treatment disease recover prescription immune mental fatigue injury weight balance checkup wellness sedentary insomnia lethargic pathogen',r:[27,16,37,41],l:[3,16,45],c:[12,15],a:[14,27,1]},
{t:'家與城市',d:'租房子、室友、描述住的地方',m:1,w:'house room kitchen door window park street neighbor city apartment rent furniture noise traffic downtown suburb landlord resident construction urban infrastructure population district community repair garden occupancy sanitation urbanization',r:[23,15,38,13],l:[33,6,39,23],c:[4,17],a:[12,15,20]},
{t:'購物與花錢',d:'比較、付款、退換貨',m:1,w:'shop money buy price cheap expensive size store customer receipt discount refund quality brand purchase bargain warranty consumer retail merchandise budget exchange sale pay cash credit reimburse complimentary promotional refundable installment frugal thrifty',r:[28,33,35,21,22],l:[14,5,20],c:[10,13],a:[11,19]},
{t:'學習與校園',d:'選課、圖書館、報告、學習方法',m:1,w:'school class student teacher book library test learn subject homework knowledge course grade essay professor lecture assignment scholarship research academic deadline memory discuss semester education practice enrollment plagiarism pedagogy',r:[5,7,36,14,44],l:[27,32,12,41],c:[1,8,23],a:[4,26]},
{t:'工作與求職',d:'面試、新工作、工作量',m:2,w:'job office boss company worker interview experience skill salary career employee employer apply resume promotion position department colleague qualification recruit benefit responsibility overtime supervisor candidate training recruiter internship relocate proficiency freelance credential diligent',r:[32,6,12,17],l:[29,7,19],c:[18,20,9],a:[22,28,6]},
{t:'開會與客戶',d:'改時間、報告進度、處理抱怨',m:3,w:'meeting plan report customer agree problem decision schedule agenda client delay deadline contract proposal negotiate complaint postpone shipment invoice quarterly presentation confirm supplier solution feedback objective attendee reimbursement reschedule expedite chairperson courteous',r:[9,11,20],l:[8,9,21],c:[19,6,7,22],a:[7,23,25]}];

/* 口說成長紀錄的題目：每次錄同一題，才比得出差別 */
const VTOPIC=[
{t:'介紹自己',q:'Tell me about yourself.',z:'介紹你自己。',h:['你是誰、從哪裡來','現在做什麼','喜歡什麼、為什麼'],s:"Hi, my name is …"},
{t:'我的一天',q:'Describe a typical day in your life.',z:'描述你平常的一天。',h:['早上做什麼','白天的工作或課業','晚上怎麼放鬆'],s:'On a typical day, I …'},
{t:'難忘的經驗',q:'Talk about an experience you will never forget.',z:'說一個你永遠不會忘記的經驗。',h:['什麼時候、在哪裡','發生了什麼事','你的感受和學到的事'],s:'I will never forget the time when …'},
{t:'為什麼學英文',q:'Why are you learning English, and how do you practice?',z:'你為什麼學英文？怎麼練習？',h:['原因','每天怎麼練','希望半年後能做到什麼'],s:'I am learning English because …'},
{t:'介紹工作或學校',q:'Describe your job or your school to a visitor.',z:'向訪客介紹你的工作或學校。',h:['地點和規模','你負責或學習什麼','最喜歡和最困難的地方'],s:'Let me tell you about …'}];
