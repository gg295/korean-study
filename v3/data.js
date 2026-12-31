// Course content, based on Seoul National University Korean 1A (units 1–8).
// Vocab entries are "korean|english". Sentences are written for this app.
window.COURSE = [
{
  id: "r", title: "Review: units 1–4", ko: "복습", desc: "Greetings, things, places, everyday verbs",
  lessons: [
    { id: "r1", type: "vocab", title: "Greetings and people", words: [
      "안녕하세요|hello", "감사합니다|thank you", "죄송합니다|I'm sorry", "안녕히 가세요|goodbye (to someone leaving)",
      "안녕히 계세요|goodbye (when you leave)", "네|yes", "아니요|no", "학생|student", "선생님|teacher",
      "회사원|office worker", "의사|doctor", "한국 사람|Korean (person)", "친구|friend", "이름|name" ]},
    { id: "r2", type: "vocab", title: "Things and places", words: [
      "책|book", "가방|bag", "연필|pencil", "볼펜|ballpoint pen", "휴대폰|cell phone", "우산|umbrella",
      "시계|watch, clock", "물|water", "학교|school", "집|home, house", "도서관|library", "식당|restaurant",
      "화장실|restroom", "편의점|convenience store", "백화점|department store" ]},
    { id: "r3", type: "vocab", title: "Everyday verbs", words: [
      "가다|to go", "오다|to come", "먹다|to eat", "마시다|to drink", "보다|to see, to watch",
      "공부하다|to study", "일하다|to work", "만나다|to meet", "읽다|to read", "자다|to sleep",
      "사다|to buy", "쉬다|to rest", "좋아하다|to like" ]},
    { id: "r4", type: "grammar", title: "Basic sentences",
      tips: [
        ["N이에요 / 예요", "\"It is N / I am N\". After a consonant use 이에요, after a vowel use 예요: 학생이에요, 의사예요."],
        ["N이/가 있어요 / 없어요", "\"There is / I have\" and \"there isn't / I don't have\": 우산이 있어요. 시계가 없어요."],
        ["V-아요/어요", "Polite present. ㅏ/ㅗ stems take 아요 (가요, 봐요), others take 어요 (먹어요), 하다 becomes 해요."],
        ["N에 가요 · N에서 V", "에 marks where you go (학교에 가요). 에서 marks where an action happens (도서관에서 공부해요)."]
      ],
      sentences: [
        { ko: "저는 학생이에요.", en: "I am a student.", blank: "학생이에요", opts: ["학생예요", "학생이 있어요"] },
        { ko: "제 친구는 의사예요.", en: "My friend is a doctor.", blank: "의사예요", opts: ["의사이에요", "의사가 없어요"] },
        { ko: "가방에 책이 있어요.", en: "There is a book in the bag.", blank: "있어요", opts: ["이에요", "가요"] },
        { ko: "저는 우산이 없어요.", en: "I don't have an umbrella.", blank: "없어요", opts: ["예요", "먹어요"] },
        { ko: "저는 학교에 가요.", en: "I go to school.", blank: "학교에", opts: ["학교에서", "학교를"] },
        { ko: "도서관에서 책을 읽어요.", en: "I read a book at the library.", blank: "도서관에서", opts: ["도서관에", "도서관이"] },
        { ko: "식당에서 밥을 먹어요.", en: "I eat at a restaurant.", blank: "먹어요", opts: ["먹아요", "먹해요"] },
        { ko: "친구를 만나요.", en: "I meet a friend.", blank: "만나요", opts: ["만나어요", "만나해요"] },
        { ko: "한국어를 공부해요.", en: "I study Korean.", blank: "공부해요", opts: ["공부하어요", "공부아요"] },
        { ko: "화장실이 어디에 있어요?", en: "Where is the restroom?", blank: "어디에", opts: ["뭐", "누구"] }
      ]}
  ]
},
{
  id: "u5", title: "Unit 5 · Dates and the weekend", ko: "주말에 친구를 만났어요", desc: "Numbers, days, the past tense",
  lessons: [
    { id: "u5a", type: "vocab", title: "Numbers 1 (일, 이, 삼)", words: [
      "일|one (1)", "이|two (2)", "삼|three (3)", "사|four (4)", "오|five (5)", "육|six (6)",
      "칠|seven (7)", "팔|eight (8)", "구|nine (9)", "십|ten (10)", "백|hundred", "천|thousand", "만|ten thousand" ]},
    { id: "u5b", type: "vocab", title: "Days and time words", words: [
      "월요일|Monday", "화요일|Tuesday", "수요일|Wednesday", "목요일|Thursday", "금요일|Friday",
      "토요일|Saturday", "일요일|Sunday", "주말|weekend", "오늘|today", "어제|yesterday", "내일|tomorrow",
      "생일|birthday", "약속|plans, appointment", "시험|exam", "파티|party" ]},
    { id: "u5c", type: "vocab", title: "Months and dates", words: [
      "일월|January", "이월|February", "삼월|March", "사월|April", "오월|May", "유월|June",
      "칠월|July", "팔월|August", "구월|September", "시월|October", "십일월|November", "십이월|December",
      "몇 월|which month", "며칠|what day (date)" ]},
    { id: "u5d", type: "grammar", title: "Dates, 에, past tense, -고",
      tips: [
        ["Dates", "Month + 월, day + 일 with Sino numbers: 오월 구일 (May 9). June is 유월 and October is 시월. Ask 몇 월 며칠이에요?"],
        ["N에 (time)", "에 after a time word means \"on / at\": 금요일에, 주말에, 오월 구일에. Not used with 오늘, 어제, 내일."],
        ["V-았/었-", "Past tense. ㅏ/ㅗ stems: 갔어요, 봤어요. Others: 먹었어요, 읽었어요. 하다 → 했어요."],
        ["V-고", "\"and then\": joins two actions. 영화를 보고 쇼핑했어요."]
      ],
      sentences: [
        { ko: "오늘은 오월 구일이에요.", en: "Today is May 9th.", blank: "오월 구일", opts: ["오월 아홉일", "다섯 월 구일"] },
        { ko: "생일이 몇 월 며칠이에요?", en: "What is the date of your birthday?", blank: "몇 월 며칠", opts: ["몇 시", "어디"] },
        { ko: "유월에 시험이 있어요.", en: "I have an exam in June.", blank: "유월에", opts: ["육월에", "유월을"] },
        { ko: "금요일에 파티가 있어요.", en: "There is a party on Friday.", blank: "금요일에", opts: ["금요일이", "금요일에서"] },
        { ko: "주말에 친구를 만났어요.", en: "I met a friend over the weekend.", blank: "만났어요", opts: ["만나요", "만났어었요"] },
        { ko: "어제 집에서 쉬었어요.", en: "I rested at home yesterday.", blank: "쉬었어요", opts: ["쉬았어요", "쉬어요"] },
        { ko: "어제 뭐 했어요?", en: "What did you do yesterday?", blank: "했어요", opts: ["해요", "하었어요"] },
        { ko: "영화를 보고 쇼핑했어요.", en: "I watched a movie and went shopping.", blank: "보고", opts: ["봤고", "보지만"] },
        { ko: "밥을 먹고 공부했어요.", en: "I ate and then studied.", blank: "먹고", opts: ["먹어요", "먹지만"] },
        { ko: "토요일에 약속이 있어요.", en: "I have plans on Saturday.", blank: "약속이", opts: ["약속을", "약속에서"] }
      ]},
    { id: "u5e", type: "dialog", title: "Talk: weekend plans", lines: [
      ["민수", "오월 구일에 시간 있어요?", "Do you have time on May 9th?"],
      ["아키라", "구일이 무슨 요일이에요?", "What day of the week is the 9th?"],
      ["민수", "금요일이에요. 금요일에 파티를 해요.", "It's Friday. I'm having a party on Friday."],
      ["아키라", "미안해요. 금요일에 약속이 있어요.", "Sorry. I have plans on Friday."],
      ["민수", "주말에 뭐 했어요?", "What did you do over the weekend?"],
      ["아키라", "친구하고 영화를 보고 쇼핑했어요.", "I watched a movie with a friend and went shopping."]
    ]}
  ]
},
{
  id: "u6", title: "Unit 6 · How much is it?", ko: "얼마예요?", desc: "Food, native numbers, prices, ordering",
  lessons: [
    { id: "u6a", type: "vocab", title: "Korean food", words: [
      "갈비탕|beef-rib soup", "김밥|seaweed rice roll", "김치|kimchi", "김치찌개|kimchi stew", "냉면|cold noodles",
      "라면|ramen", "불고기|bulgogi (marinated beef)", "비빔밥|bibimbap", "샌드위치|sandwich",
      "스파게티|spaghetti", "피자|pizza", "햄버거|hamburger" ]},
    { id: "u6b", type: "vocab", title: "Fruit and drinks", words: [
      "귤|mandarin orange", "딸기|strawberry", "사과|apple", "수박|watermelon", "커피|coffee",
      "콜라|cola", "주스|juice", "우유|milk", "빵|bread", "맛있다|to be tasty", "맛없다|to taste bad", "메뉴판|menu" ]},
    { id: "u6c", type: "vocab", title: "Numbers 2 (하나, 둘, 셋)", words: [
      "하나|one (native)", "둘|two (native)", "셋|three (native)", "넷|four (native)", "다섯|five (native)",
      "여섯|six (native)", "일곱|seven (native)", "여덟|eight (native)", "아홉|nine (native)", "열|ten (native)",
      "개|counter: items", "병|counter: bottles", "잔|counter: cups", "그릇|counter: bowls" ]},
    { id: "u6d", type: "vocab", title: "Money", words: [
      "얼마|how much", "십 원|10 won", "오십 원|50 won", "백 원|100 won", "오백 원|500 won",
      "천 원|1,000 won", "오천 원|5,000 won", "만 원|10,000 won", "오만 원|50,000 won", "이천 원|2,000 won" ]},
    { id: "u6e", type: "grammar", title: "Ordering and counting",
      tips: [
        ["V-(으)세요", "Polite request: \"please do\". Vowel stem + 세요 (오세요, 주세요), consonant stem + 으세요 (앉으세요)."],
        ["Counters", "Native number + counter. 하나, 둘, 셋, 넷 shorten to 한, 두, 세, 네: 사과 세 개, 콜라 두 병, 커피 한 잔, 비빔밥 한 그릇."],
        ["N이/가 A-아/어요", "Describing: 김치가 맛있어요. 사과가 비싸요."],
        ["N도", "\"also, too\". Replaces 이/가 and 을/를: 사과도 주세요."],
        ["Prices", "Prices use Sino numbers + 원: 오천 원, 이천 원. 얼마예요? = How much is it?"]
      ],
      sentences: [
        { ko: "여기 앉으세요.", en: "Please have a seat here.", blank: "앉으세요", opts: ["앉세요", "앉아세요"] },
        { ko: "메뉴판 좀 주세요.", en: "Please give me a menu.", blank: "주세요", opts: ["주으세요", "줘요세요"] },
        { ko: "잠깐만 기다리세요.", en: "Please wait a moment.", blank: "기다리세요", opts: ["기다리으세요", "기다려세요"] },
        { ko: "비빔밥 한 그릇 주세요.", en: "One bowl of bibimbap, please.", blank: "한 그릇", opts: ["하나 그릇", "일 그릇"] },
        { ko: "사과 세 개 주세요.", en: "Three apples, please.", blank: "세 개", opts: ["셋 개", "삼 개"] },
        { ko: "콜라 두 병 주세요.", en: "Two bottles of cola, please.", blank: "두 병", opts: ["둘 병", "이 병"] },
        { ko: "커피 한 잔 주세요.", en: "One cup of coffee, please.", blank: "한 잔", opts: ["하나 잔", "한 그릇"] },
        { ko: "이 김치가 맛있어요.", en: "This kimchi is tasty.", blank: "맛있어요", opts: ["맛있아요", "맛있해요"] },
        { ko: "사과도 주세요.", en: "Give me apples, too.", blank: "사과도", opts: ["사과를도", "사과가"] },
        { ko: "귤 여섯 개에 오천 원이에요.", en: "It's 5,000 won for six mandarins.", blank: "오천 원", opts: ["다섯 천 원", "오 천원 개"] },
        { ko: "이 딸기 얼마예요?", en: "How much are these strawberries?", blank: "얼마예요", opts: ["뭐예요", "어디예요"] }
      ]},
    { id: "u6f", type: "dialog", title: "Talk: restaurant and market", lines: [
      ["직원", "어서 오세요. 여기 앉으세요.", "Welcome. Please sit here."],
      ["스티븐", "메뉴판 좀 주세요.", "Please give me a menu."],
      ["직원", "네, 여기 있어요.", "Okay, here you are."],
      ["스티븐", "유진 씨는 뭐 좋아해요?", "What do you like, Yujin?"],
      ["유진", "저는 비빔밥을 좋아해요.", "I like bibimbap."],
      ["스티븐", "그럼 비빔밥 한 그릇하고 갈비탕 한 그릇 주세요.", "Then one bibimbap and one galbitang, please."],
      ["마리코", "아저씨, 귤 얼마예요?", "Sir, how much are the mandarins?"],
      ["아저씨", "여섯 개에 오천 원이에요.", "Six for 5,000 won."],
      ["마리코", "그럼 귤 여섯 개 주세요. 사과도 세 개 주세요.", "Then six mandarins, please. And three apples too."],
      ["아저씨", "네, 여기 있어요. 또 오세요.", "Okay, here you are. Come again."]
    ]}
  ]
},
{
  id: "u7", title: "Unit 7 · How is the weather?", ko: "날씨가 어떻습니까?", desc: "Weather, seasons, ㅂ irregulars, -지만, -습니다",
  lessons: [
    { id: "u7a", type: "vocab", title: "Weather", words: [
      "날씨|weather", "눈이 오다|to snow", "비가 오다|to rain", "덥다|to be hot", "춥다|to be cold",
      "따뜻하다|to be warm", "시원하다|to be cool, refreshing", "맑다|to be clear (sky)", "흐리다|to be cloudy",
      "바람이 불다|the wind blows" ]},
    { id: "u7b", type: "vocab", title: "Seasons and travel", words: [
      "계절|season", "봄|spring", "여름|summer", "가을|autumn", "겨울|winter", "고향|hometown",
      "여행|trip, travel", "스키를 타다|to ski", "어떻다|to be how", "좋다|to be good" ]},
    { id: "u7c", type: "vocab", title: "Describing words", words: [
      "가볍다|to be light", "무겁다|to be heavy", "쉽다|to be easy", "어렵다|to be difficult",
      "맵다|to be spicy", "재미있다|to be fun, interesting", "비싸다|to be expensive", "싸다|to be cheap",
      "크다|to be big", "작다|to be small" ]},
    { id: "u7d", type: "grammar", title: "ㅂ irregular verbs",
      tips: [
        ["ㅂ irregular", "When most adjectives ending in ㅂ meet a vowel ending, ㅂ becomes 우: 덥다 → 더워요, 춥다 → 추워요, 맵다 → 매워요, 어렵다 → 어려워요."],
        ["Past tense too", "덥다 → 더웠어요, 춥다 → 추웠어요."],
        ["Watch out", "Some ㅂ verbs are regular: 입다 (to wear) → 입어요, 좁다 → 좁아요."]
      ],
      sentences: [
        { ko: "오늘은 날씨가 더워요.", en: "The weather is hot today.", blank: "더워요", opts: ["덥어요", "더바요"] },
        { ko: "겨울에는 정말 추워요.", en: "It's really cold in winter.", blank: "추워요", opts: ["춥어요", "추와요"] },
        { ko: "김치찌개가 매워요.", en: "The kimchi stew is spicy.", blank: "매워요", opts: ["맵어요", "매와요"] },
        { ko: "한국어가 어려워요?", en: "Is Korean difficult?", blank: "어려워요", opts: ["어렵어요", "어려와요"] },
        { ko: "아니요, 쉬워요.", en: "No, it's easy.", blank: "쉬워요", opts: ["쉽어요", "쉬와요"] },
        { ko: "가방이 무거워요.", en: "The bag is heavy.", blank: "무거워요", opts: ["무겁어요", "무거와요"] },
        { ko: "이 우산은 가벼워요.", en: "This umbrella is light.", blank: "가벼워요", opts: ["가볍어요", "가벼와요"] },
        { ko: "어제는 더웠어요.", en: "It was hot yesterday.", blank: "더웠어요", opts: ["덥었어요", "더워요"] },
        { ko: "어제도 추웠어요.", en: "It was cold yesterday too.", blank: "추웠어요", opts: ["춥었어요", "추워요"] }
      ]},
    { id: "u7e", type: "grammar", title: "-지만, -고 and -습니다",
      tips: [
        ["A/V-지만", "\"but\": 김치는 맵지만 맛있어요. 한국어는 어렵지만 재미있어요."],
        ["A/V-고", "\"and\" for describing: 날씨가 맑고 따뜻해요. 봄은 따뜻하고 가을은 시원해요."],
        ["A/V-습니다 / ㅂ니다", "Formal polite style, used in news and presentations. Consonant stem + 습니다 (덥습니다), vowel stem + ㅂ니다 (옵니다). Questions: -습니까? / -ㅂ니까?"]
      ],
      sentences: [
        { ko: "김치는 맵지만 맛있어요.", en: "Kimchi is spicy but tasty.", blank: "맵지만", opts: ["맵고", "매워지만"] },
        { ko: "한국어는 어렵지만 재미있어요.", en: "Korean is difficult but fun.", blank: "어렵지만", opts: ["어려워지만", "어렵고서"] },
        { ko: "어제는 더웠지만 오늘은 안 더워요.", en: "It was hot yesterday, but it isn't hot today.", blank: "더웠지만", opts: ["덥지만었", "더워고"] },
        { ko: "날씨가 맑고 따뜻해요.", en: "The weather is clear and warm.", blank: "맑고", opts: ["맑지만", "맑아고"] },
        { ko: "봄은 따뜻하고 가을은 시원해요.", en: "Spring is warm and autumn is cool.", blank: "따뜻하고", opts: ["따뜻해고", "따뜻하지만"] },
        { ko: "오늘 서울은 비가 옵니다.", en: "It is raining in Seoul today.", blank: "옵니다", opts: ["오습니다", "와니다"] },
        { ko: "날씨가 어떻습니까?", en: "How is the weather?", blank: "어떻습니까", opts: ["어떻ㅂ니까", "어떡습니까"] },
        { ko: "제 고향은 파리입니다.", en: "My hometown is Paris.", blank: "파리입니다", opts: ["파리습니다", "파리ㅂ니다"] },
        { ko: "겨울에는 눈이 오고 춥습니다.", en: "In winter it snows and it's cold.", blank: "춥습니다", opts: ["추웁니다", "춥니다"] },
        { ko: "사람들이 스키를 탑니다.", en: "People go skiing.", blank: "탑니다", opts: ["타습니다", "탔니다"] }
      ]},
    { id: "u7f", type: "dialog", title: "Talk: weather in Seoul and Tokyo", lines: [
      ["아키라", "오늘 서울 날씨가 어때요?", "How is the weather in Seoul today?"],
      ["민수", "더워요. 도쿄도 더워요?", "It's hot. Is it hot in Tokyo too?"],
      ["아키라", "아니요. 어제는 더웠지만 오늘은 안 더워요.", "No. It was hot yesterday but it isn't hot today."],
      ["민수", "그래요? 서울에 언제 와요?", "Really? When are you coming to Seoul?"],
      ["아키라", "토요일에 가요.", "I'm going on Saturday."],
      ["민수", "그럼 조심히 오세요.", "Then have a safe trip here."]
    ]},
    { id: "u7g", type: "vocab", title: "Seasonal food", words: [
      "삼계탕|ginseng chicken soup (summer)", "팥빙수|shaved ice with red beans (summer)", "호떡|sweet filled pancake (winter)",
      "떡국|rice-cake soup (New Year)", "군고구마|roasted sweet potato (winter)", "떡|rice cake" ]}
  ]
},
{
  id: "u8", title: "Unit 8 · Shall we watch a movie?", ko: "영화 볼까요?", desc: "Leisure, suggestions, ㄷ irregulars, -네요",
  lessons: [
    { id: "u8a", type: "vocab", title: "Sports and games", words: [
      "게임을 하다|to play a game", "골프를 치다|to play golf", "기타를 치다|to play the guitar",
      "농구를 하다|to play basketball", "당구를 치다|to play billiards", "스케이트를 타다|to skate",
      "자전거를 타다|to ride a bicycle", "축구를 하다|to play soccer", "테니스를 치다|to play tennis",
      "피아노를 치다|to play the piano" ]},
    { id: "u8b", type: "vocab", title: "Free time", words: [
      "낮잠을 자다|to take a nap", "노래방에 가다|to go to a singing room", "등산을 하다|to go hiking",
      "산책을 하다|to take a walk", "여행을 하다|to travel", "찜질방에 가다|to go to a Korean sauna",
      "영화를 보다|to watch a movie", "같이|together", "심심하다|to be bored", "다음에|next time",
      "가깝다|to be close", "걷다|to walk" ]},
    { id: "u8c", type: "grammar", title: "Suggestions: -(으)ㄹ까요?",
      tips: [
        ["V-(으)ㄹ까요?", "\"Shall we...?\" Vowel stem + ㄹ까요 (볼까요, 탈까요), consonant stem + 을까요 (먹을까요). Answer with 좋아요 or 네, 같이 V-아/어요."],
        ["이 / 그 / 저 N", "이 = this (near me), 그 = that (near you, or just mentioned), 저 = that over there: 이 영화, 그 사람, 저 식당."]
      ],
      sentences: [
        { ko: "주말에 같이 영화 볼까요?", en: "Shall we watch a movie together this weekend?", blank: "볼까요", opts: ["보을까요", "봤까요"] },
        { ko: "어디에서 탈까요?", en: "Where shall we ride?", blank: "탈까요", opts: ["타을까요", "탔을까요"] },
        { ko: "점심에 뭐 먹을까요?", en: "What shall we eat for lunch?", blank: "먹을까요", opts: ["먹ㄹ까요", "먹까요"] },
        { ko: "토요일에 자전거를 탈까요?", en: "Shall we ride bicycles on Saturday?", blank: "자전거를", opts: ["자전거에", "자전거가"] },
        { ko: "좋아요. 같이 가요.", en: "Sounds good. Let's go together.", blank: "같이", opts: ["다음에", "어제"] },
        { ko: "이 영화 재미있어요?", en: "Is this movie fun?", blank: "이", opts: ["저기", "여기"] },
        { ko: "저 식당에서 먹을까요?", en: "Shall we eat at that restaurant over there?", blank: "저", opts: ["저는", "제"] },
        { ko: "다음에 또 올까요?", en: "Shall we come again next time?", blank: "올까요", opts: ["오을까요", "왔까요"] }
      ]},
    { id: "u8d", type: "grammar", title: "ㄷ irregular and -네요",
      tips: [
        ["ㄷ irregular", "Some verbs ending in ㄷ change ㄷ to ㄹ before a vowel: 걷다 → 걸어요, 듣다 → 들어요, 묻다 → 물어요. 받다 and 닫다 stay regular: 받아요, 닫아요."],
        ["A/V-네요", "Surprise or discovery, like \"Oh, it's...!\": 정말 시원하네요! 한국어를 잘하네요. ㄹ stems drop ㄹ: 멀다 → 머네요."]
      ],
      sentences: [
        { ko: "가까워요. 걸어서 가요.", en: "It's close. Let's walk there.", blank: "걸어서", opts: ["걷어서", "걸러서"] },
        { ko: "저는 매일 공원을 걸어요.", en: "I walk in the park every day.", blank: "걸어요", opts: ["걷어요", "걸러요"] },
        { ko: "음악을 들어요.", en: "I listen to music.", blank: "들어요", opts: ["듣어요", "들러요"] },
        { ko: "선생님께 물어요.", en: "I ask the teacher.", blank: "물어요", opts: ["묻어요", "물러요"] },
        { ko: "생일 선물을 받았어요.", en: "I received a birthday present.", blank: "받았어요", opts: ["발았어요", "받었어요"] },
        { ko: "와, 정말 시원하네요!", en: "Wow, it's really refreshing!", blank: "시원하네요", opts: ["시원해네요", "시원하지만"] },
        { ko: "한국어를 정말 잘하네요.", en: "You speak Korean really well!", blank: "잘하네요", opts: ["잘해네요", "잘하고"] },
        { ko: "오늘 날씨가 좋네요.", en: "The weather is nice today!", blank: "좋네요", opts: ["좋아네요", "좋지만"] },
        { ko: "이 김치 정말 맵네요!", en: "This kimchi is really spicy!", blank: "맵네요", opts: ["매워네요", "매우네요"] }
      ]},
    { id: "u8e", type: "dialog", title: "Talk: a bike ride on the Han River", lines: [
      ["정우", "켈리 씨, 한국 생활이 어때요?", "Kelly, how is life in Korea?"],
      ["켈리", "한국어 공부는 재미있지만 주말에는 좀 심심해요.", "Studying Korean is fun, but weekends are a bit boring."],
      ["정우", "그래요? 그럼 주말에 같이 자전거를 탈까요?", "Really? Then shall we ride bikes together this weekend?"],
      ["켈리", "좋아요. 어디에서 탈까요?", "Sounds good. Where shall we ride?"],
      ["정우", "한강에서 타요.", "Let's ride at the Han River."],
      ["켈리", "그런데 거기에 어떻게 가요?", "By the way, how do we get there?"],
      ["정우", "가까워요. 걸어서 가요.", "It's close. Let's walk."],
      ["켈리", "와, 정말 시원하네요!", "Wow, it's really refreshing!"],
      ["정우", "다음에 또 올까요?", "Shall we come again next time?"],
      ["켈리", "네, 좋아요.", "Yes, sounds good."]
    ]}
  ]
}
];

// English for every fill-in-the-blank option, shown after answering.
// "✗" marks forms that are wrong or don't fit the sentence.
window.GLOSS = {
  "학생이에요": "am a student", "학생예요": "✗ after a consonant use 이에요", "학생이 있어요": "✗ \"there is a student\"",
  "의사예요": "is a doctor", "의사이에요": "✗ after a vowel use 예요", "의사가 없어요": "✗ \"there's no doctor\"",
  "있어요": "there is / have", "이에요": "✗ is (N이에요), not \"there is\"", "가요": "✗ goes",
  "없어요": "there isn't / don't have", "예요": "✗ is (N예요)", "먹어요": "eat(s)",
  "학교에": "to school", "학교에서": "✗ at school (where an action happens)", "학교를": "✗ school (as object)",
  "도서관에서": "at the library (action happens there)", "도서관에": "✗ to the library", "도서관이": "✗ the library (as subject)",
  "먹아요": "✗ 먹 takes 어요 → 먹어요", "먹해요": "✗ only 하다 verbs take 해요",
  "만나요": "meet(s)", "만나어요": "✗ ㅏ stem takes 아요 → 만나요", "만나해요": "✗ only 하다 verbs take 해요",
  "공부해요": "study", "공부하어요": "✗ 하다 becomes 해요", "공부아요": "✗ 하다 becomes 해요",
  "어디에": "where", "뭐": "✗ what", "누구": "✗ who",
  "오월 구일": "May 9th", "오월 아홉일": "✗ dates use Sino numbers: 구일", "다섯 월 구일": "✗ months use Sino numbers: 오월",
  "몇 월 며칠": "what month and day", "몇 시": "✗ what time", "어디": "✗ where",
  "유월에": "in June", "육월에": "✗ June is 유월, not 육월", "유월을": "✗ June (as object)",
  "금요일에": "on Friday", "금요일이": "✗ Friday (as subject)", "금요일에서": "✗ at Friday (place marker)",
  "만났어요": "met", "만나요": "meet (present)", "만났어었요": "✗ not a real form",
  "쉬었어요": "rested", "쉬았어요": "✗ ㅟ stem takes 었어요", "쉬어요": "rest (present)",
  "했어요": "did", "해요": "do (present)", "하었어요": "✗ 하다 past is 했어요",
  "보고": "watched and (then)", "봤고": "✗ -고 doesn't need the past form here", "보지만": "✗ watch but",
  "먹고": "ate and (then)", "먹지만": "✗ eat but",
  "약속이": "plans (subject of 있어요)", "약속을": "✗ plans (as object)", "약속에서": "✗ at the plans",
  "앉으세요": "please sit", "앉세요": "✗ consonant stem needs 으세요", "앉아세요": "✗ not a real form",
  "주세요": "please give", "주으세요": "✗ vowel stem takes 세요", "줘요세요": "✗ not a real form",
  "기다리세요": "please wait", "기다리으세요": "✗ vowel stem takes 세요", "기다려세요": "✗ not a real form",
  "한 그릇": "one bowl", "하나 그릇": "✗ 하나 shortens to 한 before a counter", "일 그릇": "✗ counters use native numbers: 한",
  "세 개": "three (items)", "셋 개": "✗ 셋 shortens to 세 before a counter", "삼 개": "✗ counters use native numbers: 세",
  "두 병": "two bottles", "둘 병": "✗ 둘 shortens to 두 before a counter", "이 병": "✗ counters use native numbers: 두",
  "한 잔": "one cup", "하나 잔": "✗ 하나 shortens to 한 before a counter", "한 그릇": "one bowl",
  "맛있어요": "is tasty", "맛있아요": "✗ 있 takes 어요", "맛있해요": "✗ only 하다 verbs take 해요",
  "사과도": "apples too", "사과를도": "✗ 도 replaces 를", "사과가": "✗ apples (as subject)",
  "오천 원": "5,000 won", "다섯 천 원": "✗ prices use Sino numbers: 오천", "오 천원 개": "✗ not how prices are said",
  "얼마예요": "how much is it", "뭐예요": "✗ what is it", "어디예요": "✗ where is it",
  "더워요": "is hot", "덥어요": "✗ ㅂ changes to 우: 더워요", "더바요": "✗ not a real form",
  "추워요": "is cold", "춥어요": "✗ ㅂ changes to 우: 추워요", "추와요": "✗ 우 + 어 = 워, not 와",
  "매워요": "is spicy", "맵어요": "✗ ㅂ changes to 우: 매워요", "매와요": "✗ 우 + 어 = 워, not 와",
  "어려워요": "is difficult", "어렵어요": "✗ ㅂ changes to 우: 어려워요", "어려와요": "✗ 우 + 어 = 워, not 와",
  "쉬워요": "is easy", "쉽어요": "✗ ㅂ changes to 우: 쉬워요", "쉬와요": "✗ 우 + 어 = 워, not 와",
  "무거워요": "is heavy", "무겁어요": "✗ ㅂ changes to 우: 무거워요", "무거와요": "✗ 우 + 어 = 워, not 와",
  "가벼워요": "is light", "가볍어요": "✗ ㅂ changes to 우: 가벼워요", "가벼와요": "✗ 우 + 어 = 워, not 와",
  "더웠어요": "was hot", "덥었어요": "✗ ㅂ changes to 우: 더웠어요",
  "추웠어요": "was cold", "춥었어요": "✗ ㅂ changes to 우: 추웠어요",
  "맵지만": "is spicy, but", "맵고": "✗ is spicy and", "매워지만": "✗ -지만 attaches to the stem: 맵지만",
  "어렵지만": "is difficult, but", "어려워지만": "✗ -지만 attaches to the stem: 어렵지만", "어렵고서": "✗ not used for describing",
  "더웠지만": "was hot, but", "덥지만었": "✗ not a real form", "더워고": "✗ -고 attaches to the stem: 덥고",
  "맑고": "is clear and", "맑지만": "✗ is clear, but", "맑아고": "✗ -고 attaches to the stem: 맑고",
  "따뜻하고": "is warm and", "따뜻해고": "✗ -고 attaches to the stem: 따뜻하고", "따뜻하지만": "✗ is warm, but",
  "옵니다": "comes (formal)", "오습니다": "✗ vowel stem takes ㅂ니다", "와니다": "✗ not a real form",
  "어떻습니까": "how is it? (formal)", "어떻ㅂ니까": "✗ consonant stem takes 습니까", "어떡습니까": "✗ misspelled stem 어떻-",
  "파리입니다": "is Paris (formal)", "파리습니다": "✗ nouns take 입니다", "파리ㅂ니다": "✗ nouns take 입니다",
  "춥습니다": "is cold (formal)", "추웁니다": "✗ ㅂ only changes before a vowel", "춥니다": "✗ consonant stem takes 습니다",
  "탑니다": "ride (formal)", "타습니다": "✗ vowel stem takes ㅂ니다", "탔니다": "✗ not a real form",
  "볼까요": "shall we watch?", "보을까요": "✗ vowel stem takes ㄹ까요", "봤까요": "✗ not a real form",
  "탈까요": "shall we ride?", "타을까요": "✗ vowel stem takes ㄹ까요", "탔을까요": "✗ \"do you think they rode?\"",
  "먹을까요": "shall we eat?", "먹ㄹ까요": "✗ consonant stem takes 을까요", "먹까요": "✗ not a real form",
  "자전거를": "bicycle (object of 타다)", "자전거에": "✗ to/on the bicycle", "자전거가": "✗ bicycle (as subject)",
  "같이": "together", "다음에": "✗ next time", "어제": "✗ yesterday",
  "이": "this", "저기": "✗ over there (place, not \"that N\")", "여기": "✗ here (place, not \"this N\")",
  "저": "that (over there)", "저는": "✗ I (topic)", "제": "✗ my",
  "올까요": "shall we come?", "오을까요": "✗ vowel stem takes ㄹ까요", "왔까요": "✗ not a real form",
  "걸어서": "by walking", "걷어서": "✗ ㄷ changes to ㄹ: 걸어서", "걸러서": "✗ filtering / skipping",
  "걸어요": "walk", "걷어요": "✗ ㄷ changes to ㄹ: 걸어요", "걸러요": "✗ filter / skip",
  "들어요": "listen", "듣어요": "✗ ㄷ changes to ㄹ: 들어요", "들러요": "✗ drop by",
  "물어요": "ask", "묻어요": "✗ ㄷ changes to ㄹ: 물어요", "물러요": "✗ is soft / step back",
  "받았어요": "received", "발았어요": "✗ 받다 is regular: 받았어요", "받었어요": "✗ ㅏ stem takes 았어요",
  "시원하네요": "is so refreshing!", "시원해네요": "✗ -네요 attaches to the stem", "시원하지만": "✗ is refreshing, but",
  "잘하네요": "you're so good at it!", "잘해네요": "✗ -네요 attaches to the stem", "잘하고": "✗ is good at it and",
  "좋네요": "is nice!", "좋아네요": "✗ -네요 attaches to the stem", "좋지만": "✗ is nice, but",
  "맵네요": "is so spicy!", "매워네요": "✗ -네요 attaches to the stem: 맵네요", "매우네요": "✗ 매우 means \"very\""
};
