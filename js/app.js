// =========================================================================
// 1. 확장 커리큘럼 데이터 (12 스테이지 · 120 레슨, 기존 콘텐츠·데이터 보존)
// =========================================================================
const STAGES = [
  { id: 1, badge: 'STAGE 01 · 히라가나', title: '히라가나 기초와 읽기', goal: 'あ행~ん, 탁음·반탁음·요음·촉음·장음 및 단어 읽기', unlockCond: '첫 단계 바로 시작 가능', lessonCount: 15 },
  { id: 2, badge: 'STAGE 02 · 가타카나', title: '가타카나와 외래어 읽기', goal: 'ア행~ン, 탁음·요음·장음 및 외래어 표기 읽기', unlockCond: 'STAGE 01 완료 후 개방', lessonCount: 12 },
  { id: 3, badge: 'STAGE 03 · 기초 단어와 표현', title: '기초 단어와 생활 표현', goal: '인사·사람·일상·장소 어휘 및 소리 내어 읽기', unlockCond: 'STAGE 02 완료 후 개방', lessonCount: 12 },
  { id: 4, badge: 'STAGE 04 · 명사와 기본 문장', title: '명사와 기본 문장', goal: 'Nは Nです·じゃありません·ですか 문장 구성', unlockCond: 'STAGE 03 완료 후 개방', lessonCount: 12 },
  { id: 5, badge: 'STAGE 05 · 조사와 문장 구조', title: '조사와 문장 구조', goal: 'は·が·を·に·で·も 등 기본 조사와 어순 연습', unlockCond: 'STAGE 04 완료 후 개방', lessonCount: 12 },
  { id: 6, badge: 'STAGE 06 · 동사와 활용', title: '동사와 활용', goal: 'ます형 기초와 동사 행동 표현 반복 연습', unlockCond: 'STAGE 05 완료 후 개방', lessonCount: 15 },
  { id: 7, badge: 'STAGE 07 · 형용사와 상태 표현', title: '형용사와 상태 표현', goal: 'い형용사·な형용사 성질과 상태 묘사', unlockCond: 'STAGE 06 완료 후 개방', lessonCount: 10 },
  { id: 8, badge: 'STAGE 08 · 시제와 부정 표현', title: '시제와 부정 표현', goal: '현재·과거·부정·과거 부정 형태 구분과 활용', unlockCond: 'STAGE 07 완료 후 개방', lessonCount: 10 },
  { id: 9, badge: 'STAGE 09 · 일상 회화', title: '일상 회화', goal: '자기소개·질문·제안·감정 대화 표현', unlockCond: 'STAGE 08 완료 후 개방', lessonCount: 10 },
  { id: 10, badge: 'STAGE 10 · 기초 독해와 듣기', title: '기초 독해와 듣기', goal: '짧은 문장 이해와 듣고 의미 고르기', unlockCond: 'STAGE 09 완료 후 개방', lessonCount: 7 },
  { id: 11, badge: 'STAGE 11 · 기초 한자와 어휘 확장', title: '기초 한자와 어휘 확장', goal: '수·날짜·자연·생활 한자와 어휘 확장', unlockCond: 'STAGE 10 완료 후 개방', lessonCount: 8 },
  { id: 12, badge: 'STAGE 12 · 종합 복습과 N5 기초', title: '종합 복습과 N5 기초', goal: '문자·어휘·문법·독해·듣기 전 범위 종합 점검', unlockCond: 'STAGE 11 완료 후 개방', lessonCount: 7 }
];

const LESSON_TITLES_BY_STAGE = {
  1: [
    'あ행 익히기 (あ・い・う・え・お)',
    'か행 익히기 (か・き・く・け・こ)',
    'さ행 익히기 (さ・し・す・せ・そ)',
    'た행 익히기 (た・ち・つ・て・と)',
    'な행 익히기 (な・に・ぬ・ね・の)',
    'は행 익히기 (は・ひ・ふ・へ・ほ)',
    'ま행 익히기 (ま・み・む・め・も)',
    'や행 익히기 (や・ゆ・よ)',
    'ら행 익히기 (ら・り・る・れ・ろ)',
    'わ행과 ん (わ・を・ん)',
    '탁음과 반탁음 (が・ざ・だ・ば・ぱ)',
    '요음 익히기 (きゃ・しゅ・ちょ 등)',
    '촉음과 장음 (っ・ー 발음 구분)',
    '히라가나 단어 읽기와 의미 연결',
    '히라가나 종합 복습 및 평가'
  ],
  2: [
    '가타카나 ア행 익히기',
    '가타카나 カ행 익히기',
    '가타카나 サ행 익히기',
    '가타카나 タ행·ナ행 익히기',
    '가타카나 ハ행·マ행 익히기',
    '가타카나 야행·ラ행·ワ행·ン',
    '가타카나 탁음과 반탁음',
    '가타카나 요음과 장음(ー)',
    '비슷한 히라가나·가타카나 구분',
    '외래어 단어 읽기 (음식·음료)',
    '외래어 단어 읽기 (생활·장소)',
    '가타카나 종합 복습 및 평가'
  ],
  3: [
    '아침·낮·저녁 인사 표현',
    '감사·사과·부탁 기본 인사',
    '나·상대·호칭 어휘',
    '가족과 사람 관련 단어',
    '학교와 공부 관련 어휘',
    '음식과 음료 기초 단어',
    '장소와 이동 관련 단어',
    '시간·오늘·어제·내일 표현',
    '일상 물건 이름 익히기',
    '소리 내어 읽기 연습 (인사·일상)',
    '기초 단어 연결 및 의미 복습',
    '기초 단어와 표현 단원 평가'
  ],
  4: [
    '명사 문장 기본 (〜です)',
    '정중한 부정문 (〜じゃありません)',
    '의문문 만들기 (〜ですか)',
    '부정 의문문과 응답 표현',
    '자기소개 문장 만들기',
    '국적과 직업 말하기',
    '지시어 기초 (これ・それ・あれ)',
    '장소 지시어 (ここ・そこ・あそこ)',
    '소유 표현 (の 조사 연결)',
    '명사 문장 순서 배열 연습',
    '짧은 대화로 명사 문장 익히기',
    '명사와 기본 문장 단원 평가'
  ],
  5: [
    '주제 조사 は와 주어 조사 が',
    '목적어 조사 を 연습',
    '장소·시간 조사 に 활용',
    '행위 장소·수단 조사 で 활용',
    '함께·병렬 조사 と・も 익히기',
    '방향과 출발점 표현 복습',
    '빈칸에 알맞은 조사 넣기',
    '조사 차이 비교 및 오류 찾기',
    '문장 성분 순서 배열하기',
    '한국어 문장을 일본어로 바꾸기',
    '누적 조사·문장 구조 복습',
    '조사와 문장 구조 단원 평가'
  ],
  6: [
    '동사 ます형 입문',
    '일어나다·자다·일하다 동사',
    '먹다·마시다·보다·듣다 동사',
    '가다·오다·돌아오다 이동 동사',
    '사다·주다·받다·읽다·쓰다 동사',
    '공부하다·만나다·쉬다 동사',
    '동사 문장과 목적어(を) 결합',
    '장소와 동사(に・で) 결합',
    '빈칸에 동사·조사 채우기',
    '동사 구문 순서 배열하기',
    '듣고 알맞은 행동 고르기',
    '한국어 행동 문장 작문하기',
    '동사 활용 문맥 연습',
    '동사 누적 복습',
    '동사와 활용 단원 평가'
  ],
  7: [
    'い형용사 기초와 뜻 익히기',
    '맛있다·즐겁다·바쁘다 등 감정·상태',
    '크다·작다·높다·새롭다 등 성질',
    'な형용사 기초와 な 연결 규칙',
    '좋아하다(すき)・싫어하다(きらい) 표현',
    'い형용사와 な형용사 구분 연습',
    '형용사로 명사 꾸미기',
    '빈칸에 형용사 활용 넣기',
    '형용사 문장 독해와 해석',
    '형용사와 상태 표현 단원 평가'
  ],
  8: [
    '현재·미래 긍정(〜ます) 복습',
    '현재·미래 부정(〜ません) 만들기',
    '과거 긍정(〜ました) 만들기',
    '과거 부정(〜ませんでした) 만들기',
    '명사·형용사 현재 부정(〜じゃありません)',
    '어제와 오늘 시제 구분 연습',
    '시제에 맞게 문장 고치기',
    '듣고 현재·과거 시제 구분하기',
    '시제·부정 문장 배열과 작문',
    '시제와 부정 표현 단원 평가'
  ],
  9: [
    '첫 만남 인사 회화',
    '안부 묻고 답하기',
    '식당·카페에서 주문하기',
    '위치와 길 묻고 안내하기',
    '함께 하자고 권유하기 (〜ませんか)',
    '선호와 느낌 나누기',
    '간단한 부탁과 확인 표현',
    '대화 속 핵심 표현 고르기',
    '상황에 맞는 대답 선택하기',
    '일상 회화 종합 단원 평가'
  ],
  10: [
    '짧은 소개글 읽고 이해하기',
    '일과 기록 읽고 핵심 파악하기',
    '메모·안내문 읽고 세부 정보 찾기',
    '인사·질문 음성 듣고 뜻 고르기',
    '짧은 대화 듣고 상황 파악하기',
    '문장 해석 및 틀린 부분 찾기',
    '기초 독해와 듣기 단원 평가'
  ],
  11: [
    '숫자와 날(日)·월(月) 한자',
    '요일 한자 (월~일) 읽기',
    '자연 한자 (山·川·水·火)',
    '생활·장소 한자 (人·本·校·休)',
    '한자 단어 읽기와 히라가나 연결',
    '문장 속 기초 한자 읽기',
    '어휘 확장 및 유의·대조 표현',
    '기초 한자와 어휘 확장 단원 평가'
  ],
  12: [
    '문자(히라가나·가타카나) 총복습',
    '기초 어휘와 표현 총복습',
    '명사·조사·시제 문법 총복습',
    '동사·형용사 활용 총복습',
    '종합 독해와 문장 만들기',
    '종합 듣기와 의미 연결',
    'JLPT N5 기초 최종 종합 평가'
  ]
};

const KANA_ROWS = {
  1: [
    { ch: 'あ', ro: 'a', ex: 'あさ 아침' },
    { ch: 'い', ro: 'i', ex: 'いぬ 개' },
    { ch: 'う', ro: 'u', ex: 'うみ 바다' },
    { ch: 'え', ro: 'e', ex: 'えき 역' },
    { ch: 'お', ro: 'o', ex: 'おと 소리' }
  ],
  2: [
    { ch: 'か', ro: 'ka', ex: 'かさ 우산' },
    { ch: 'き', ro: 'ki', ex: 'きいろ 노랑' },
    { ch: 'く', ro: 'ku', ex: 'くつ 신발' },
    { ch: 'け', ro: 'ke', ex: 'けさ 오늘 아침' },
    { ch: 'こ', ro: 'ko', ex: 'こども 아이' }
  ],
  3: [
    { ch: 'さ', ro: 'sa', ex: 'さかな 물고기' },
    { ch: 'し', ro: 'shi', ex: 'しお 소금' },
    { ch: 'す', ro: 'su', ex: 'すし 초밥' },
    { ch: 'せ', ro: 'se', ex: 'せんせい 선생님' },
    { ch: 'そ', ro: 'so', ex: 'そら 하늘' }
  ],
  4: [
    { ch: 'た', ro: 'ta', ex: 'たべる 먹다' },
    { ch: 'ち', ro: 'chi', ex: 'ちず 지도' },
    { ch: 'つ', ro: 'tsu', ex: 'つくえ 책상' },
    { ch: 'て', ro: 'te', ex: 'てがみ 편지' },
    { ch: 'と', ro: 'to', ex: 'とけ이 시계' }
  ],
  5: [
    { ch: 'な', ro: 'na', ex: 'なまえ 이름' },
    { ch: 'に', ro: 'ni', ex: 'にく 고기' },
    { ch: 'ぬ', ro: 'nu', ex: 'ぬう 꿰매다' },
    { ch: 'ね', ro: 'ne', ex: 'ねこ 고양이' },
    { ch: 'の', ro: 'no', ex: 'のみもの 음료' }
  ],
  6: [
    { ch: 'は', ro: 'ha/wa', ex: 'はな 꽃' },
    { ch: 'ひ', ro: 'hi', ex: 'ひと 사람' },
    { ch: 'ふ', ro: 'fu', ex: 'ふね 배' },
    { ch: 'へ', ro: 'he', ex: 'へや 방' },
    { ch: 'ほ', ro: 'ho', ex: 'ほん 책' }
  ],
  7: [
    { ch: 'ま', ro: 'ma', ex: 'まど 창문' },
    { ch: 'み', ro: 'mi', ex: 'みず 물' },
    { ch: 'む', ro: 'mu', ex: 'むし 벌레' },
    { ch: 'め', ro: 'me', ex: 'め가네 안경' },
    { ch: 'も', ro: 'mo', ex: 'もも 복숭아' }
  ],
  8: [
    { ch: 'や', ro: 'ya', ex: 'やま 산' },
    { ch: 'ゆ', ro: 'yu', ex: 'ゆき 눈' },
    { ch: 'よ', ro: 'yo', ex: 'よる 밤' }
  ],
  9: [
    { ch: 'ら', ro: 'ra', ex: 'らいしゅう 다음 주' },
    { ch: 'り', ro: 'ri', ex: 'りんご 사과' },
    { ch: 'る', ro: 'ru', ex: 'るす 부재' },
    { ch: 'れ', ro: 're', ex: 'れきし 역사' },
    { ch: 'ろ', ro: 'ro', ex: 'ろうか 복도' }
  ],
  10: [
    { ch: 'わ', ro: 'wa', ex: 'わたし 나/저' },
    { ch: 'を', ro: 'o(조사)', ex: 'みずを のむ' },
    { ch: 'ん', ro: 'n(받침)', ex: 'ほん 책' }
  ],
  11: [
    { ch: 'が', ro: 'ga', ex: 'がっこう 학교' },
    { ch: 'ざ', ro: 'za', ex: 'ざっし 잡지' },
    { ch: 'だ', ro: 'da', ex: 'だいがく 대학' },
    { ch: 'ば', ro: 'ba', ex: 'ばんごはん 저녁밥' },
    { ch: 'ぱ', ro: 'pa', ex: 'ぱん 빵' }
  ],
  12: [
    { ch: 'きゃ', ro: 'kya', ex: 'きゃく 손님' },
    { ch: 'しゃ', ro: 'sha', ex: 'しゃしん 사진' },
    { ch: 'ちゃ', ro: 'cha', ex: 'ちゃいろ 갈색' },
    { ch: 'にゃ', ro: 'nya', ex: 'にゃんこ 고양이 애칭' },
    { ch: 'りょ', ro: 'ryo', ex: 'りょこう 여행' }
  ],
  13: [
    { ch: 'きって', ro: 'kitte', ex: '우표(촉음 っ)' },
    { ch: 'がっこう', ro: 'gakkou', ex: '학교(촉음+장음)' },
    { ch: 'きょう', ro: 'kyou', ex: '오늘(장음)' },
    { ch: 'おかあさん', ro: 'okaasan', ex: '어머니(장음)' }
  ]
};

const KATA_ROWS = [
  { ch: 'ア', ro: 'a', ex: 'アイス 아이스크림' },
  { ch: 'カ', ro: 'ka', ex: 'カメラ 카메라' },
  { ch: 'サ', ro: 'sa', ex: 'サラダ 샐러드' },
  { ch: 'タ', ro: 'ta', ex: 'タクシー 택시' },
  { ch: 'ナ', ro: 'na', ex: 'ナイフ 나이프' },
  { ch: 'ハ', ro: 'ha', ex: 'ハンバーガー 햄버거' },
  { ch: 'マ', ro: 'ma', ex: 'マンゴー 망고' },
  { ch: 'ヤ', ro: 'ya', ex: 'ヤング 영/젊은' },
  { ch: 'ラ', ro: 'ra', ex: 'ラジオ 라디오' },
  { ch: 'ワ', ro: 'wa', ex: 'ワイン 와인' },
  { ch: 'ガ', ro: 'ga', ex: 'ギター 기타' },
  { ch: 'パン', ro: 'pan', ex: 'パン 빵(ン)' }
];

const VOCAB_CATEGORIES = ['전체', '인사', '사람', '학교', '숫자', '음식', '장소', '일상', '형용사', '기타'];

const VOCAB_DATA = [
  { id: 'v1', category: '기타', jp: '水 (みず)', speak: 'みず', read: '미즈 (mizu)', mean: '물', pos: '명사', ex: 'みずを のみます。', exMean: '물을 마십니다.', lessonId: 1 },
  { id: 'v2', category: '일상', jp: '朝 (あさ)', speak: 'あさ', read: '아사 (asa)', mean: '아침', pos: '명사', ex: 'あさ おきます。', exMean: '아침에 일어납니다.', lessonId: 1 },
  { id: 'v5', category: '기타', jp: '傘 (かさ)', speak: 'かさ', read: '카사 (kasa)', mean: '우산', pos: '명사', ex: 'かさを もっていきます。', exMean: '우산을 가지고 갑니다.', lessonId: 2 },
  { id: 'v7', category: '사람', jp: '名前 (なまえ)', speak: 'なまえ', read: '나마에 (namae)', mean: '이름', pos: '명사', ex: 'おなまえは なんですか。', exMean: '이름이 무엇입니까?', lessonId: 5 },
  { id: 'v8', category: '사람', jp: '私 (わたし)', speak: 'わたし', read: '와타시 (watashi)', mean: '나, 저', pos: '대명사', ex: 'わたしは がくせいです。', exMean: '저는 학생입니다.', lessonId: 10 },
  { id: 'v9', category: '학교', jp: '学生 (がくせい)', speak: 'がくせい', read: '가쿠세이 (gakusei)', mean: '학생', pos: '명사', ex: 'わたしは だいがくせいです。', exMean: '저는 대학생입니다.', lessonId: 39 },
  { id: 'v10', category: '학교', jp: '先生 (せんせい)', speak: 'せんせい', read: '센세이 (sensei)', mean: '선생님', pos: '명사', ex: 'あのひとは せんせいです。', exMean: '저분은 선생님입니다.', lessonId: 39 },
  { id: 'v14', category: '인사', jp: 'おはよう', speak: 'おはよう', read: '오하요-', mean: '좋은 아침', pos: '감탄사', ex: 'おはようございます。', exMean: '좋은 아침입니다.', lessonId: 28 },
  { id: 'v15', category: '인사', jp: 'こんにちは', speak: 'こんにちは', read: '곤니치와', mean: '안녕하세요', pos: '감탄사', ex: 'こんにちは、げんきですか。', exMean: '안녕하세요, 잘 지내세요?', lessonId: 28 },
  { id: 'v16', category: '인사', jp: 'ありがとう', speak: 'ありがとう', read: '아리가토-', mean: '고마워요', pos: '감탄사', ex: 'ありがとうございます。', exMean: '감사합니다.', lessonId: 29 },
  { id: 'v18', category: '사람', jp: '韓国人 (かんこくじん)', speak: 'かんこくじん', read: '칸코쿠진', mean: '한국인', pos: '명사', ex: 'わたしは かんこくじんです。', exMean: '저는 한국인입니다.', lessonId: 42 },
  { id: 'v22', category: '학교', jp: '学校 (がっこう)', speak: 'がっこう', read: '갓코-', mean: '학교', pos: '명사', ex: 'がっこうに いきます。', exMean: '학교에 갑니다.', lessonId: 11 },
  { id: 'v23', category: '장소', jp: '山 (やま)', speak: 'やま', read: '야마 (yama)', mean: '산', pos: '명사', ex: 'たかい やまです。', exMean: '높은 산입니다.', lessonId: 8 },
  { id: 'v24', category: '장소', jp: '銀行 (ぎんこう)', speak: 'ぎんこう', read: '긴코-', mean: '은행', pos: '명사', ex: 'ぎんこうは どこですか。', exMean: '은행은 어디입니까?', lessonId: 34 },
  { id: 'v25', category: '일상', jp: '写真 (しゃしん)', speak: 'しゃしん', read: '샤신 (shashin)', mean: '사진', pos: '명사', ex: 'しゃしんを とります。', exMean: '사진을 찍습니다.', lessonId: 12 },
  { id: 'v26', category: '숫자', jp: '今日 (きょう)', speak: 'きょう', read: '쿄- (kyou)', mean: '오늘', pos: '명사', ex: 'きょうは げつようびです。', exMean: '오늘은 월요일입니다.', lessonId: 13 },
  { id: 'v27', category: '음식', jp: 'コーヒー', speak: 'コーヒー', read: '코-히-', mean: '커피', pos: '명사', ex: 'コーヒーを のみます。', exMean: '커피를 마십니다.', lessonId: 23 },
  { id: 'v28', category: '형용사', jp: 'おいしい', speak: 'おいしい', read: '오이시이', mean: '맛있다', pos: 'い형용사', ex: 'この パンは おいしいです。', exMean: '이 빵은 맛있습니다.', lessonId: 77 }
];

const GRAMMAR_DATA = [
  {
    id: 'g1', tag: '문장 기본', title: 'Nは Nです (~은/는 ~입니다)',
    meaning: '~은/는 ~입니다 (정중한 명사 서술)',
    connection: '명사 + は + 명사 + です',
    usage: '화제를 꺼낼 때 は를 쓰고 문장 끝에 です를 붙여 공손하게 마무리합니다.',
    caution: '조사 は는 [하]가 아니라 [와]로 발음합니다.',
    related: ['Nじゃありません (부정)', 'Nですか (의문)'],
    ex: 'わたしは 学生です。', exMean: '저는 학생입니다.'
  },
  {
    id: 'g2', tag: '부정·의문', title: 'Nじゃありません / Nですか',
    meaning: '~이 아닙니다 / ~입니까?',
    connection: '명사 + じゃありません / 명사 + です + か',
    usage: '명사 문장의 정중한 부정은 じゃありません, 질문은 문장 끝에 か를 붙입니다.',
    caution: '의문문(か) 뒤에는 물음표 없이 마침표(。)를 쓰는 표기가 일반적입니다.',
    related: ['Nは Nです (긍정)', 'Nじゃありませんでした (과거 부정)'],
    ex: 'これは ほんじゃありませんか。', exMean: '이것은 책이 아닙니까?'
  },
  {
    id: 'g3', tag: '동사 활용 체계', title: 'ます형 → ません / ました / ませんでした',
    meaning: '정중한 동사 현재·미래·부정·과거 표현',
    connection: '동사 ます형 어간 + ます / ません / ました / ませんでした',
    usage: 'ます형 어간에서 어미를 바꾸면 현재·미래, 부정, 과거 긍정, 과거 부정을 일관되게 만듭니다.',
    caution: '습관·미래 행동도 현재형(〜ます)으로 표현합니다.',
    related: ['〜ます (현재·미래)', '〜ません (부정)', '〜ました (과거)', '〜ませんでした (과거 부정)'],
    ex: 'きのう べんきょうしました。', exMean: '어제 공부했습니다.'
  },
  {
    id: 'g4', tag: '조사', title: 'を · に · で',
    meaning: '목적어(を), 도착·시간(に), 장소·수단(で)',
    connection: '명사 + を / に / で + 동사',
    usage: 'を는 동작의 대상을, に는 이동 목표나 시점을, で는 행위가 일어나는 장소나 수단을 나타냅니다.',
    caution: '을/를로 표기하는 조사 を는 발음할 때 [오]로 소리 냅니다.',
    related: ['は (주제)', 'が (주어)', 'も (~도)'],
    ex: 'がっこうで ともだちと あいました。', exMean: '학교에서 친구를 만났습니다.'
  },
  {
    id: 'g5', tag: '형용사', title: 'い형용사와 な형용사',
    meaning: '성질·상태 묘사 (い형용사 / な형용사)',
    connection: 'い형용사(〜い) + 명사 / な형용사 + な + 명사',
    usage: 'い형용사는 어미 い를 유지하고, な형용사는 명사 앞에 な를 붙여 꾸밉니다.',
    caution: 'きれいだ·げんきだ처럼 글자가 い로 끝나도 な형용사인 단어가 있으므로 주의해야 합니다.',
    related: ['〜くないです (い형용사 부정)', '〜じゃありません (な형용사 부정)'],
    ex: 'おいしい りんごを たべました。', exMean: '맛있는 사과를 먹었습니다.'
  }
];

const CONVO_DATA = [
  {
    title: '첫 만남 자기소개',
    situation: '처음 만난 사람과 인사하고 국적·이름을 주고받는 상황',
    keyWords: ['はじめまして (처음 뵙겠습니다)', 'かんこくじん (한국인)', 'よろしくおねがいします (잘 부탁합니다)'],
    lines: [
      { spk: 'A', jp: 'はじめまして。わたしは ユンです。', read: '하지메마시테. 와타시와 윤데스.', mean: '처음 뵙겠습니다. 저는 윤입니다.' },
      { spk: 'B', jp: 'はじめまして。ケンです。かんこくじんですか。', read: '하지메마시테. 켄데스. 칸코쿠진데스카.', mean: '처음 뵙겠습니다. 켄입니다. 한국인입니까?' },
      { spk: 'A', jp: 'はい、かんこくじんです。よろしくおねがいします。', read: '하이, 칸코쿠진데스. 요로시쿠 오네가이시마스.', mean: '네, 한국인입니다. 잘 부탁합니다.' }
    ]
  },
  {
    title: '일상 대화와 요청',
    situation: '날씨 이야기를 나눈 뒤 함께 음료를 마시자고 제안하는 상황',
    keyWords: ['てんき (날씨)', 'のみませんか (마시지 않을래요?)', 'いきましょう (갑시다)'],
    lines: [
      { spk: 'A', jp: 'きょうは いい てんきですね。', read: '쿄-와 이이 텡키데스네.', mean: '오늘은 좋은 날씨네요.' },
      { spk: 'B', jp: 'そうですね。コーヒーを のみませんか。', read: '소-데스네. 코-히-오 노미마셍카.', mean: '그렇네요. 커피 마시지 않을래요?' },
      { spk: 'A', jp: 'いいですね。いきましょう。', read: '이-데스네. 이키마쇼-.', mean: '좋네요. 가죠.' }
    ]
  }
];

const ACHIEVEMENTS = [
  { id: 'a1', icon: '🌱', title: '첫걸음', desc: '첫 레슨 완료', check: s => s.completedLessons.length >= 1 },
  { id: 'a2', icon: '🔤', title: '히라가나 입문', desc: '히라가나 레슨 6개 이상 완료', check: s => s.completedLessons.filter(id => id <= 15).length >= 6 },
  { id: 'a3', icon: '📘', title: '어휘 수집가', desc: '단어 5개 이상 학습', check: s => Object.keys(s.vocabSrs).length >= 5 },
  { id: 'a4', icon: '🔥', title: '꾸준함의 시작', desc: '3일 연속 학습', check: s => s.streak >= 3 || s.maxStreak >= 3 },
  { id: 'a5', icon: '⚡', title: '경험치 성장', desc: '누적 150 XP 달성', check: s => s.xp >= 150 },
  { id: 'a6', icon: '🎓', title: '여정 개척자', desc: '레슨 15개 이상 완료', check: s => s.completedLessons.length >= 15 }
];

// =========================================================================
// 1-B. 120 레슨 빌더 (개념·다양한 문제 유형·이전 단계 누적 출제 포함)
// =========================================================================
const QUESTION_BANK_BY_STAGE = {
  1: [
    { type: 'mcq', prompt: '「あ」의 발음으로 알맞은 것은?', target: 'あ', audio: 'あ', options: ['a (아)', 'i (이)', 'u (우)', 'o (오)'], answer: 'a (아)', explain: 'あ행의 첫 글자 あ는 [아]로 발음합니다.' },
    { type: 'listen', prompt: '들리는 히라가나를 고르세요.', audio: 'か', options: ['か', 'き', 'く', 'け'], answer: 'か', explain: 'か는 [카] 소리입니다.' },
    { type: 'build', prompt: '「우산(かさ)」을 뜻하는 글자를 순서대로 고르세요.', bank: ['か', 'さ', 'た', 'な'], answer: ['か', 'さ'], explain: '우산은 かさ입니다.' },
    { type: 'mcq', prompt: '「が」는 어느 글자에 탁점(゛)이 붙은 것인가요?', target: 'が', audio: 'が', options: ['か → が', 'さ → ざ', 'た → だ', 'は → ば'], answer: 'か → が', explain: 'か(카)에 탁점을 붙이면 が(가)가 됩니다.' },
    { type: 'input', prompt: '「물」을 뜻하는 히라가나를 입력하세요.', target: 'mizu', answer: ['みず'], explain: '물은 みず입니다.' }
  ],
  2: [
    { type: 'mcq', prompt: '가타카나 「ア」의 발음은 무엇인가요?', target: 'ア', audio: 'ア', options: ['a (아)', 'ka (카)', 'sa (사)', 'ta (타)'], answer: 'a (아)', explain: 'ア는 히라가나 あ에 대응하는 가타카나입니다.' },
    { type: 'listen', prompt: '들리는 가타카나 단어를 고르세요.', audio: 'コーヒー', options: ['コーヒー', 'カメラ', 'サラダ', 'タクシー'], answer: 'コーヒー', explain: 'コーヒー는 커피를 뜻합니다.' },
    { type: 'build', prompt: '「카메라(カメラ)」를 순서대로 배열하세요.', bank: ['カ', 'メ', 'ラ', 'サ'], answer: ['カ', 'メ', 'ラ'], explain: '카메라는 カメラ입니다.' },
    { type: 'mcq', prompt: '외래어 장음을 표기할 때 쓰는 기호는?', target: 'ー', options: ['장음 부호 ー', '탁점 ゛', '반탁점 ゜', '작은 っ'], answer: '장음 부호 ー', explain: '가타카나 외래어에서는 모음을 늘일 때 ー를 자주 씁니다.' }
  ],
  3: [
    { type: 'mcq', prompt: '「おはよう」의 뜻은 무엇인가요?', target: 'おはよう', audio: 'おはよう', options: ['좋은 아침', '안녕하세요', '고마워요', '잘 가요'], answer: '좋은 아침', explain: 'おはよう는 아침 인사입니다.' },
    { type: 'listen', prompt: '들리는 인사말의 뜻을 고르세요.', audio: 'ありがとう', options: ['고마워요', '죄송해요', '실례합니다', '안녕히 주무세요'], answer: '고마워요', explain: 'ありがとう는 감사 인사입니다.' },
    { type: 'build', prompt: '「안녕하세요(こんにちは)」를 순서대로 배열하세요.', bank: ['こん', 'にち', 'は', 'さ'], answer: ['こん', 'にち', 'は'], explain: 'こんにちは는 안녕하세요입니다.' }
  ],
  4: [
    { type: 'build', prompt: '「저는 학생입니다.」를 순서대로 배열하세요.', bank: ['わたし', 'は', 'がくせい', 'です'], answer: ['わたし', 'は', 'がくせい', 'です'], explain: 'わたし는 がくせいです。로 만듭니다.' },
    { type: 'mcq', prompt: '「〜じゃありません」은 어떤 표현인가요?', target: 'じゃありません', options: ['~이 아닙니다 (정중 부정)', '~입니다 (긍정)', '~입니까? (의문)', '~이었습니다 (과거)'], answer: '~이 아닙니다 (정중 부정)', explain: '명사 문장의 정중한 부정은 じゃありません입니다.' },
    { type: 'mcq', prompt: '「これ」의 뜻으로 알맞은 것은?', target: 'これ', audio: 'これ', options: ['이것', '그것', '저것', '어디'], answer: '이것', explain: 'これ는 말하는 사람 가까이에 있는 사물을 가리킵니다.' }
  ],
  5: [
    { type: 'mcq', prompt: '「みず＿ のみます。」 빈칸에 알맞은 조사는?', target: 'みず＿ のみます。', audio: 'みずを のみます', options: ['を', 'は', 'に', 'で'], answer: 'を', explain: '마시다(のみます)의 목적어 앞에는 조사 を를 씁니다.' },
    { type: 'mcq', prompt: '「がっこう＿ いきます。」 빈칸에 알맞은 조사는?', target: 'がっこう＿ いきます。', audio: 'がっこうに いきます', options: ['に', 'を', 'で', 'か'], answer: 'に', explain: '가는 목적지(장소)에는 조사 に를 씁니다.' },
    { type: 'build', prompt: '「학교에서 공부합니다.」를 배열하세요.', bank: ['がっこうで', 'べんきょう', 'します'], answer: ['がっこうで', 'べんきょう', 'します'], explain: '장소+で + 목적어+を + 동사 순서입니다.' }
  ],
  6: [
    { type: 'mcq', prompt: '「たべます」의 뜻은 무엇인가요?', target: 'たべます', audio: 'たべます', options: ['먹습니다', '마십니다', '봅니다', '갑니다'], answer: '먹습니다', explain: 'たべます는 먹다의 정중한 현재형입니다.' },
    { type: 'listen', prompt: '들리는 동사의 뜻을 고르세요.', audio: 'のみます', options: ['마십니다', '읽습니다', '자다/잡니다', '사다/삽니다'], answer: '마십니다', explain: 'のみます는 마십니다입니다.' },
    { type: 'build', prompt: '「커피를 마십니다.」를 순서대로 배열하세요.', bank: ['コーヒーを', 'のみます', 'きます'], answer: ['コーヒーを', 'のみます'], explain: 'コーヒーを のみます。로 표현합니다.' }
  ],
  7: [
    { type: 'mcq', prompt: '「おいしい」는 어떤 형용사인가요?', target: 'おいしい', audio: 'おいしい', options: ['い형용사 (맛있다)', 'な형용사 (조용하다)', '명사 (음식)', '동사 (먹다)'], answer: 'い형용사 (맛있다)', explain: 'おいしい는 맛있다를 뜻하는 い형용사입니다.' },
    { type: 'build', prompt: '「맛있는 사과」를 순서대로 배열하세요.', bank: ['おいしい', 'りんご', 'です'], answer: ['おいしい', 'りんご'], explain: 'い형용사는 그대로 명사 앞에 옵니다.' }
  ],
  8: [
    { type: 'mcq', prompt: '「べんきょうしました」는 어느 시제인가요?', target: 'べんきょうしました', audio: 'べんきょうしました', options: ['과거 긍정 (~했습니다)', '현재 부정 (~하지 않습니다)', '과거 부정 (~하지 않았습니다)', '현재 의문 (~합니까?)'], answer: '과거 긍정 (~했습니다)', explain: '〜ました는 과거 긍정형입니다.' },
    { type: 'mcq', prompt: '「いきません」의 뜻은 무엇인가요?', target: 'いきません', audio: 'いきません', options: ['가지 않습니다', '갔습니다', '갑니다', '가지 않았습니다'], answer: '가지 않습니다', explain: '〜ません은 정중한 부정형입니다.' }
  ],
  9: [
    { type: 'mcq', prompt: '「はじめまして」는 언제 쓰는 말인가요?', target: 'はじめまして', audio: 'はじめまして', options: ['처음 만났을 때', '헤어질 때', '실수했을 때', '음식을 받을 때'], answer: '처음 만났을 때', explain: 'はじめまして는 처음 뵙겠습니다라는 인사입니다.' },
    { type: 'build', prompt: '「잘 부탁합니다(よろしくおねがいします)」를 배열하세요.', bank: ['よろしく', 'おねがい', 'します'], answer: ['よろしく', 'おねがい', 'します'], explain: '자기소개 마무리로 자주 쓰는 표현입니다.' }
  ],
  10: [
    { type: 'mcq', prompt: '「きょうは いい てんきですね。」의 뜻은?', target: 'きょうは いい てんきですね。', audio: 'きょうは いい てんきですね', options: ['오늘은 좋은 날씨네요.', '어제는 비가 왔어요.', '내일 학교에 가요.', '이 물은 차가워요.'], answer: '오늘은 좋은 날씨네요.', explain: 'きょう(오늘) + いい てんき(좋은 날씨) + ですね(네요)입니다.' },
    { type: 'listen', prompt: '들리는 문장의 뜻을 고르세요.', audio: 'わたしは がくせいです', options: ['저는 학생입니다.', '저는 선생님입니다.', '이것은 책입니다.', '어디에 갑니까?'], answer: '저는 학생입니다.', explain: 'わたしは がくせいです는 저는 학생입니다입니다.' }
  ],
  11: [
    { type: 'mcq', prompt: '한자 「山」의 읽기와 뜻은?', target: '山', audio: 'やま', options: ['やま (산)', 'かわ (강)', 'みず (물)', 'ひ (불/해)'], answer: 'やま (산)', explain: '山은 やま로 읽으며 산을 뜻합니다.' },
    { type: 'mcq', prompt: '「今日」의 읽기와 뜻은?', target: '今日', audio: 'きょう', options: ['きょう (오늘)', 'きのう (어제)', 'あした (내일)', 'まいにち (매일)'], answer: 'きょう (오늘)', explain: '今日는 きょう로 읽으며 오늘입니다.' }
  ],
  12: [
    { type: 'mcq', prompt: '「ぎんこう」의 뜻은 무엇인가요?', target: 'ぎんこう', audio: 'ぎんこう', options: ['은행', '학교', '산', '이름'], answer: '은행', explain: 'ぎんこう는 은행을 뜻합니다.' },
    { type: 'build', prompt: '「저분은 선생님입니다.」를 배열하세요.', bank: ['あのひとは', 'せんせいです'], answer: ['あのひとは', 'せんせいです'], explain: 'あのひとは せんせいです。로 표현합니다.' },
    { type: 'input', prompt: '「물」을 뜻하는 히라가나를 입력하세요.', target: 'mizu', answer: ['みず'], explain: '물은 みず입니다.' }
  ]
};

function buildCardsForLesson(stageId, lessonIdxInStage, title) {
  if (stageId === 1) {
    if (lessonIdxInStage <= 12 && KANA_ROWS[lessonIdxInStage + 1]) {
      return KANA_ROWS[lessonIdxInStage + 1];
    }
    return [
      { ch: 'あ〜ん', ro: '히라가나', ex: '단어 읽기' },
      { ch: 'みず', ro: 'mizu', ex: '물' },
      { ch: 'がっこう', ro: 'gakkou', ex: '학교' },
      { ch: 'しゃしん', ro: 'shashin', ex: '사진' }
    ];
  }
  if (stageId === 2) {
    const start = Math.min(KATA_ROWS.length - 4, lessonIdxInStage * 2);
    return KATA_ROWS.slice(start, start + 4);
  }
  return [
    { ch: title.slice(0, 8), ro: '핵심 단원', ex: `STAGE ${String(stageId).padStart(2, '0')}` },
    { ch: 'わたしは がくせいです。', ro: '와타시와 가쿠세이데스', ex: '저는 학생입니다.' },
    { ch: 'みずを のみます。', ro: '미즈오 노미마스', ex: '물을 마십니다.' }
  ];
}

function getLessonTypeLabel(stageId, idx, totalInStage) {
  if (idx === totalInStage - 1) return '종합 평가';
  if (stageId === 1) return idx === 13 ? '읽기' : '문자 학습';
  if (stageId === 2) return idx >= 9 ? '읽기' : '문자 학습';
  if (stageId === 3) return idx === 9 ? '읽기' : '단어 학습';
  if (stageId === 4 || stageId === 5) return '문장 만들기';
  if (stageId === 6 || stageId === 7 || stageId === 8) return '문법 학습';
  if (stageId === 9) return '문장 만들기';
  if (stageId === 10) return idx >= 3 ? '듣기' : '읽기';
  if (stageId === 11) return '단어 학습';
  return '종합 평가';
}

const LESSONS = [];
let lessonIdSeq = 1;

STAGES.forEach(stage => {
  const titles = LESSON_TITLES_BY_STAGE[stage.id] || [];
  const stagePool = QUESTION_BANK_BY_STAGE[stage.id] || QUESTION_BANK_BY_STAGE[12];
  const prevPool = stage.id > 1 ? (QUESTION_BANK_BY_STAGE[stage.id - 1] || []) : [];

  titles.forEach((title, idx) => {
    const id = lessonIdSeq++;
    const isTest = idx === titles.length - 1;
    const defaultSkill = stage.id <= 2 ? 'kana' : (stage.id === 3 || stage.id === 11 ? 'vocab' : (stage.id <= 9 ? 'grammar' : 'reading'));
    const typeLabel = getLessonTypeLabel(stage.id, idx, titles.length);

    const ownQs = [];
    for (let qOffset = 0; qOffset < (isTest ? 4 : 3); qOffset++) {
      const baseQ = stagePool[(idx + qOffset) % stagePool.length];
      ownQs.push({
        ...baseQ,
        prompt: qOffset === 0 && !isTest ? `[${title}] ${baseQ.prompt}` : baseQ.prompt
      });
    }

    // 이전 단계 누적 복습 문항 1개 혼합(신규 70~75% + 이전 내용 25~30%)
    const cumulativeQ = prevPool.length
      ? { ...prevPool[(id + idx) % prevPool.length], isCumulative: true }
      : null;

    const questions = cumulativeQ ? [...ownQs, cumulativeQ] : ownQs;
    const vocabSliceStart = (id * 2) % VOCAB_DATA.length;
    const vocabIds = [
      VOCAB_DATA[vocabSliceStart].id,
      VOCAB_DATA[(vocabSliceStart + 1) % VOCAB_DATA.length].id
    ];

    LESSONS.push({
      id,
      code: String(id).padStart(3, '0'),
      stageId: stage.id,
      title,
      isUnitTest: isTest,
      skill: defaultSkill,
      typeLabel,
      minutes: isTest ? 10 : 7,
      conceptDesc: `${stage.badge} · 「${title}」 단원입니다. 핵심을 익힌 뒤 문제와 이전 단계 복습 문항을 함께 풀어 보세요.`,
      note: '주의: 정답을 한 번 맞혔더라도 간격 복습과 다른 문제 유형으로 다시 확인하며 숙달도를 높여 보세요.',
      cards: buildCardsForLesson(stage.id, idx, title),
      vocabIds,
      questions
    });
  });
});

// =========================================================================
// 2. 상태 관리 · 6단계 간격 반복 · 5단계 숙달도 · 레거시 마이그레이션
// =========================================================================
const STORAGE_KEY = 'nihongo_journey_v3_state';
const LEGACY_KEYS = ['nihongo_journey_v2_state', 'nihongo_journey_state_v1'];
const SRS_INTERVALS = [0, 1, 3, 7, 14, 30];

const VK_HIRAGANA = [
  'あ','い','う','え','お','か','き','く','け','こ',
  'さ','し','す','せ','そ','た','ち','つ','て','と',
  'な','に','ぬ','ね','の','は','ひ','ふ','へ','ほ',
  'ま','み','む','め','も','や','ゆ','よ','ら','り',
  'る','れ','ろ','わ','を','ん'
];

const VK_KATAKANA = [
  'ア','イ','ウ','エ','オ','カ','キ','ク','ケ','コ',
  'サ','シ','ス','セ','ソ','タ','チ','ツ','テ','ト',
  'ナ','ニ','ヌ','ネ','ノ','ハ','ヒ','フ','ヘ','ホ',
  'マ','ミ','ム','メ','モ','ヤ','ユ','ヨ','ラ','リ',
  'ル','レ','ロ','ワ','ヲ','ン'
];

const VK_DAKUTEN = {
  'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご',
  'さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ',
  'た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど',
  'は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ',
  'カ':'ガ','キ':'ギ','ク':'グ','ケ':'ゲ','コ':'ゴ',
  'サ':'ザ','シ':'ジ','ス':'ズ','セ':'ゼ','ソ':'ゾ',
  'タ':'ダ','チ':'ヂ','ツ':'ヅ','テ':'デ','ト':'ド',
  'ハ':'バ','ヒ':'ビ','フ':'ブ','ヘ':'ベ','ホ':'ボ'
};

const VK_HANDAKUTEN = {
  'は':'ぱ','ひ':'ぴ','ふ':'ぷ','へ':'ぺ','ほ':'ぽ',
  'ハ':'パ','ヒ':'ピ','フ':'プ','ヘ':'ペ','ホ':'ポ'
};

function getTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function addDaysStr(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function defaultState() {
  return {
    xp: 0,
    streak: 0,
    maxStreak: 0,
    lastStudyDate: null,
    studyDates: [],
    completedLessons: [],
    lessonProgress: {},
    dailyGoalBonusClaimed: false,
    favorites: [],
    vocabSrs: {},
    mistakes: [],
    skillStats: {
      kana: { right: 0, total: 0 },
      vocab: { right: 0, total: 0 },
      grammar: { right: 0, total: 0 },
      speaking: { right: 0, total: 0 },
      reading: { right: 0, total: 0 }
    },
    totalAnswered: 0,
    totalCorrect: 0,
    dailyCompleted: 0,
    dailyDate: getTodayStr()
  };
}

let state = loadState();
let selectedVocabCategory = '전체';
let selectedVocabFilter = 'all';
let previewedLessonId = null;
let vkScriptMode = 'hira';

function mapLegacyLessonIdsTo120(oldCompleted) {
  const set = new Set();
  (oldCompleted || []).forEach(rawId => {
    const n = Number(rawId);
    if (Number.isNaN(n)) return;
    if (n >= 1 && n <= 48) {
      const stageIdx = Math.floor((n - 1) / 6);
      const posInStage = (n - 1) % 6;
      const targetStage = STAGES[stageIdx];
      if (targetStage) {
        const stageStartId = STAGES.slice(0, stageIdx).reduce((acc, s) => acc + s.lessonCount, 0) + 1;
        const mapped = Math.min(stageStartId + targetStage.lessonCount - 1, stageStartId + posInStage * 2);
        set.add(mapped);
      }
    } else if (n >= 1 && n <= 120) {
      set.add(n);
    }
  });
  return Array.from(set).sort((a, b) => a - b);
}

function migrateLegacyIfNeeded(base) {
  for (const k of LEGACY_KEYS) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;
    try {
      const old = JSON.parse(raw);
      const migrated = {
        ...base,
        xp: Number(old.xp) || 0,
        streak: Number(old.streak) || 0,
        maxStreak: Number(old.maxStreak) || Number(old.streak) || 0,
        lastStudyDate: old.lastStudyDate || null,
        studyDates: Array.isArray(old.studyDates) ? old.studyDates : [],
        completedLessons: mapLegacyLessonIdsTo120(old.completedLessons),
        favorites: Array.isArray(old.favorites) ? old.favorites : [],
        vocabSrs: old.vocabSrs && typeof old.vocabSrs === 'object' ? old.vocabSrs : {},
        mistakes: Array.isArray(old.mistakes) ? old.mistakes : [],
        totalAnswered: Number(old.totalAnswered) || 0,
        totalCorrect: Number(old.totalCorrect) || 0,
        dailyCompleted: Number(old.dailyCompleted) || 0,
        dailyDate: old.dailyDate || getTodayStr(),
        dailyGoalBonusClaimed: Boolean(old.dailyGoalBonusClaimed)
      };
      if (Array.isArray(old.learnedVocab)) {
        old.learnedVocab.forEach(vid => {
          if (!migrated.vocabSrs[vid]) {
            migrated.vocabSrs[vid] = { stageIdx: 1, nextReview: addDaysStr(1), reviews: 1 };
          }
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    } catch {
      // 이전 키 파싱 실패 시 무시
    }
  }
  return null;
}

function loadState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    let parsed;
    if (!raw) {
      parsed = migrateLegacyIfNeeded(defaultState()) || defaultState();
    } else {
      parsed = { ...defaultState(), ...JSON.parse(raw) };
      if (parsed.completedLessons.some(id => id > 120) || parsed.completedLessons.length <= 48 && raw.includes('"stageId":8') === false) {
        // 기존 48레슨 기준 번호가 섞여 있을 경우 안전 보정
        const hasOldScale = parsed.completedLessons.some(id => id >= 43 && id <= 48);
        if (hasOldScale) {
          parsed.completedLessons = mapLegacyLessonIdsTo120(parsed.completedLessons);
        }
      }
    }
    parsed.skillStats = { ...defaultState().skillStats, ...(parsed.skillStats || {}) };
    parsed.lessonProgress = parsed.lessonProgress && typeof parsed.lessonProgress === 'object' ? parsed.lessonProgress : {};
    parsed.favorites = Array.isArray(parsed.favorites) ? parsed.favorites : [];
    if (parsed.dailyDate !== getTodayStr()) {
      parsed.dailyDate = getTodayStr();
      parsed.dailyCompleted = 0;
      parsed.dailyGoalBonusClaimed = false;
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

function saveState(highlightCls = '') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateHeader(highlightCls);
}

function getMasteryInfo(srs) {
  if (!srs || !srs.reviews) {
    return { label: '신규', level: 0 };
  }
  if (srs.lapses >= 2 || srs.nextReview <= getTodayStr() && srs.reviews >= 2) {
    return { label: '복습 필요', level: 2 };
  }
  if (srs.reviews === 1) {
    return { label: '학습 중', level: 1 };
  }
  if (srs.reviews >= 4 && (srs.stageIdx || 0) >= 3) {
    return { label: '숙달', level: 4 };
  }
  return { label: '익숙함', level: 3 };
}

function advanceSrsEntry(prev, isCorrect) {
  const cur = prev || { stageIdx: 0, reviews: 0, lapses: 0, nextReview: getTodayStr() };
  if (isCorrect) {
    const nextIdx = Math.min(SRS_INTERVALS.length - 1, (cur.stageIdx || 0) + 1);
    const days = SRS_INTERVALS[nextIdx];
    return {
      stageIdx: nextIdx,
      reviews: (cur.reviews || 0) + 1,
      lapses: cur.lapses || 0,
      nextReview: addDaysStr(days)
    };
  }
  return {
    stageIdx: 1,
    reviews: Math.max(1, cur.reviews || 1),
    lapses: (cur.lapses || 0) + 1,
    nextReview: addDaysStr(1)
  };
}

function getLevelInfo(xp) {
  let lv = 1;
  let needed = 100;
  let rem = Math.max(0, Number(xp) || 0);
  while (rem >= needed) {
    rem -= needed;
    lv++;
    needed = 100 + (lv - 1) * 40;
  }
  return {
    lv,
    current: rem,
    needed,
    remainingToNext: needed - rem,
    pct: Math.min(100, Math.round((rem / needed) * 100))
  };
}

function markStudiedToday() {
  const today = getTodayStr();
  if (!state.studyDates.includes(today)) state.studyDates.push(today);
  if (state.lastStudyDate === today) return false;

  const yesterday = addDaysStr(-1);
  state.streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;
  if (state.streak > state.maxStreak) state.maxStreak = state.streak;
  state.lastStudyDate = today;
  return true;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { t.style.display = 'none'; }, 2200);
}

function speakJP(text) {
  if (!('speechSynthesis' in window)) {
    showToast('이 브라우저는 음성 재생을 지원하지 않습니다.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ja-JP';
  utter.rate = 0.88;
  window.speechSynthesis.speak(utter);
}

function getTypeIconSvg(typeLabel) {
  if (typeLabel.includes('문자')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3"/><path d="M12 4v16"/><path d="M8 20h8"/></svg>`;
  }
  if (typeLabel.includes('단어')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
  }
  if (typeLabel.includes('문법')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  }
  if (typeLabel.includes('문장')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }
  if (typeLabel.includes('듣기')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`;
  }
  if (typeLabel.includes('평가')) {
    return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
  }
  return `<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;
}

// =========================================================================
// 3. 화면 렌더링
// =========================================================================
function pulsePill(el) {
  if (!el) return;
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

function updateHeader(highlightCls = '') {
  const lv = getLevelInfo(state.xp);
  const doneToday = Math.min(3, state.dailyCompleted);
  const remainToday = Math.max(0, 3 - state.dailyCompleted);
  const totalPct = Math.round((state.completedLessons.length / LESSONS.length) * 100);

  const streakEl = document.getElementById('topStreak');
  const xpEl = document.getElementById('topXP');
  const lvEl = document.getElementById('topLv');

  streakEl.textContent = `🔥 ${state.streak}일`;
  xpEl.textContent = `⚡ ${state.xp} XP`;
  lvEl.textContent = `Lv. ${lv.lv}`;

  if (highlightCls === 'streak') pulsePill(streakEl);
  if (highlightCls === 'xp') pulsePill(xpEl);
  if (highlightCls === 'lv') pulsePill(lvEl);

  const overallEl = document.getElementById('journeyOverallMeta');
  if (overallEl) {
    overallEl.textContent = `전체 여정 진행도 ${state.completedLessons.length} / ${LESSONS.length} 레슨 (${totalPct}%)`;
  }

  document.getElementById('dailyGoalText').textContent = `오늘 신규 완료 ${doneToday} / 3 레슨`;
  document.getElementById('dailyRemainText').textContent = `남은 신규 목표 ${remainToday} 레슨`;
  document.getElementById('dailyGoalBadge').textContent = remainToday === 0 ? '✓ 신규 목표 달성' : '신규 목표 진행 중';
  document.getElementById('dailyProgressFill').style.width = `${Math.min(100, (state.dailyCompleted / 3) * 100)}%`;

  document.getElementById('mistakeCountTab').textContent = `${state.mistakes.length}`;
  document.getElementById('mistakeBadgeCount').textContent = `오답 ${state.mistakes.length}개`;
}

function switchView(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${name}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (name === 'journey') renderJourney();
  if (name === 'vocab') renderVocab();
  if (name === 'tools') {
    renderGrammar();
    renderConvo();
  }
  if (name === 'profile') {
    renderAchievements();
    renderStats();
  }
  if (window.MascotController) window.MascotController.refreshSlots();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchToolTab(tab, btn) {
  document.querySelectorAll('#view-tools .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('toolGrammarPane').style.display = tab === 'grammar' ? 'block' : 'none';
  document.getElementById('toolConvoPane').style.display = tab === 'convo' ? 'block' : 'none';
}

function getNextLessonId() {
  for (const l of LESSONS) {
    if (!state.completedLessons.includes(l.id)) return l.id;
  }
  return 1;
}

function isLessonUnlocked(lessonId) {
  const idx = LESSONS.findIndex(l => l.id === lessonId);
  if (idx <= 0) return true;
  return state.completedLessons.includes(LESSONS[idx - 1].id);
}

function previewLessonNode(lessonId) {
  previewedLessonId = previewedLessonId === lessonId ? null : lessonId;
  renderLessonPreviewCard();
}

function renderLessonPreviewCard() {
  const card = document.getElementById('lessonPreviewCard');
  if (!card) return;
  if (!previewedLessonId) {
    card.style.display = 'none';
    card.innerHTML = '';
    return;
  }
  const lesson = LESSONS.find(l => l.id === previewedLessonId);
  const stage = STAGES.find(s => s.id === lesson.stageId);
  const unlocked = isLessonUnlocked(lesson.id);
  const completed = state.completedLessons.includes(lesson.id);
  const lp = state.lessonProgress[lesson.id];
  const masteryText = completed
    ? (lp && lp.bestScore >= 90 ? '숙달 완료' : '레슨 완료 · 복습 권장')
    : '미완료';

  card.style.display = 'block';
  card.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
      <span class="status-tag active nowrap-unit">${getTypeIconSvg(lesson.typeLabel)}<span>${lesson.typeLabel}</span></span>
      <button class="btn btn-outline btn-sm" onclick="previewLessonNode(${lesson.id})">닫기</button>
    </div>
    <h3 style="margin:0 0 4px; font-size:1.0625rem; font-weight:900;">LESSON ${lesson.code} · ${lesson.title}</h3>
    <p style="margin:0 0 8px; font-size:0.9375rem; color:var(--text-muted);">${lesson.conceptDesc}</p>
    <div style="font-size:0.875rem; font-weight:800; margin-bottom:10px;">
      예상 시간 약 ${lesson.minutes}분 · 문제 ${lesson.questions.length}문항 · 상태: ${masteryText} · ${stage.badge}
    </div>
    ${unlocked
      ? `<button class="btn ${completed ? 'btn-gold' : 'btn-primary'} btn-block" onclick="openLesson(${lesson.id})">${completed ? '레슨 다시 학습하기 →' : '이 레슨 시작하기 →'}</button>`
      : `<div style="font-size:0.875rem; font-weight:800; color:var(--text-muted);">이전 레슨을 완료하면 이 레슨을 시작할 수 있습니다.</div>`
    }
  `;
}

function renderJourney() {
  const nextId = getNextLessonId();
  const nextLesson = LESSONS.find(l => l.id === nextId) || LESSONS[0];
  const nextStage = STAGES.find(s => s.id === nextLesson.stageId) || STAGES[0];
  const stageLessons = LESSONS.filter(l => l.stageId === nextStage.id);
  const stageDoneCount = stageLessons.filter(l => state.completedLessons.includes(l.id)).length;
  const stagePct = Math.round((stageDoneCount / stageLessons.length) * 100);
  const dueVocabCount = Object.values(state.vocabSrs).filter(v => v.nextReview <= getTodayStr()).length;
  const hasReviewQueue = state.mistakes.length > 0 || dueVocabCount > 0;

  document.getElementById('nextLessonHeroCard').innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
      <div style="min-width:0; flex:1;">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
          <span class="status-tag active nowrap-unit">현재 단계 · ${nextStage.badge}</span>
          <span class="status-tag test nowrap-unit">${getTypeIconSvg(nextLesson.typeLabel)}<span>${nextLesson.typeLabel}</span></span>
          <span style="font-size:0.8125rem; color:var(--text-muted); font-weight:700;">스테이지 진행률 ${stagePct}%</span>
        </div>
        <h2 style="margin:0; font-size:1.125rem; font-weight:900;">LESSON ${nextLesson.code} · ${nextLesson.title}</h2>
        <p style="margin:3px 0 0; font-size:0.875rem; color:var(--text-muted);">약 ${nextLesson.minutes}분 · ${nextLesson.questions.length}문항(누적 복습 포함) · ${nextStage.goal}</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-primary" onclick="openLesson(${nextLesson.id})">신규 학습 시작 →</button>
        ${hasReviewQueue ? `<button class="btn btn-secondary btn-sm" onclick="${state.mistakes.length > 0 ? 'startMistakeReview()' : 'startWeakVocabDrill()'}">별도 복습 (${state.mistakes.length > 0 ? `오답 ${state.mistakes.length}` : `단어 ${dueVocabCount}`})</button>` : ''}
      </div>
    </div>
  `;

  renderLessonPreviewCard();

  document.getElementById('journeyContent').innerHTML = STAGES.map(stage => {
    const lessons = LESSONS.filter(l => l.stageId === stage.id);
    const doneCount = lessons.filter(l => state.completedLessons.includes(l.id)).length;
    const pct = Math.round((doneCount / lessons.length) * 100);
    const hasActiveLesson = lessons.some(l => isLessonUnlocked(l.id) && !state.completedLessons.includes(l.id));
    const isAllDone = doneCount === lessons.length;

    const stageAnchorHtml = hasActiveLesson
      ? `<div class="stage-anchor-row"><span class="status-tag active nowrap-unit">현재 진행 중</span><span style="font-size:0.875rem; font-weight:700;">이 스테이지에서 다음 레슨을 이어갈 수 있어요.</span></div>`
      : (isAllDone ? `<div class="stage-anchor-row" style="background:var(--warning-soft); border-color:#F3DC94;"><span class="status-tag done nowrap-unit">✓ 체크포인트 완료</span><span style="font-size:0.875rem; font-weight:700;">스테이지 체크포인트와 레슨을 모두 완료했습니다.</span></div>` : '');

    return `
      <div class="stage-header">
        <div style="min-width:0; flex:1;">
          <div class="stage-badge">${stage.badge}</div>
          <div class="stage-title">${stage.title}</div>
          <div class="stage-goal">학습 목표: ${stage.goal}</div>
          <div class="stage-gate">체크포인트: 마지막 레슨(80%+) · 해금 조건: ${stage.unlockCond}</div>
        </div>
        <span class="status-tag active nowrap-unit">${doneCount}/${lessons.length} 완료 (${pct}%)</span>
      </div>
      ${stageAnchorHtml}
      <div class="lesson-grid">
        ${lessons.map((l, idx) => {
          const unlocked = isLessonUnlocked(l.id);
          const completed = state.completedLessons.includes(l.id);
          const isCurrent = unlocked && !completed && l.id === nextId;
          const isNextPossible = unlocked && !completed && l.id > nextId;
          const cls = completed ? 'completed' : (isCurrent ? 'available current-focus' : (unlocked ? 'available' : 'locked'));
          const zigzagAlign = idx % 2 === 0 ? 'flex-start' : 'flex-end';

          const stateIcon = completed ? '✓' : (isCurrent ? '▶' : (unlocked ? '○' : '🔒'));
          const stateText = completed ? '완료됨' : (isCurrent ? '현재 진행할 레슨' : (isNextPossible ? '다음 학습 가능 레슨' : '잠긴 레슨'));
          const tagCls = completed ? 'done' : (isCurrent || unlocked ? 'active' : 'locked-tag');
          const btnCls = completed ? 'btn-gold' : (isCurrent ? 'btn-primary' : (unlocked ? 'btn-secondary' : 'btn-outline'));
          const btnTxt = !unlocked ? '잠김 (안내 보기)' : (completed ? '다시 학습' : '학습 시작');

          return `
            <div style="display:flex; justify-content:${zigzagAlign}; width:100%;">
              <div class="lesson-card ${cls}" id="lesson-node-${l.id}" style="width:min(100%, 430px);" onclick="previewLessonNode(${l.id})">
                <div>
                  <div class="lesson-top">
                    <span class="lesson-num">${stateIcon} LESSON ${l.code} · <span class="nowrap-unit">${getTypeIconSvg(l.typeLabel)}<span>${l.typeLabel}</span></span></span>
                    <span class="status-tag ${tagCls} nowrap-unit">${l.isUnitTest ? '체크포인트 · ' : ''}${stateText}</span>
                  </div>
                  <div class="lesson-name" style="${isCurrent ? 'font-size:1.1rem;' : ''}">${l.title}</div>
                  <div class="lesson-meta">약 ${l.minutes}분 · ${l.questions.length}문항 · 탭하여 상세 안내</div>
                </div>
                <button class="btn ${btnCls} btn-sm btn-block" onclick="event.stopPropagation(); ${unlocked ? `openLesson(${l.id})` : `previewLessonNode(${l.id})`}">${btnTxt}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  const currentNode = document.getElementById(`lesson-node-${nextId}`);
  if (currentNode && state.completedLessons.length > 0) {
    requestAnimationFrame(() => {
      currentNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

function switchVocabTab(tab, btn) {
  document.querySelectorAll('#view-vocab .tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('vocabAllPane').style.display = tab === 'all' ? 'block' : 'none';
  document.getElementById('vocabMistakesPane').style.display = tab === 'mistakes' ? 'block' : 'none';
  if (tab === 'mistakes') renderMistakes();
}

function toggleFavoriteVocab(id) {
  const idx = state.favorites.indexOf(id);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    showToast('즐겨찾기에서 해제했습니다.');
  } else {
    state.favorites.push(id);
    showToast('즐겨찾기에 추가했습니다.');
  }
  saveState();
  renderVocab();
}

function selectVocabFilter(flt) {
  selectedVocabFilter = flt;
  renderVocab();
}

function renderVocab() {
  const dueCount = Object.values(state.vocabSrs).filter(v => v.nextReview <= getTodayStr()).length;
  const dueSummary = document.getElementById('dueVocabSummary');
  if (dueSummary) {
    dueSummary.textContent = `복습 대상 ${dueCount}개 · 즐겨찾기 ${state.favorites.length}개`;
  }

  document.getElementById('vocabCategoryChips').innerHTML = VOCAB_CATEGORIES.map(cat => `
    <button class="filter-chip ${selectedVocabCategory === cat ? 'active' : ''}" onclick="selectVocabCat('${cat}')">${cat}</button>
  `).join('');

  const filters = [
    ['all', '전체'],
    ['fav', '즐겨찾기'],
    ['done', '학습 기록'],
    ['due', '복습 필요']
  ];
  document.getElementById('vocabFilterChips').innerHTML = filters.map(([key, label]) => `
    <button class="filter-chip ${selectedVocabFilter === key ? 'active' : ''}" onclick="selectVocabFilter('${key}')">${label}</button>
  `).join('');

  const q = (document.getElementById('vocabSearch').value || '').trim().toLowerCase();
  const filtered = VOCAB_DATA.filter(v => {
    const srs = state.vocabSrs[v.id];
    const isFav = state.favorites.includes(v.id);
    const isDue = !srs || srs.nextReview <= getTodayStr();
    const catOk = selectedVocabCategory === '전체' || v.category === selectedVocabCategory;
    const fltOk =
      selectedVocabFilter === 'all' ||
      (selectedVocabFilter === 'fav' && isFav) ||
      (selectedVocabFilter === 'done' && Boolean(srs)) ||
      (selectedVocabFilter === 'due' && isDue);
    const qOk = !q || v.jp.toLowerCase().includes(q) || v.read.toLowerCase().includes(q) || v.mean.toLowerCase().includes(q) || v.ex.toLowerCase().includes(q) || v.exMean.toLowerCase().includes(q);
    return catOk && fltOk && qOk;
  });

  if (filtered.length === 0) {
    document.getElementById('vocabList').innerHTML = `
      <div class="card" style="text-align:center; padding:24px 16px;">
        <div style="font-weight:900; margin-bottom:6px;">조건에 맞는 단어가 없습니다.</div>
        <div style="font-size:0.875rem; color:var(--text-muted); margin-bottom:12px;">검색어나 주제·상태 필터를 초기화해 다시 확인해 보세요.</div>
        <button class="btn btn-outline btn-sm" onclick="selectedVocabCategory='전체'; selectedVocabFilter='all'; document.getElementById('vocabSearch').value=''; renderVocab();">필터 초기화</button>
      </div>
    `;
    return;
  }

  document.getElementById('vocabList').innerHTML = filtered.map(v => {
    const srs = state.vocabSrs[v.id];
    const isFav = state.favorites.includes(v.id);
    const mastery = getMasteryInfo(srs);
    const statusText = srs
      ? `숙달 단계: ${mastery.label} · 복습 ${srs.reviews}회 · 다음 복습 ${srs.nextReview}`
      : '숙달 단계: 신규 · 복습 체크 시 예약';
    return `
      <div class="vocab-item">
        <div class="vocab-head">
          <div style="min-width:0;">
            <div class="vocab-word jp">${v.jp}</div>
            <div class="vocab-read">${v.read} · <span style="color:var(--text-muted);">${v.category} · ${v.pos}</span></div>
            <div class="vocab-mean">${v.mean}</div>
            <div class="example-box" style="margin-top:8px;">
              <div style="min-width:0;">
                <div class="jp" style="font-size:1.0625rem; font-weight:800;">${v.ex}</div>
                <div style="font-size:0.875rem; color:var(--text-muted); margin-top:2px;">${v.exMean}</div>
              </div>
              <button class="audio-btn" onclick="speakJP('${v.ex}')" aria-label="예문 듣기">🔊</button>
            </div>
          </div>
          <div class="vocab-actions">
            <button class="audio-btn" onclick="speakJP('${v.speak}')" aria-label="발음 듣기">🔊</button>
            <button class="btn ${isFav ? 'btn-secondary' : 'btn-outline'} btn-sm" onclick="toggleFavoriteVocab('${v.id}')">${isFav ? '★' : '☆'}</button>
            <button class="btn ${srs ? 'btn-gold' : 'btn-outline'} btn-sm" onclick="reviewVocabItem('${v.id}')">
              ${srs ? `✓ ${mastery.label}` : '복습 체크'}
            </button>
          </div>
        </div>
        <div class="vocab-srs">${statusText} · 관련 레슨 ${String(v.lessonId).padStart(3,'0')}</div>
      </div>
    `;
  }).join('');
}

function selectVocabCat(cat) {
  selectedVocabCategory = cat;
  renderVocab();
}

function reviewVocabItem(id) {
  state.vocabSrs[id] = advanceSrsEntry(state.vocabSrs[id], true);
  const days = SRS_INTERVALS[state.vocabSrs[id].stageIdx] || 1;
  state.xp += 3;
  markStudiedToday();
  saveState('xp');
  renderVocab();
  showToast(`${days}일 뒤 복습 예약 완료 · +3 XP`);
}

function startWeakVocabDrill() {
  const dueOrWeak = VOCAB_DATA.filter(v => {
    const srs = state.vocabSrs[v.id];
    return !srs || srs.nextReview <= getTodayStr() || (srs.reviews || 0) < 3;
  });
  const pool = (dueOrWeak.length ? dueOrWeak : VOCAB_DATA).slice(0, 6);
  const questions = pool.map(v => {
    const distractors = VOCAB_DATA
      .filter(x => x.id !== v.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(x => x.mean);
    const options = [v.mean, ...distractors].sort(() => Math.random() - 0.5);
    return {
      type: 'mcq',
      vocabId: v.id,
      prompt: `「${v.speak}」의 뜻으로 알맞은 것을 고르세요.`,
      target: v.jp,
      audio: v.speak,
      options,
      answer: v.mean,
      explain: `${v.jp}(${v.read})은 「${v.mean}」을 뜻합니다. 예문: ${v.ex} (${v.exMean})`
    };
  });

  session = {
    mode: 'weak_vocab',
    lesson: { id: 'weak_vocab', code: 'WV', title: '약한 단어 집중 복습', skill: 'vocab', isUnitTest: false },
    step: 0,
    questions,
    selected: null,
    builtWords: [],
    checked: false,
    correctCount: 0,
    comboCount: 0,
    newVocabCount: 0,
    reviewedVocabCount: pool.length
  };
  document.getElementById('lessonModal').classList.add('open');
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function renderMistakes() {
  const list = document.getElementById('mistakeList');
  if (state.mistakes.length === 0) {
    list.innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">복습할 오답이 없습니다.</div>`;
    return;
  }
  const sorted = [...state.mistakes].sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  list.innerHTML = sorted.map(m => `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span class="q-type-badge">${(m.wrongCount || 1) >= 2 ? '반복 오답 · 집중 주의' : '오답 기록'}</span>
        <span class="nowrap-unit" style="font-size:0.8125rem; font-weight:900; color:var(--primary-dark);">오답 ${m.wrongCount || 1}회</span>
      </div>
      <div style="font-weight:900; margin:6px 0;">${m.prompt}</div>
      ${m.target ? `<div class="jp" style="font-size:1.25rem; font-weight:900; color:var(--secondary-dark); margin-bottom:4px;">${m.target}</div>` : ''}
      <div style="font-size:0.9375rem; font-weight:800; color:var(--text);">정답: ${Array.isArray(m.answer) ? m.answer.join(' ') : m.answer}</div>
      <div style="font-size:0.875rem; color:var(--text-muted); margin-top:3px;">${m.explain}</div>
    </div>
  `).join('');
}

function renderGrammar() {
  const q = (document.getElementById('grammarSearch').value || '').trim().toLowerCase();
  const filtered = GRAMMAR_DATA.filter(g =>
    g.title.toLowerCase().includes(q) || g.desc?.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q) || g.related.join(' ').toLowerCase().includes(q)
  );
  document.getElementById('grammarList').innerHTML = filtered.map(g => `
    <div class="card">
      <span class="grammar-tag">${g.tag}</span>
      <h3 style="margin:0 0 8px; font-size:1.125rem; font-weight:900;">${g.title}</h3>
      <div style="font-size:0.9375rem; margin-bottom:6px;"><strong>의미:</strong> ${g.meaning}</div>
      <div style="font-size:0.9375rem; margin-bottom:6px;"><strong>접속 규칙:</strong> ${g.connection}</div>
      <p style="margin:0 0 8px; font-size:0.9375rem; color:var(--text-muted);"><strong>활용 방법:</strong> ${g.usage}</p>
      <div style="font-size:0.875rem; color:var(--primary-dark); font-weight:700; margin-bottom:8px;"><strong>주의할 점:</strong> ${g.caution}</div>
      <div class="link-pills">
        ${g.related.map(r => `<span class="link-pill">비슷한 문법·연결: ${r}</span>`).join('')}
      </div>
      <div class="example-box">
        <div style="min-width:0;">
          <div class="jp" style="font-size:1.25rem; font-weight:900;">${g.ex}</div>
          <div style="font-size:0.875rem; color:var(--text-muted); margin-top:2px;">한국어 해석: ${g.exMean}</div>
        </div>
        <button class="audio-btn" onclick="speakJP('${g.ex}')" aria-label="예문 듣기">🔊</button>
      </div>
    </div>
  `).join('');
}

function renderConvo() {
  document.getElementById('convoList').innerHTML = CONVO_DATA.map(c => `
    <div class="card">
      <h3 style="margin:0 0 4px; font-size:1.125rem; font-weight:900;">💬 ${c.title}</h3>
      <div style="font-size:0.875rem; color:var(--text-muted); margin-bottom:8px;"><strong>사용 상황:</strong> ${c.situation}</div>
      <div class="link-pills" style="margin-bottom:10px;">
        ${c.keyWords.map(w => `<span class="link-pill">주요 표현: ${w}</span>`).join('')}
      </div>
      ${c.lines.map(l => `
        <div class="example-box" style="margin-bottom:8px;">
          <div style="min-width:0;">
            <div style="font-size:0.8125rem; font-weight:900; color:${l.spk === 'A' ? 'var(--primary-dark)' : 'var(--secondary-dark)'};">${l.spk}</div>
            <div class="jp" style="font-size:1.25rem; font-weight:800;">${l.jp}</div>
            <div style="font-size:0.875rem; color:var(--secondary-dark); font-weight:700;">읽기: ${l.read}</div>
            <div style="font-size:0.875rem; color:var(--text-muted);">해석: ${l.mean}</div>
          </div>
          <button class="audio-btn" onclick="speakJP('${l.jp}')" aria-label="대화 듣기">🔊</button>
        </div>
      `).join('')}
    </div>
  `).join('');
}

function renderAchievements() {
  document.getElementById('streakBig').textContent = `🔥 ${state.streak}일`;
  document.getElementById('streakMax').textContent = `${state.maxStreak}일`;

  const labels = ['일','월','화','수','목','금','토'];
  document.getElementById('weekRow').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const done = state.studyDates.includes(key);
    return `<div class="day-chip ${done ? 'done' : ''}">${labels[d.getDay()]}<br>${done ? '✓' : '·'}</div>`;
  }).join('');

  document.getElementById('badgeGrid').innerHTML = ACHIEVEMENTS.map(a => {
    const unlocked = a.check(state);
    return `
      <div class="badge-card ${unlocked ? 'unlocked' : ''}">
        <div class="badge-icon">${a.icon}</div>
        <div class="badge-title">${a.title}</div>
        <div class="badge-desc">${a.desc}</div>
      </div>
    `;
  }).join('');
}

function calcSkillPct(key) {
  const s = state.skillStats[key];
  if (!s || s.total === 0) return 0;
  return Math.round((s.right / s.total) * 100);
}

function renderStats() {
  const lv = getLevelInfo(state.xp);
  const acc = state.totalAnswered === 0 ? 0 : Math.round((state.totalCorrect / state.totalAnswered) * 100);
  const dueCount = Object.values(state.vocabSrs).filter(v => v.nextReview <= getTodayStr()).length;
  const masteredCount = Object.values(state.vocabSrs).filter(v => getMasteryInfo(v).level >= 3).length;
  const estMinutes = state.completedLessons.reduce((sum, id) => {
    const found = LESSONS.find(l => l.id === id);
    return sum + (found ? found.minutes : 7);
  }, 0);

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-box"><div class="stat-box-val">${state.completedLessons.length}/${LESSONS.length}</div><div class="stat-box-lbl">완료 레슨 · 약 ${estMinutes}분</div></div>
    <div class="stat-box"><div class="stat-box-val">${acc}%</div><div class="stat-box-lbl">전체 정답률</div></div>
    <div class="stat-box"><div class="stat-box-val">${masteredCount}/${VOCAB_DATA.length}</div><div class="stat-box-lbl">익숙함·숙달 단어</div></div>
    <div class="stat-box"><div class="stat-box-val">복습 ${dueCount} · 오답 ${state.mistakes.length}</div><div class="stat-box-lbl">복습 대기 · 오답</div></div>
  `;

  const skills = [
    ['kana', '문자(히라가나·가타카나)', ''],
    ['vocab', '어휘 숙련도', 'blue'],
    ['grammar', '문법 숙련도', ''],
    ['speaking', '회화·표현 숙련도', 'blue'],
    ['reading', '독해·듣기·종합 숙련도', 'yellow']
  ];
  document.getElementById('proficiencyBox').innerHTML = skills.map(([k, lbl, colorCls]) => {
    const pct = calcSkillPct(k);
    return `
      <div class="skill-row">
        <div class="skill-top"><span>${lbl}</span><span class="nowrap-unit">${pct}%</span></div>
        <div class="progress-bar"><div class="progress-fill ${colorCls}" style="width:${pct}%;"></div></div>
      </div>
    `;
  }).join('');

  document.getElementById('statLvLabel').textContent = `현재 Lv. ${lv.lv}`;
  document.getElementById('statXpLabel').textContent = `${lv.current} / ${lv.needed} XP`;
  document.getElementById('statNextXpText').textContent = `다음 레벨까지 ${lv.remainingToNext} XP 남음`;
  document.getElementById('statXpFill').style.width = `${lv.pct}%`;
}

// =========================================================================
// 4. 레슨 · 피드백 · 결과 화면 · 내부 일본어 가상 키보드
// =========================================================================
let session = null;

function openLesson(lessonId) {
  if (!isLessonUnlocked(lessonId)) {
    showToast('이전 레슨을 먼저 완료해 주세요.');
    return;
  }
  const lesson = LESSONS.find(l => l.id === lessonId);
  const newVocabCount = (lesson.vocabIds || []).filter(vid => !state.vocabSrs[vid]).length;
  session = {
    mode: 'lesson',
    lesson,
    step: -1,
    questions: [...lesson.questions],
    selected: null,
    builtWords: [],
    checked: false,
    correctCount: 0,
    comboCount: 0,
    newVocabCount,
    reviewedVocabCount: (lesson.vocabIds || []).length
  };
  document.getElementById('lessonModal').classList.add('open');
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function startMistakeReview() {
  if (state.mistakes.length === 0) {
    showToast('현재 복습할 오답이 없습니다.');
    return;
  }
  const prioritized = [...state.mistakes].sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  session = {
    mode: 'review',
    lesson: { id: 'review', code: 'RV', title: '오답 복습', skill: 'vocab', isUnitTest: false },
    step: 0,
    questions: prioritized,
    selected: null,
    builtWords: [],
    checked: false,
    correctCount: 0,
    comboCount: 0,
    newVocabCount: 0,
    reviewedVocabCount: prioritized.length
  };
  document.getElementById('lessonModal').classList.add('open');
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onLessonStart();
  }
  renderStep();
}

function closeLesson() {
  document.getElementById('lessonModal').classList.remove('open');
  session = null;
  if (window.MascotController) {
    window.MascotController.refreshSlots();
    window.MascotController.onReturnIdle();
  }
  renderJourney();
  renderVocab();
  renderStats();
}

function openNextLessonFromResult() {
  const nextId = getNextLessonId();
  closeLesson();
  openLesson(nextId);
}

function switchVkScript(mode) {
  vkScriptMode = mode;
  renderVirtualKeyboard();
}

function applyVkTransform(fnType) {
  const inp = document.getElementById('qInput');
  if (!inp || session.checked) return;
  const val = inp.value;
  if (!val) return;
  const lastChar = val.slice(-1);
  const head = val.slice(0, -1);

  if (fnType === 'dakuten' && VK_DAKUTEN[lastChar]) {
    inp.value = head + VK_DAKUTEN[lastChar];
  } else if (fnType === 'handakuten' && VK_HANDAKUTEN[lastChar]) {
    inp.value = head + VK_HANDAKUTEN[lastChar];
  } else if (fnType === 'sokuon') {
    const smallTsu = /[ア-ン]/.test(lastChar) ? 'ッ' : 'っ';
    inp.value = head + smallTsu + lastChar;
  } else if (fnType === 'choon') {
    inp.value = val + 'ー';
  } else if (fnType === 'space') {
    inp.value = val + ' ';
  } else if (fnType === 'backspace') {
    inp.value = head;
  } else if (fnType === 'clear') {
    inp.value = '';
  }
  session.selected = inp.value.trim();
}

function appendVkChar(ch) {
  const inp = document.getElementById('qInput');
  if (!inp || session.checked) return;
  inp.value = inp.value + ch;
  session.selected = inp.value.trim();
}

function renderVirtualKeyboard() {
  const box = document.getElementById('jpVirtualKeyboard');
  if (!box) return;
  const keys = vkScriptMode === 'hira' ? VK_HIRAGANA : VK_KATAKANA;
  const yoon = vkScriptMode === 'hira' ? ['ゃ', 'ゅ', 'ょ'] : ['ャ', 'ュ', 'ョ'];
  box.innerHTML = `
    <div class="jp-vk-box">
      <div class="jp-vk-toolbar">
        <button type="button" class="filter-chip ${vkScriptMode === 'hira' ? 'active' : ''}" onclick="switchVkScript('hira')">히라가나</button>
        <button type="button" class="filter-chip ${vkScriptMode === 'kata' ? 'active' : ''}" onclick="switchVkScript('kata')">가타카나</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('dakuten')">탁음(゛)</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('handakuten')">반탁음(゜)</button>
        ${yoon.map(y => `<button type="button" class="filter-chip jp" onclick="appendVkChar('${y}')">${y}</button>`).join('')}
        <button type="button" class="filter-chip" onclick="applyVkTransform('sokuon')">작은 っ</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('choon')">장음(ー)</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('space')">공백</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('backspace')">삭제</button>
        <button type="button" class="filter-chip" onclick="applyVkTransform('clear')">초기화</button>
      </div>
      <div class="jp-vk-grid">
        ${keys.map(k => `<button type="button" class="jp-vk-key jp" onclick="appendVkChar('${k}')">${k}</button>`).join('')}
      </div>
    </div>
  `;
}


function normalizeJpAnswer(str) {
  return String(str || '').replace(/[\s\u3000]+/g, '').trim();
}

function renderStep() {
  const body = document.getElementById('lessonBody');
  const footer = document.getElementById('lessonFooter');
  const footerInner = document.getElementById('lessonFooterInner');
  const titleEl = document.getElementById('lessonModalTitle');
  footer.className = 'lesson-footer';

  if (titleEl) {
    titleEl.textContent = `${session.lesson.code}. ${session.lesson.title}`;
  }

  const total = session.questions.length;
  const pct = session.step < 0 ? 8 : Math.round((session.step / total) * 100);
  document.getElementById('lessonProgressFill').style.width = `${pct}%`;
  document.getElementById('lessonStepText').textContent = session.step < 0 ? '개념' : `${session.step + 1} / ${total}`;

  if (session.step === -1) {
    const l = session.lesson;
    const linkedVocab = VOCAB_DATA.filter(v => (l.vocabIds || []).includes(v.id));
    body.innerHTML = `
      <span class="q-type-badge">LESSON ${l.code} · ${l.typeLabel}</span>
      <h2 style="margin:6px 0 6px; font-size:1.35rem; font-weight:900;">${l.title}</h2>
      <p style="margin:0 0 12px; color:var(--text-muted); font-size:0.96875rem;">${l.conceptDesc}</p>
      <div class="concept-grid">
        ${l.cards.map(c => `
          <div class="kana-cell" onclick="speakJP('${c.ch}')">
            <div class="kana-char jp">${c.ch}</div>
            <div class="kana-romaji">${c.ro}</div>
            <div class="kana-mean">${c.ex}</div>
          </div>
        `).join('')}
      </div>
      ${linkedVocab.length ? `
        <div style="margin-top:12px;">
          <div style="font-size:0.875rem; font-weight:900; margin-bottom:6px;">연계 어휘</div>
          ${linkedVocab.map(v => `
            <div class="example-box" style="margin-bottom:6px;">
              <div style="min-width:0;">
                <span class="jp" style="font-size:1.125rem; font-weight:900;">${v.jp}</span>
                <span style="font-size:0.875rem; color:var(--text-muted); margin-left:6px;">${v.mean}</span>
              </div>
              <button class="audio-btn" onclick="speakJP('${v.speak}')" aria-label="단어 발음">🔊</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="card" style="background:var(--bg); margin-top:12px; font-size:0.9375rem; font-weight:700;">
        ${l.note}
      </div>
    `;
    footerInner.innerHTML = `<button class="btn btn-primary btn-block" onclick="nextStep()">연습 문제 시작</button>`;
    return;
  }

  if (session.step >= total) {
    const scorePct = total === 0 ? 100 : Math.round((session.correctCount / total) * 100);
    const passed = !session.lesson.isUnitTest || scorePct >= 80;
    const prevLv = getLevelInfo(state.xp).lv;
    let xpGain = 0;
    let streakIncreased = false;

    if (passed && !session.rewardClaimed) {
      session.rewardClaimed = true;
      xpGain = session.mode === 'lesson' ? (session.lesson.isUnitTest ? 40 : 20) : 15;
      state.xp += xpGain;
      streakIncreased = markStudiedToday();

      if (session.mode === 'lesson') {
        const prevLp = state.lessonProgress[session.lesson.id] || { attempts: 0, bestScore: 0 };
        state.lessonProgress[session.lesson.id] = {
          attempts: prevLp.attempts + 1,
          bestScore: Math.max(prevLp.bestScore, scorePct),
          lastReviewed: getTodayStr()
        };
        const isFirstCompletion = !state.completedLessons.includes(session.lesson.id);
        if (isFirstCompletion) {
          state.completedLessons.push(session.lesson.id);
          state.dailyCompleted += 1;
          if (state.dailyCompleted >= 3 && !state.dailyGoalBonusClaimed) {
            state.dailyGoalBonusClaimed = true;
            state.xp += 20;
            xpGain += 20;
            showToast('오늘의 신규 학습 목표 달성 · +20 XP 추가');
          }
        }
        (session.lesson.vocabIds || []).forEach(vid => {
          state.vocabSrs[vid] = advanceSrsEntry(state.vocabSrs[vid], scorePct >= 60);
        });
      }
      session.earnedXp = xpGain;
    } else {
      xpGain = session.earnedXp || 0;
    }

    const newLv = getLevelInfo(state.xp).lv;
    const leveledUp = passed && newLv > prevLv;
    saveState(leveledUp ? 'lv' : (streakIncreased ? 'streak' : (passed ? 'xp' : '')));

    const upcomingLesson = LESSONS.find(l => l.id === getNextLessonId()) || LESSONS[0];

    body.innerHTML = `
      <div style="text-align:center; padding:16px 8px;">
        <div id="mascotSlotResult" class="mascot-slot" style="justify-content:center; margin-bottom:10px;"></div>
        <h2 style="margin:0 0 6px; font-size:1.4rem; font-weight:900;">${passed ? (leveledUp ? '레벨 상승 & 레슨 완료!' : '레슨 완료!') : '단원 평가 80% 미달'}</h2>
        <p style="color:var(--text-muted); margin:0 0 14px; font-size:0.9375rem;">
          ${passed ? '다음 레슨으로 자연스럽게 이어가 보세요.' : '정답률 80% 이상 달성 시 다음 스테이지가 열립니다.'}
        </p>
        ${passed ? `<div class="stat-pill lv nowrap-unit" style="font-size:0.95rem; padding:7px 14px; margin-bottom:14px;">⚡ +${xpGain} XP 획득</div>` : ''}

        <div class="stats-grid" style="text-align:left; margin-bottom:12px;">
          <div class="stat-box" style="padding:11px;">
            <div class="stat-box-val" style="font-size:1.15rem;">${scorePct}% (${session.correctCount}/${total})</div>
            <div class="stat-box-lbl">정답률 · 맞힌 문제 수</div>
          </div>
          <div class="stat-box" style="padding:11px;">
            <div class="stat-box-val" style="font-size:1.15rem; color:var(--secondary-dark);">+${session.newVocabCount || 0} / ${session.reviewedVocabCount || 0}</div>
            <div class="stat-box-lbl">새 단어 / 복습 단어</div>
          </div>
        </div>

        <div class="card" style="text-align:left; background:var(--bg); margin-bottom:0;">
          <div style="font-size:0.8125rem; font-weight:900; color:var(--primary-dark);">다음 학습 안내</div>
          <div style="font-size:1rem; font-weight:900; margin-top:2px;">LESSON ${upcomingLesson.code} · ${upcomingLesson.title}</div>
        </div>
      </div>
    `;

    if (window.MascotController) {
      window.MascotController.refreshSlots();
      if (passed) {
        window.MascotController.onLessonComplete(leveledUp, streakIncreased);
      } else {
        window.MascotController.onAnswerWrong();
      }
    }

    footerInner.innerHTML = passed
      ? `<button class="btn btn-primary btn-block" onclick="openNextLessonFromResult()">다음 레슨 바로 시작하기 →</button>`
      : `<button class="btn btn-secondary btn-block" onclick="openLesson(${session.lesson.id})">다시 도전하기</button>`;
    document.getElementById('lessonProgressFill').style.width = '100%';
    return;
  }

  const q = session.questions[session.step];
  session.selected = null;
  session.builtWords = [];
  session.checked = false;

  if (window.MascotController) {
    window.MascotController.onQuestionView();
  }

  const badgeText = q.isCumulative
    ? `문제 ${session.step + 1} / ${total} · 이전 단계 누적 복습`
    : `문제 ${session.step + 1} / ${total} · ${q.type.toUpperCase()}`;

  let html = `
    <div class="q-top-bar">
      <span class="q-type-badge">${badgeText}</span>
      <div id="mascotSlotQuiz" class="mascot-slot"></div>
    </div>
    <h2 class="q-prompt">${q.prompt}</h2>
  `;

  if (q.type === 'listen') {
    html += `<div class="q-target"><button class="btn btn-secondary" onclick="speakJP('${q.audio}')">🔊 일본어 음성 재생</button></div>`;
  } else if (q.target) {
    html += `<div class="q-target jp">${q.target} ${q.audio ? `<button class="audio-btn" style="vertical-align:middle;" onclick="speakJP('${q.audio}')" aria-label="음성 재생">🔊</button>` : ''}</div>`;
  }

  if (q.type === 'mcq' || q.type === 'listen') {
    html += `<div class="options-grid">${q.options.map(o => `<button class="opt-btn jp" onclick="pickOpt(this, '${o.replace(/'/g, "\\'")}')">${o}</button>`).join('')}</div>`;
  } else if (q.type === 'build') {
    html += `<div class="build-zone" id="buildZone"></div><div class="word-bank">${q.bank.map((w, i) => `<button class="word-chip jp" id="wb-${i}" onclick="pickWord('${w}', ${i})">${w}</button>`).join('')}</div>`;
  } else if (q.type === 'input') {
    html += `
      <input type="text" class="text-input-quiz jp" id="qInput" placeholder="일본어 IME 또는 아래 가상 키보드로 입력..." oninput="session.selected = this.value.trim()" />
      <div id="jpVirtualKeyboard"></div>
    `;
  }

  body.innerHTML = html;
  if (q.type === 'input') {
    renderVirtualKeyboard();
  }
  if (window.MascotController) {
    window.MascotController.refreshSlots();
  }
  footerInner.innerHTML = `<button class="btn btn-primary btn-block" onclick="submitAnswer()">정답 확인</button>`;
}

function pickOpt(btn, val) {
  if (session.checked) return;
  document.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  session.selected = val;
}

function pickWord(word, idx) {
  if (session.checked) return;
  const chip = document.getElementById(`wb-${idx}`);
  const pos = session.builtWords.findIndex(x => x.idx === idx);
  if (pos >= 0) {
    session.builtWords.splice(pos, 1);
    chip.style.opacity = '1';
  } else {
    session.builtWords.push({ word, idx });
    chip.style.opacity = '0.35';
  }
  document.getElementById('buildZone').innerHTML = session.builtWords
    .map(x => `<button class="word-chip jp" onclick="pickWord('${x.word}', ${x.idx})">${x.word}</button>`)
    .join('');
}

function submitAnswer() {
  if (session.checked) return;
  const q = session.questions[session.step];
  let ok = false;

  if (q.type === 'build') {
    if (!session.builtWords.length) { showToast('단어 카드를 선택해 주세요.'); return; }
    ok = normalizeJpAnswer(session.builtWords.map(x => x.word).join('')) === normalizeJpAnswer(q.answer.join(''));
  } else if (q.type === 'input') {
    const val = (document.getElementById('qInput').value || '').trim();
    if (!val) { showToast('답을 입력해 주세요.'); return; }
    const normInput = normalizeJpAnswer(val);
    ok = q.answer.some(ans => normalizeJpAnswer(ans) === normInput);
  } else {
    if (!session.selected) { showToast('보기를 선택해 주세요.'); return; }
    ok = session.selected === q.answer;
  }

  session.checked = true;
  state.totalAnswered += 1;

  const sk = session.lesson.skill || 'vocab';
  if (!state.skillStats[sk]) state.skillStats[sk] = { right: 0, total: 0 };
  state.skillStats[sk].total += 1;

  if (q.vocabId) {
    state.vocabSrs[q.vocabId] = advanceSrsEntry(state.vocabSrs[q.vocabId], ok);
  }

  const footer = document.getElementById('lessonFooter');
  const footerInner = document.getElementById('lessonFooterInner');

  if (ok) {
    session.correctCount += 1;
    session.comboCount += 1;
    state.totalCorrect += 1;
    state.skillStats[sk].right += 1;
    const bonusXp = session.comboCount >= 2 ? 10 : 5;
    state.xp += bonusXp;

    if (q.type === 'mcq' || q.type === 'listen') {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        if (btn.textContent.trim() === q.answer) {
          btn.style.background = '#ECFDF5';
          btn.style.borderColor = '#16A34A';
          btn.style.color = '#15803D';
        }
      });
    }

    if (session.mode === 'review') {
      state.mistakes = state.mistakes.filter(m => m.prompt !== q.prompt);
    }
    if (window.MascotController) {
      window.MascotController.onAnswerCorrect(session.comboCount);
    }
    footer.className = 'lesson-footer correct';
    footerInner.innerHTML = `
      <div class="feedback-title correct">✓ 잘했어요 · 정답입니다 (+${bonusXp} XP${session.comboCount >= 2 ? ' · 연속 정답 보너스' : ''})</div>
      <div class="feedback-desc">${q.explain}</div>
      <button class="btn btn-gold btn-block" onclick="nextStep()">다음 문제 →</button>
    `;
    saveState('xp');
  } else {
    session.comboCount = 0;
    document.getElementById('lessonBody').classList.add('shake');
    setTimeout(() => document.getElementById('lessonBody').classList.remove('shake'), 320);

    if (q.type === 'mcq' || q.type === 'listen') {
      document.querySelectorAll('.opt-btn').forEach(btn => {
        const label = btn.textContent.trim();
        if (label === session.selected) {
          btn.style.background = '#FEF2F2';
          btn.style.borderColor = '#DC2626';
          btn.style.color = '#B91C1C';
        } else if (label === q.answer) {
          btn.style.background = '#ECFDF5';
          btn.style.borderColor = '#16A34A';
          btn.style.color = '#15803D';
        }
      });
    }

    const existing = state.mistakes.find(m => m.prompt === q.prompt);
    if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
    } else {
      state.mistakes.push({ ...q, wrongCount: 1 });
    }
    if (window.MascotController) {
      window.MascotController.onAnswerWrong();
    }
    const ansStr = Array.isArray(q.answer) ? q.answer.join(' ') : q.answer;
    footer.className = 'lesson-footer wrong';
    footerInner.innerHTML = `
      <div class="feedback-title wrong">✕ 괜찮아요, 다시 확인해 봐요 · 정답: ${ansStr}</div>
      <div class="feedback-desc">오답 노트에 자동 저장되었어요. ${q.explain}</div>
      <button class="btn btn-primary btn-block" onclick="nextStep()">다음 문제 →</button>
    `;
    saveState();
  }
}

function nextStep() {
  session.step += 1;
  renderStep();
}

// =========================================================================
// 5. JSON 백업 / 복원 / 초기화
// =========================================================================
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nihongo-journey-${getTodayStr()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON 백업 파일을 다운로드했습니다.');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      state = { ...defaultState(), ...JSON.parse(ev.target.result) };
      saveState();
      renderJourney();
      renderStats();
      showToast('학습 기록을 복원했습니다.');
    } catch {
      showToast('올바른 JSON 파일이 아닙니다.');
    }
  };
  reader.readAsText(file);
}

function resetAllData() {
  if (!confirm('모든 학습 기록과 오답 노트를 초기화할까요?')) return;
  state = defaultState();
  saveState();
  renderJourney();
  renderStats();
  showToast('기록이 초기화되었습니다.');
}

updateHeader();
renderJourney();
if (window.MascotController) {
  window.MascotController.init();
}
