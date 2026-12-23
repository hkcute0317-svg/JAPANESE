// =========================================================================
// 1. 커리큘럼 데이터 (8 스테이지 · 48 레슨 체계, 기존 콘텐츠 보존)
// =========================================================================
const STAGES = [
  { id: 1, badge: 'STAGE 01 · 완전 기초', title: '일본어 문자 입문 (히라가나)', goal: '히라가나 읽기와 기본 발음 구분', unlockCond: '첫 단계 바로 시작 가능' },
  { id: 2, badge: 'STAGE 02 · 문자 완성', title: '가타카나와 발음', goal: '가타카나 구분 및 외래어 읽기', unlockCond: 'STAGE 01 레슨 완료 후 개방' },
  { id: 3, badge: 'STAGE 03 · 기초 문법', title: '일본어 첫 문장', goal: '자기소개와 명사 문장(です·じゃありません·か)', unlockCond: 'STAGE 02 레슨 완료 후 개방' },
  { id: 4, badge: 'STAGE 04 · 기초 확장', title: '명사와 생활 표현', goal: '숫자·날짜·시간·지시어·장소·소유 표현', unlockCond: 'STAGE 03 레슨 완료 후 개방' },
  { id: 5, badge: 'STAGE 05 · 초급 문법', title: '동사와 행동 표현', goal: 'ます형·부정·과거 및 조사 を·に·で', unlockCond: 'STAGE 04 레슨 완료 후 개방' },
  { id: 6, badge: 'STAGE 06 · 초급 문법', title: '형용사와 감정 표현', goal: 'い형용사·な형용사·선호·비교 표현', unlockCond: 'STAGE 05 레슨 완료 후 개방' },
  { id: 7, badge: 'STAGE 07 · 응용 학습', title: '문장 확장과 응용', goal: 'て형 기초·부탁·허락·금지·희망 표현', unlockCond: 'STAGE 06 레슨 완료 후 개방' },
  { id: 8, badge: 'STAGE 08 · 초급 마무리', title: '종합 복습과 평가', goal: '기초 어휘·문법·한자·독해·듣기 종합 점검', unlockCond: 'STAGE 07 레슨 완료 후 개방' }
];

const LESSON_TITLES_BY_STAGE = {
  1: ['일본어의 문자 체계 이해', '히라가나 あ행~な행', '히라가나 は행~わ행', '히라가나 탁음과 반탁음', '요음, 촉음, 장음', '히라가나 종합 테스트'],
  2: ['가타카나 あ행~な행', '가타카나 は행~わ행', '가타카나 탁음과 반탁음', '가타카나 요음과 장음', '외래어 읽기', '문자 종합 테스트'],
  3: ['인사와 기본 표현', '명사와 です', 'は와 が의 기초', 'じゃありません', '의문문과 か', '자기소개 만들기'],
  4: ['숫자와 개수', '날짜와 요일', '시간 표현', '이것·그것·저것', '장소와 위치', '물건과 소유 표현'],
  5: ['일본어 동사의 기초', 'ます형', 'ません 부정형', 'ました 과거형', 'ませんでした', '조사 を・に・で'],
  6: ['い형용사', 'な형용사', '형용사 부정형', '형용사 과거형', '좋아하는 것과 싫어하는 것', '비교와 정도 표현'],
  7: ['て형의 기초', 'てください', 'てもいいです', 'てはいけません', '〜たいです', '이유와 연결 표현'],
  8: ['기초 어휘 종합 복습', '기초 문법 종합 복습', '기초 한자', '짧은 문장 독해', '기초 듣기', '최종 종합 평가']
};

const RICH_LESSONS = {
  1: {
    skill: 'kana',
    typeLabel: '문자 학습',
    minutes: 5,
    conceptDesc: '일본어는 히라가나(기본·조사·어미), 가타카나(외래어·의성어), 한자(뜻 중심 문자)를 함께 사용합니다. 숫자·요일 한자도 초반부터 단어와 함께 조금씩 익히는 것이 좋습니다.',
    note: '주의: 한자를 뒤로만 미루지 말고 水(물), 日(날/해)처럼 기초 단어와 함께 보세요.',
    cards: [
      { ch: 'ひらがな', ro: '히라가나', ex: '기본 문자' },
      { ch: 'カタカナ', ro: '가타카나', ex: '외래어 표기' },
      { ch: '漢字', ro: '한자', ex: '뜻 중심 문자' },
      { ch: '水(みず)', ro: '미즈', ex: '물(기초 한자)' }
    ],
    vocabIds: ['v1', 'v14'],
    questions: [
      { type: 'mcq', prompt: '외래어(커피, 빵 등)를 적을 때 주로 쓰는 문자는?', options: ['가타카나', '히라가나', '로마자만 사용', '한자만 사용'], answer: '가타카나', explain: '외래어나 의성어는 가타카나로 표기합니다.' },
      { type: 'mcq', prompt: '「물」을 뜻하는 단어와 읽기가 바른 것은?', target: '水 / みず', audio: 'みず', options: ['みず (mizu)', 'あさ (asa)', 'いぬ (inu)', 'うみ (umi)'], answer: 'みず (mizu)', explain: '水(みず)는 「물」을 뜻합니다.' },
      { type: 'listen', prompt: '들리는 인사말의 뜻을 고르세요.', audio: 'おはよう', options: ['좋은 아침', '안녕하세요', '고마워요', '죄송해요'], answer: '좋은 아침', explain: 'おはよう는 아침 인사입니다.' }
    ]
  },
  2: {
    skill: 'kana',
    typeLabel: '문자 학습',
    minutes: 6,
    conceptDesc: 'あ·い·う·え·お 모음을 기준으로 か행[k], さ행[s], た행[t], な행[n]이 이어집니다. 글자를 눌러 소리를 확인해 보세요.',
    note: '주의: し는 [시], ち는 [치], つ는 [쓰/츠]로 발음됩니다.',
    cards: [
      { ch: 'あ', ro: 'a', ex: 'あさ 아침' },
      { ch: 'か', ro: 'ka', ex: 'かさ 우산' },
      { ch: 'し', ro: 'shi', ex: 'しお 소금' },
      { ch: 'た', ro: 'ta', ex: 'たべる 먹다' },
      { ch: 'な', ro: 'na', ex: 'なまえ 이름' }
    ],
    vocabIds: ['v2', 'v5', 'v7'],
    questions: [
      { type: 'mcq', prompt: '「かさ」의 뜻은 무엇인가요?', target: 'かさ', audio: 'かさ', options: ['우산', '아침', '이름', '물'], answer: '우산', explain: 'かさ(카사)는 우산입니다.' },
      { type: 'listen', prompt: '들리는 글자를 고르세요.', audio: 'な', options: ['な', 'た', 'か', 'あ'], answer: 'な', explain: '들린 소리는 な행의 な입니다.' },
      { type: 'build', prompt: '「아침」을 뜻하는 히라가나를 순서대로 고르세요.', bank: ['あ', 'さ', 'か', 'な'], answer: ['あ', 'さ'], explain: '아침은 あさ입니다.' }
    ]
  },
  3: {
    skill: 'kana',
    typeLabel: '문자 학습',
    minutes: 6,
    conceptDesc: 'は·ひ·ふ·へ·ほ 뒤로 ま행·や행·ら행·わ행 및 받침 「ん」이 이어집니다.',
    note: '주의: ふ는 입술을 살짝 모아 가볍게 내며, ら행은 혀를 한 번 가볍게 튕깁니다.',
    cards: [
      { ch: 'は', ro: 'ha/wa', ex: 'はな 꽃' },
      { ch: 'ふ', ro: 'fu', ex: 'ふね 배' },
      { ch: 'ま', ro: 'ma', ex: 'まど 창문' },
      { ch: 'や', ro: 'ya', ex: 'やま 산' },
      { ch: 'わ', ro: 'wa', ex: 'わたし 나' }
    ],
    vocabIds: ['v8', 'v23'],
    questions: [
      { type: 'mcq', prompt: '「やま」의 뜻은 무엇인가요?', target: 'やま', audio: 'やま', options: ['산', '바다', '창문', '학교'], answer: '산', explain: 'やま(야마)는 「산」입니다.' },
      { type: 'listen', prompt: '들리는 단어를 고르세요.', audio: 'わたし', options: ['わたし', 'やま', 'はな', 'ふね'], answer: 'わたし', explain: 'わたし는 「나/저」입니다.' },
      { type: 'input', prompt: '「나/저」를 히라가나로 입력하세요.', target: 'watashi', answer: ['わたし'], explain: '나/저는 わたし로 적습니다.' }
    ]
  },
  4: {
    skill: 'kana',
    typeLabel: '문자 학습',
    minutes: 6,
    conceptDesc: '글자 오른쪽 위에 점 두 개(゛)가 붙으면 탁음, 동그라미(゜)가 붙으면 반탁음이 됩니다.',
    note: '주의: 반탁음 기호(゜)는 は행 글자에만 붙습니다.',
    cards: [
      { ch: 'が', ro: 'ga', ex: 'がっこう 학교' },
      { ch: 'ぎ', ro: 'gi', ex: 'ぎんこう 은행' },
      { ch: 'だ', ro: 'da', ex: 'だいがく 대학' },
      { ch: 'ぱ', ro: 'pa', ex: 'ぱん' }
    ],
    vocabIds: ['v22', 'v24'],
    questions: [
      { type: 'mcq', prompt: '「がっこう」의 뜻은?', target: 'がっこう', audio: 'がっこう', options: ['학교', '은행', '병원', '역'], answer: '학교', explain: 'がっこう는 「학교」입니다.' },
      { type: 'listen', prompt: '들리는 탁음 글자를 고르세요.', audio: 'ぎ', options: ['ぎ', 'き', 'び', 'ぴ'], answer: 'ぎ', explain: 'ぎ는 き에 탁점(゛)이 붙은 글자입니다.' },
      { type: 'mcq', prompt: '반탁음 기호(゜)가 붙는 행은 어디인가요?', options: ['は행 → ぱ행', 'か행 → が행', 'さ행 → ざ행', 'た행 → だ행'], answer: 'は행 → ぱ행', explain: '반탁음(゜)은 は행 글자에만 붙습니다.' }
    ]
  },
  5: {
    skill: 'kana',
    typeLabel: '듣기',
    minutes: 7,
    conceptDesc: '작은 や·ゆ·よ가 붙는 요음, 작은 っ로 한 박자 쉬는 촉음, 모음을 길게 늘이는 장음을 익힙니다.',
    note: '주의: 촉음(っ)은 한 박자 숨을 고른 뒤 다음 자음을 발음합니다.',
    cards: [
      { ch: 'しゃ', ro: 'sha', ex: 'しゃしん 사진' },
      { ch: 'きって', ro: 'kitte', ex: '우표(촉음)' },
      { ch: 'おかあさん', ro: 'okaasan', ex: '어머니(장음)' },
      { ch: 'きょう', ro: 'kyou', ex: '오늘(요음+장음)' }
    ],
    vocabIds: ['v25', 'v26'],
    questions: [
      { type: 'mcq', prompt: '「しゃしん」의 뜻은 무엇인가요?', target: 'しゃしん', audio: 'しゃしん', options: ['사진', '오늘', '우표', '음식'], answer: '사진', explain: 'しゃしん(샤신)은 「사진」입니다.' },
      { type: 'listen', prompt: '들리는 단어를 고르세요.', audio: 'きょう', options: ['きょう', 'しゃしん', 'きって', 'みず'], answer: 'きょう', explain: 'きょう(쿄-)는 「오늘」을 뜻합니다.' },
      { type: 'mcq', prompt: '작은 「っ」가 들어간 표기의 특징은?', options: ['한 박자 쉬고 다음 자음을 발음', '앞 글자를 길게 늘여 읽음', '받침 ㄴ으로 읽음', '무음 처리함'], answer: '한 박자 쉬고 다음 자음을 발음', explain: '촉음(っ)은 한 박자 간격을 두고 다음 소리를 냅니다.' }
    ]
  },
  6: {
    skill: 'kana',
    typeLabel: '종합 평가',
    minutes: 8,
    isUnitTest: true,
    conceptDesc: '히라가나 전범위 종합 테스트입니다. 단원 테스트는 정답률 80% 이상 달성 시 통과합니다.',
    note: '주의: 80% 미만이어도 언제든 재도전하여 통과할 수 있습니다.',
    cards: [
      { ch: 'あ〜ん', ro: '히라가나 전범위', ex: '종합 점검' },
      { ch: '80%+', ro: '통과 기준', ex: 'STAGE 02 진입' }
    ],
    vocabIds: ['v1', 'v5', 'v8', 'v22'],
    questions: [
      { type: 'mcq', prompt: '「なまえ」의 뜻은?', target: 'なまえ', audio: 'なまえ', options: ['이름', '학교', '산', '사진'], answer: '이름', explain: 'なまえ는 이름입니다.' },
      { type: 'listen', prompt: '들리는 단어를 고르세요.', audio: 'がっこう', options: ['がっこう', 'わたし', 'やま', 'しゃしん'], answer: 'がっこう', explain: 'がっこう는 학교입니다.' },
      { type: 'build', prompt: '「사진」을 뜻하는 글자를 조합하세요.', bank: ['しゃ', 'しん', 'きょう', 'うみ'], answer: ['しゃ', 'しん'], explain: '사진은 しゃしん입니다.' },
      { type: 'mcq', prompt: '「わたし」의 올바른 뜻은?', target: 'わたし', audio: 'わたし', options: ['나 / 저', '너', '그것', '선생님'], answer: '나 / 저', explain: 'わたし는 나 또는 저를 뜻합니다.' },
      { type: 'input', prompt: '「물」을 뜻하는 히라가나를 입력하세요.', target: 'mizu', answer: ['みず'], explain: '물은 みず입니다.' }
    ]
  }
};

function getDefaultTypeLabel(stageId, isTest) {
  if (isTest) return '종합 평가';
  if (stageId <= 2) return '문자 학습';
  if (stageId === 3) return '문장 만들기';
  if (stageId === 4) return '단어 학습';
  if (stageId <= 7) return '문법 학습';
  return '읽기';
}

const LESSONS = [];
let lessonIdSeq = 1;
STAGES.forEach(stage => {
  const titles = LESSON_TITLES_BY_STAGE[stage.id] || [];
  titles.forEach((title, idx) => {
    const id = lessonIdSeq++;
    const extra = window.EXTRA_LESSONS[id];
    const base = RICH_LESSONS[id];
    const rich = base
      ? { ...base,
          cards: window.EXTRA_CARDS[id] || base.cards,
          questions: window.EXTRA_QUESTIONS[id] ? [...base.questions, window.EXTRA_QUESTIONS[id]] : base.questions }
      : extra;
    const isTest = rich?.isUnitTest || idx === titles.length - 1;
    const defaultSkill = stage.id <= 2 ? 'kana' : (stage.id <= 4 ? 'vocab' : (stage.id <= 7 ? 'grammar' : 'reading'));

    LESSONS.push({
      id,
      code: String(id).padStart(2, '0'),
      stageId: stage.id,
      title,
      isUnitTest: isTest,
      skill: rich?.skill || defaultSkill,
      typeLabel: rich?.typeLabel || getDefaultTypeLabel(stage.id, isTest),
      minutes: rich?.minutes || (isTest ? 8 : 6),
      conceptDesc: rich?.conceptDesc || `${stage.title}의 「${title}」 단원입니다. 핵심 표현과 예문을 읽고 단계별 문제로 연습해 보세요.`,
      note: rich?.note || '주의: 문장 전체를 소리 내어 읽으며 어순과 조사·활용 형태를 함께 익히세요.',
      cards: rich?.cards || [
        { ch: title.slice(0, 6), ro: '핵심 개념', ex: stage.badge },
        { ch: 'わたしは 学生です。', ro: '와타시와 가쿠세이데스', ex: '저는 학생입니다.' },
        { ch: 'これを ください。', ro: '코레오 쿠다사이', ex: '이것 주세요.' }
      ],
      vocabIds: rich?.vocabIds || ['v8', 'v9', 'v15'],
      questions: rich?.questions || [
        {
          type: 'mcq',
          prompt: `[${title}] 「こんにちは」의 뜻으로 알맞은 것은?`,
          target: 'こんにちは',
          audio: 'こんにちは',
          options: ['안녕하세요', '고마워요', '죄송해요', '잘 자요'],
          answer: '안녕하세요',
          explain: 'こんにちは는 낮에 쓰는 기본 인사 표현입니다.'
        },
        {
          type: 'build',
          prompt: `[${title}] 「저는 학생입니다.」를 올바른 순서로 배열하세요.`,
          bank: ['わたし', 'は', 'がくせい', 'です'],
          answer: ['わたし', 'は', 'がくせい', 'です'],
          explain: '주제(わたし) + は + 명사(がくせい) + です 순서입니다.'
        },
        {
          type: 'mcq',
          prompt: `[${title}] 「ありがとう」의 뜻은 무엇인가요?`,
          target: 'ありがとう',
          audio: 'ありがとう',
          options: ['고마워요', '안녕히 계세요', '실례합니다', '네'],
          answer: '고마워요',
          explain: 'ありがとう는 감사를 전하는 표현입니다.'
        }
      ]
    });
  });
});

const VOCAB_CATEGORIES = ['전체', '인사', '사람', '학교', '숫자', '음식', '장소', '일상', '형용사', '기타'];

const VOCAB_DATA = [
  { id: 'v1', category: '기타', jp: '水 (みず)', speak: 'みず', read: '미즈 (mizu)', mean: '물', pos: '명사', ex: 'みずを のみます。', exMean: '물을 마십니다.', lessonId: 1 },
  { id: 'v2', category: '일상', jp: '朝 (あさ)', speak: 'あさ', read: '아사 (asa)', mean: '아침', pos: '명사', ex: 'あさ おきます。', exMean: '아침에 일어납니다.', lessonId: 2 },
  { id: 'v5', category: '기타', jp: '傘 (かさ)', speak: 'かさ', read: '카사 (kasa)', mean: '우산', pos: '명사', ex: 'かさを もっていきます。', exMean: '우산을 가지고 갑니다.', lessonId: 2 },
  { id: 'v7', category: '사람', jp: '名前 (なまえ)', speak: 'なまえ', read: '나마에 (namae)', mean: '이름', pos: '명사', ex: 'おなまえは なんですか。', exMean: '이름이 무엇입니까?', lessonId: 2 },
  { id: 'v8', category: '사람', jp: '私 (わたし)', speak: 'わたし', read: '와타시 (watashi)', mean: '나, 저', pos: '대명사', ex: 'わたしは がくせいです。', exMean: '저는 학생입니다.', lessonId: 3 },
  { id: 'v9', category: '학교', jp: '学生 (がくせい)', speak: 'がくせい', read: '가쿠세이 (gakusei)', mean: '학생', pos: '명사', ex: 'わたしは だいがくせいです。', exMean: '저는 대학생입니다.', lessonId: 14 },
  { id: 'v10', category: '학교', jp: '先生 (せんせい)', speak: 'せんせい', read: '센세이 (sensei)', mean: '선생님', pos: '명사', ex: 'あのひとは せんせいです。', exMean: '저분은 선생님입니다.', lessonId: 14 },
  { id: 'v14', category: '인사', jp: 'おはよう', speak: 'おはよう', read: '오하요-', mean: '좋은 아침', pos: '감탄사', ex: 'おはようございます。', exMean: '좋은 아침입니다.', lessonId: 1 },
  { id: 'v15', category: '인사', jp: 'こんにちは', speak: 'こんにちは', read: '곤니치와', mean: '안녕하세요', pos: '감탄사', ex: 'こんにちは、げんきですか。', exMean: '안녕하세요, 잘 지내세요?', lessonId: 13 },
  { id: 'v16', category: '인사', jp: 'ありがとう', speak: 'ありがとう', read: '아리가토-', mean: '고마워요', pos: '감탄사', ex: 'ありがとうございます。', exMean: '감사합니다.', lessonId: 13 },
  { id: 'v18', category: '사람', jp: '韓国人 (かんこくじん)', speak: 'かんこくじん', read: '칸코쿠진', mean: '한국인', pos: '명사', ex: 'わたしは かんこくじんです。', exMean: '저는 한국인입니다.', lessonId: 14 },
  { id: 'v22', category: '학교', jp: '学校 (がっこう)', speak: 'がっこう', read: '갓코-', mean: '학교', pos: '명사', ex: 'がっこうに いきます。', exMean: '학교에 갑니다.', lessonId: 4 },
  { id: 'v23', category: '장소', jp: '山 (やま)', speak: 'やま', read: '야마 (yama)', mean: '산', pos: '명사', ex: 'たかい やまです。', exMean: '높은 산입니다.', lessonId: 3 },
  { id: 'v24', category: '장소', jp: '銀行 (ぎんこう)', speak: 'ぎんこう', read: '긴코-', mean: '은행', pos: '명사', ex: 'ぎんこうは どこですか。', exMean: '은행은 어디입니까?', lessonId: 4 },
  { id: 'v25', category: '일상', jp: '写真 (しゃしん)', speak: 'しゃしん', read: '샤신 (shashin)', mean: '사진', pos: '명사', ex: 'しゃしんを とります。', exMean: '사진을 찍습니다.', lessonId: 5 },
  { id: 'v26', category: '숫자', jp: '今日 (きょう)', speak: 'きょう', read: '쿄- (kyou)', mean: '오늘', pos: '명사', ex: 'きょうは げつようびです。', exMean: '오늘은 월요일입니다.', lessonId: 5 },
  { id: 'v27', category: '음식', jp: 'コーヒー', speak: 'コーヒー', read: '코-히-', mean: '커피', pos: '명사', ex: 'コーヒーを のみます。', exMean: '커피를 마십니다.', lessonId: 11 },
  { id: 'v28', category: '형용사', jp: 'おいしい', speak: 'おいしい', read: '오이시이', mean: '맛있다', pos: 'い형용사', ex: 'この パンは おいしいです。', exMean: '이 빵은 맛있습니다.', lessonId: 31 }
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
  { id: 'a1', icon: 'sprout', title: '첫걸음', desc: '첫 레슨 완료', check: s => s.completedLessons.length >= 1 },
  { id: 'a2', icon: 'type', title: '히라가나 완주', desc: 'STAGE 01 레슨 완료', check: s => [1,2,3,4,5,6].every(id => s.completedLessons.includes(id)) },
  { id: 'a3', icon: 'cards', title: '어휘 수집가', desc: '단어 5개 이상 학습', check: s => Object.keys(s.vocabSrs).length >= 5 },
  { id: 'a4', icon: 'flame', title: '꾸준함의 시작', desc: '3일 연속 학습', check: s => s.streak >= 3 || s.maxStreak >= 3 },
  { id: 'a5', icon: 'bolt', title: '경험치 성장', desc: '누적 150 XP 달성', check: s => s.xp >= 150 },
  { id: 'a6', icon: 'cap', title: '여정 개척자', desc: '레슨 10개 이상 완료', check: s => s.completedLessons.length >= 10 }
];

// =========================================================================
// 2. 상태 관리 및 기존 localStorage 데이터 호환 마이그레이션
// =========================================================================
const STORAGE_KEY = 'nihongo_journey_v3_state';
const LEGACY_KEYS = ['nihongo_journey_v2_state', 'nihongo_journey_state_v1'];
const SRS_INTERVALS = [1, 3, 7, 14];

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
    dailyLessons: [],
    solved: [],
    dailyDate: getTodayStr()
  };
}

let state = loadState();
let selectedVocabCategory = '전체';
let selectedVocabFilter = 'all';
let previewedLessonId = null;
let vkScriptMode = 'hira';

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
        completedLessons: Array.isArray(old.completedLessons)
          ? old.completedLessons.map(x => Number(x)).filter(n => !Number.isNaN(n))
          : [],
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
            migrated.vocabSrs[vid] = { stageIdx: 0, nextReview: addDaysStr(1), reviews: 1 };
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
    }
    parsed.skillStats = { ...defaultState().skillStats, ...(parsed.skillStats || {}) };
    parsed.favorites = Array.isArray(parsed.favorites) ? parsed.favorites : [];
    if (parsed.dailyDate !== getTodayStr()) {
      parsed.dailyDate = getTodayStr();
      parsed.dailyCompleted = 0;
      parsed.dailyLessons = [];
      parsed.dailyGoalBonusClaimed = false;
    }
    // 어제도 오늘도 학습하지 않았으면 연속 기록 종료
    if (parsed.lastStudyDate !== getTodayStr() && parsed.lastStudyDate !== addDaysStr(-1)) parsed.streak = 0;
    return parsed;
  } catch {
    return defaultState();
  }
}

function saveState(highlightCls = '') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateHeader(highlightCls);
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

// 복습 일정은 새 단어이거나 복습일이 된 경우에만 다음 단계로 이동
function advanceSrs(vid) {
  const prev = state.vocabSrs[vid];
  if (prev && prev.nextReview > getTodayStr()) return 0;
  const nextIdx = prev && prev.reviews ? Math.min(SRS_INTERVALS.length - 1, prev.stageIdx + 1) : 0;
  const days = SRS_INTERVALS[nextIdx];
  state.vocabSrs[vid] = { stageIdx: nextIdx, nextReview: addDaysStr(days), reviews: (prev ? prev.reviews : 0) + 1 };
  return days;
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function questionKey(q) {
  return `${q.prompt}|${Array.isArray(q.answer) ? q.answer.join('') : q.answer}`;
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

const ICON = {
  home: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>',
  cards: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  book: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
  user: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  flame: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 1 3 2 3 1-2 1-5 1-8z"/></svg>',
  bolt: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  sound: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  star: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>',
  check: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  lock: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  play: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>',
  repeat: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  chat: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  sprout: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9M12 13C12 8 9 6 4 6c0 5 3 7 8 7zM12 11c0-5 3-7 8-7 0 5-3 7-8 7z"/></svg>',
  type: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V4h16v3M12 4v16M8 20h8"/></svg>',
  cap: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/></svg>',
  close: '<svg class="lucide-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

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

  streakEl.innerHTML = `${ICON.flame} ${state.streak}일`;
  xpEl.innerHTML = `${ICON.bolt} ${state.xp} XP`;
  lvEl.textContent = `Lv. ${lv.lv}`;

  if (highlightCls === 'streak') pulsePill(streakEl);
  if (highlightCls === 'xp') pulsePill(xpEl);
  if (highlightCls === 'lv') pulsePill(lvEl);

  const overallEl = document.getElementById('journeyOverallMeta');
  if (overallEl) {
    overallEl.textContent = `전체 여정 진행도 ${state.completedLessons.length} / ${LESSONS.length} 레슨 (${totalPct}%)`;
  }

  document.getElementById('dailyGoalText').textContent = `오늘 완료 ${doneToday} / 3 레슨`;
  document.getElementById('dailyRemainText').textContent = `남은 학습 ${remainToday} 레슨`;
  document.getElementById('dailyGoalBadge').textContent = remainToday === 0 ? '✓ 목표 달성' : '목표 진행 중';
  document.getElementById('dailyProgressFill').style.width = `${Math.min(100, (state.dailyCompleted / 3) * 100)}%`;

  document.getElementById('mistakeCountTab').textContent = `${state.mistakes.length}`;
  document.getElementById('mistakeBadgeCount').textContent = `오답 ${state.mistakes.length}개`;
}

function switchView(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${name}`).classList.add('active');
  previewedLessonId = null;
  renderLessonPreviewCard();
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

  card.style.display = 'block';
  card.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
      <span class="status-tag active nowrap-unit">${getTypeIconSvg(lesson.typeLabel)}<span>${lesson.typeLabel}</span></span>
      <button class="btn btn-outline btn-sm" onclick="previewLessonNode(${lesson.id})">닫기</button>
    </div>
    <h3 style="margin:0 0 4px; font-size:1.0625rem; font-weight:900;">LESSON ${lesson.code} · ${lesson.title}</h3>
    <p style="margin:0 0 8px; font-size:0.9375rem; color:var(--text-muted);">${lesson.conceptDesc}</p>
    <div style="font-size:0.875rem; font-weight:800; margin-bottom:10px;">
      예상 시간 약 ${lesson.minutes}분 · 문제 ${lesson.questions.length}문항 · ${stage.badge}
    </div>
    ${unlocked
      ? `<button class="btn ${completed ? 'btn-gold' : 'btn-primary'} btn-block" onclick="openLesson(${lesson.id})">${completed ? '레슨 복습하기 →' : '이 레슨 시작하기 →'}</button>`
      : `<div style="font-size:0.875rem; font-weight:800; color:var(--text-muted);">이전 레슨을 완료하면 이 레슨을 시작할 수 있습니다. (${stage.unlockCond})</div>`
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
  const reviewHint = state.mistakes.length > 0
    ? `오답 ${state.mistakes.length}문제 복습 가능`
    : (dueVocabCount > 0 ? `복습 예정 단어 ${dueVocabCount}개` : '현재 복습 대기 항목 없음');

  document.getElementById('nextLessonHeroCard').innerHTML = `
    <div class="next-label">${nextStage.badge} · 진행률 ${stagePct}%</div>
    <h1 class="next-title">LESSON ${nextLesson.code} · ${nextLesson.title}</h1>
    <p class="summary-sub">${nextLesson.typeLabel} · 약 ${nextLesson.minutes}분 · ${nextLesson.questions.length}문항</p>
    <button class="btn btn-primary btn-block next-btn" onclick="openLesson(${nextLesson.id})">${state.completedLessons.length ? '이어서 학습하기' : '학습 시작하기'}</button>
  `;
  document.getElementById('reviewNotice').innerHTML = (state.mistakes.length || dueVocabCount)
    ? `<button class="review-link" onclick="openReview()">${ICON.repeat}<span>${reviewHint}</span></button>`
    : '';

  renderLessonPreviewCard();

  const OFFSETS = [0, 46, 0, -46];
  document.getElementById('journeyContent').innerHTML = STAGES.map(stage => {
    const lessons = LESSONS.filter(l => l.stageId === stage.id);
    const doneCount = lessons.filter(l => state.completedLessons.includes(l.id)).length;
    return `
      <div class="stage-header">
        <div class="stage-row"><span class="stage-badge">${stage.badge}</span><span class="stage-count">${doneCount}/${lessons.length}</span></div>
        <div class="stage-title">${stage.title}</div>
        <div class="stage-goal">${stage.goal}</div>
        <div class="progress-bar"><div class="progress-fill blue" style="width:${(doneCount / lessons.length) * 100}%;"></div></div>
      </div>
      <div class="lesson-path">
        ${lessons.map((l, idx) => {
          const unlocked = isLessonUnlocked(l.id);
          const completed = state.completedLessons.includes(l.id);
          const isCurrent = unlocked && !completed && l.id === nextId;
          const cls = completed ? 'completed' : (isCurrent ? 'current' : (unlocked ? 'available' : 'locked'));
          const icon = completed ? ICON.check : (!unlocked ? ICON.lock : (l.isUnitTest ? ICON.cap : getTypeIconSvg(l.typeLabel)));
          const stateText = completed ? '완료' : (isCurrent ? '현재 학습' : (unlocked ? '학습 가능' : '잠김'));
          return `
            <button class="path-node ${cls}" id="lesson-node-${l.id}" style="--x:${OFFSETS[idx % 4]}px" onclick="previewLessonNode(${l.id})" aria-label="레슨 ${l.code} ${l.title}, ${stateText}">
              <span class="node-circle">${icon}</span>
              <span class="node-label">${l.code} · ${l.title}</span>
            </button>`;
        }).join('')}
      </div>
    `;
  }).join('');
}

function openReview() {
  switchView('vocab', document.querySelectorAll('.nav-btn')[1]);
  if (state.mistakes.length) switchVocabTab('mistakes', document.querySelectorAll('#view-vocab .tab-btn')[1]);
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
    ['done', '학습 완료'],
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
    const masteryLv = srs ? Math.min(4, (srs.reviews || 1)) : 0;
    const statusText = srs
      ? `학습 상태: 완료 (숙련도 Lv.${masteryLv} · 다음 복습 ${srs.nextReview})`
      : '학습 상태: 미완료 · 복습 체크 시 예약';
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
              <button class="audio-btn" onclick="speakJP('${v.ex}')" aria-label="예문 듣기">${ICON.sound}</button>
            </div>
          </div>
          <div class="vocab-actions">
            <button class="audio-btn" onclick="speakJP('${v.speak}')" aria-label="발음 듣기">${ICON.sound}</button>
            <button class="btn ${isFav ? 'btn-secondary' : 'btn-outline'} btn-sm" aria-label="즐겨찾기" aria-pressed="${isFav}" onclick="toggleFavoriteVocab('${v.id}')">${ICON.star}</button>
            <button class="btn ${srs ? 'btn-gold' : 'btn-outline'} btn-sm" onclick="reviewVocabItem('${v.id}')">
              ${srs ? '✓ 완료' : '복습 체크'}
            </button>
          </div>
        </div>
        <div class="vocab-srs">${statusText} · 관련 레슨 ${String(v.lessonId).padStart(2,'0')}</div>
      </div>
    `;
  }).join('');
}

function selectVocabCat(cat) {
  selectedVocabCategory = cat;
  renderVocab();
}

function reviewVocabItem(id) {
  const days = advanceSrs(id);
  if (!days) {
    showToast(`이미 예약됨 · 다음 복습 ${state.vocabSrs[id].nextReview}`);
    return;
  }
  state.xp += 3;
  markStudiedToday();
  saveState('xp');
  renderVocab();
  showToast(`${days}일 뒤 복습 예약 완료 · +3 XP`);
}

function startWeakVocabDrill() {
  const dueOrWeak = VOCAB_DATA.filter(v => {
    const srs = state.vocabSrs[v.id];
    return !srs || srs.nextReview <= getTodayStr() || (srs.reviews || 0) < 2;
  });
  const isDue = v => state.vocabSrs[v.id] && state.vocabSrs[v.id].nextReview <= getTodayStr();
  const candidates = shuffle(dueOrWeak.length ? dueOrWeak : VOCAB_DATA);
  const pool = [...candidates.filter(isDue), ...candidates.filter(v => !isDue(v))].slice(0, 6);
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
    g.title.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q) || g.related.join(' ').toLowerCase().includes(q)
  );
  document.getElementById('grammarList').innerHTML = filtered.map(g => `
    <div class="card">
      <span class="grammar-tag">${g.tag}</span>
      <h3 style="margin:0 0 8px; font-size:1.125rem; font-weight:900;">${g.title}</h3>
      <div class="g-row"><strong>의미</strong> ${g.meaning}</div>
      <div class="g-row"><strong>접속 규칙</strong> ${g.connection}</div>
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
        <button class="audio-btn" onclick="speakJP('${g.ex}')" aria-label="예문 듣기">${ICON.sound}</button>
      </div>
    </div>
  `).join('');
}

function renderConvo() {
  document.getElementById('convoList').innerHTML = CONVO_DATA.map(c => `
    <div class="card">
      <h3 style="margin:0 0 4px; font-size:1.125rem; font-weight:900;">${ICON.chat} ${c.title}</h3>
      <div style="font-size:0.875rem; color:var(--text-muted); margin-bottom:8px;"><strong>사용 상황:</strong> ${c.situation}</div>
      <div class="link-pills" style="margin-bottom:10px;">
        ${c.keyWords.map(w => `<span class="link-pill">주요 표현: ${w}</span>`).join('')}
      </div>
      ${c.lines.map(l => `
        <div class="talk ${l.spk === 'A' ? 'left' : 'right'}">
          <div style="min-width:0;">
            <div style="font-size:0.8125rem; font-weight:900; color:${l.spk === 'A' ? 'var(--primary-dark)' : 'var(--secondary-dark)'};">${l.spk}</div>
            <div class="jp" style="font-size:1.25rem; font-weight:800;">${l.jp}</div>
            <div style="font-size:0.875rem; color:var(--secondary-dark); font-weight:700;">읽기: ${l.read}</div>
            <div style="font-size:0.875rem; color:var(--text-muted);">해석: ${l.mean}</div>
          </div>
          <button class="audio-btn" onclick="speakJP('${l.jp}')" aria-label="대화 듣기">${ICON.sound}</button>
        </div>
      `).join('')}
    </div>
  `).join('');
}

function renderAchievements() {
  document.getElementById('streakBig').innerHTML = `${ICON.flame} ${state.streak}일`;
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
        <div class="badge-icon">${ICON[a.icon]}</div>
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
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-box"><div class="stat-box-val">${state.completedLessons.length}/${LESSONS.length}</div><div class="stat-box-lbl">완료 레슨</div></div>
    <div class="stat-box"><div class="stat-box-val">${acc}%</div><div class="stat-box-lbl">정답률</div></div>
    <div class="stat-box"><div class="stat-box-val">${Object.keys(state.vocabSrs).length}/${VOCAB_DATA.length}</div><div class="stat-box-lbl">복습 추적 단어</div></div>
    <div class="stat-box"><div class="stat-box-val">${state.mistakes.length}개</div><div class="stat-box-lbl">오답 노트</div></div>
  `;

  const skills = [
    ['kana', '문자(히라가나·가타카나)', ''],
    ['vocab', '어휘 숙련도', 'blue'],
    ['grammar', '문법 숙련도', ''],
    ['speaking', '회화·표현 숙련도', 'blue'],
    ['reading', '독해·종합 숙련도', 'yellow']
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
  previewedLessonId = null;
  renderLessonPreviewCard();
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
  if (!val && fnType !== 'sokuon') return;
  const lastChar = val.slice(-1);
  const head = val.slice(0, -1);

  if (fnType === 'dakuten' && VK_DAKUTEN[lastChar]) {
    inp.value = head + VK_DAKUTEN[lastChar];
  } else if (fnType === 'handakuten' && VK_HANDAKUTEN[lastChar]) {
    inp.value = head + VK_HANDAKUTEN[lastChar];
  } else if (fnType === 'sokuon') {
    inp.value = val + (vkScriptMode === 'kata' ? 'ッ' : 'っ');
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
              <button class="audio-btn" onclick="speakJP('${v.speak}')" aria-label="단어 발음">${ICON.sound}</button>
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
    const passLine = session.lesson.isUnitTest ? 80 : 70;
    const passed = session.mode !== 'lesson' || scorePct >= passLine;
    const prevLv = getLevelInfo(state.xp).lv;
    let xpGain = 0;
    let streakIncreased = false;

    if (passed && !session.rewardClaimed) {
      session.rewardClaimed = true;
      const firstClear = session.mode === 'lesson' && !state.completedLessons.includes(session.lesson.id);
      if (session.mode === 'lesson') xpGain = firstClear ? (session.lesson.isUnitTest ? 40 : 20) : 0;
      else if (session.mode === 'review') xpGain = 15;
      else xpGain = session.srsAdvanced ? 15 : 0;
      state.xp += xpGain;
      streakIncreased = markStudiedToday();

      if (session.mode === 'lesson') {
        if (firstClear) state.completedLessons.push(session.lesson.id);
        (session.lesson.vocabIds || []).forEach(advanceSrs);
        if (!state.dailyLessons.includes(session.lesson.id)) {
          state.dailyLessons.push(session.lesson.id);
          state.dailyCompleted += 1;
        }
        if (state.dailyCompleted >= 3 && !state.dailyGoalBonusClaimed) {
          state.dailyGoalBonusClaimed = true;
          state.xp += 20;
          xpGain += 20;
          showToast('오늘의 학습 목표 달성 · +20 XP 추가');
        }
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
        <h2 style="margin:0 0 6px; font-size:1.4rem; font-weight:900;">${passed ? (leveledUp ? '레벨 상승 & 레슨 완료!' : '레슨 완료!') : `통과 기준 ${passLine}% 미달`}</h2>
        <p style="color:var(--text-muted); margin:0 0 14px; font-size:0.9375rem;">
          ${passed ? '다음 레슨으로 자연스럽게 이어가 보세요.' : `정답률 ${passLine}% 이상이면 다음 레슨이 열립니다. 다시 도전해 보세요.`}
        </p>
        ${passed ? `<div class="stat-pill lv nowrap-unit" style="font-size:0.95rem; padding:7px 14px; margin-bottom:14px;">${ICON.bolt} +${xpGain} XP 획득</div>` : ''}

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

  let html = `
    <div class="q-top-bar">
      <span class="q-type-badge">문제 ${session.step + 1} / ${total} · ${q.type.toUpperCase()}</span>
      <div id="mascotSlotQuiz" class="mascot-slot"></div>
    </div>
    <h2 class="q-prompt">${q.prompt}</h2>
  `;

  if (q.type === 'listen') {
    html += `<div class="q-target"><button class="btn btn-secondary" onclick="speakJP('${q.audio}')">${ICON.sound} 일본어 음성 재생</button></div>`;
  } else if (q.target) {
    html += `<div class="q-target jp">${q.target} ${q.audio ? `<button class="audio-btn" style="vertical-align:middle;" onclick="speakJP('${q.audio}')" aria-label="음성 재생">${ICON.sound}</button>` : ''}</div>`;
  }

  if (q.type === 'mcq' || q.type === 'listen') {
    html += `<div class="options-grid">${shuffle(q.options).map(o => `<button class="opt-btn jp" onclick="pickOpt(this, '${o.replace(/'/g, "\\'")}')">${o}</button>`).join('')}</div>`;
  } else if (q.type === 'build') {
    html += `<div class="build-zone" id="buildZone"></div><div class="word-bank">${shuffleBank(q).map((w, i) => `<button class="word-chip jp" id="wb-${i}" onclick="pickWord('${w}', ${i})">${w}</button>`).join('')}</div>`;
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

function shuffleBank(q) {
  let bank = shuffle(q.bank);
  // 정답 순서가 그대로 보이면 다시 섞기
  for (let n = 0; n < 10 && q.answer.every((w, i) => bank[i] === w); n++) bank = shuffle(q.bank);
  return bank;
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

  const sk = (session.mode === 'review' && q.skill) || session.lesson.skill || 'vocab';
  if (!state.skillStats[sk]) state.skillStats[sk] = { right: 0, total: 0 };
  state.skillStats[sk].total += 1;

  const footer = document.getElementById('lessonFooter');
  const footerInner = document.getElementById('lessonFooterInner');

  // 단어 복습 결과를 복습 일정에 반영
  if (session.mode === 'weak_vocab' && q.vocabId) {
    if (ok) {
      if (advanceSrs(q.vocabId)) session.srsAdvanced = true;
    } else {
      state.vocabSrs[q.vocabId] = { stageIdx: 0, nextReview: addDaysStr(1), reviews: 1 };
      session.srsAdvanced = true;
    }
  }

  if (ok) {
    session.correctCount += 1;
    session.comboCount += 1;
    state.totalCorrect += 1;
    state.skillStats[sk].right += 1;
    // 같은 문제의 XP는 한 번만 지급
    const key = questionKey(q);
    const bonusXp = state.solved.includes(key) ? 0 : (session.comboCount >= 2 ? 10 : 5);
    if (bonusXp) state.solved.push(key);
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
      state.mistakes = state.mistakes.filter(m => questionKey(m) !== questionKey(q));
    }
    if (window.MascotController) {
      window.MascotController.onAnswerCorrect(session.comboCount);
    }
    footer.className = 'lesson-footer correct';
    footerInner.innerHTML = `
      <div class="feedback-title correct">✓ 잘했어요 · 정답입니다${bonusXp ? ` (+${bonusXp} XP${session.comboCount >= 2 ? ' · 연속 정답 보너스' : ''})` : ''}</div>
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

    const existing = state.mistakes.find(m => questionKey(m) === questionKey(q));
    if (existing) {
      existing.wrongCount = (existing.wrongCount || 1) + 1;
    } else {
      state.mistakes.push({ ...q, skill: sk, wrongCount: 1 });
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
