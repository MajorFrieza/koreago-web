export type Word = [korean: string, reading: string, meaning: string]

type ChoiceQuestion = { prompt: string; choices: string[]; correct: string; note: string }
type TypedQuestion = { prompt: string; accepted: string[]; correct: string; note: string }
export type Question = ChoiceQuestion | TypedQuestion

export type Lesson = {
  id: string
  title: string
  summary: string
  minutes: number
  glyph: string
  tone: string
  tip: string
  words: Word[]
  questions: Question[]
}

export const lessons: Lesson[] = [
  {
    id: 'hangul', title: 'Meet Hangul', summary: 'Get to know the Korean alphabet.', minutes: 5, glyph: '한', tone: 'violet',
    tip: 'Korean letters fit together in syllable blocks. Put ㄱ (g/k) next to ㅏ (a) and you get 가 (ga). Read the letters inside each block together.',
    words: [['ㄱ', 'g / k', 'A consonant'], ['ㄴ', 'n', 'A consonant'], ['ㅏ', 'a', 'A vowel'], ['ㅗ', 'o', 'A vowel'], ['가', 'ga', 'ㄱ + ㅏ'], ['나', 'na', 'ㄴ + ㅏ']],
    questions: [
      { prompt: 'What is the Korean alphabet called?', choices: ['Hangul', 'Hanja', 'Kanji'], correct: 'Hangul', note: 'Hangul (한글) is the name of the Korean alphabet.' },
      { prompt: 'Which letter makes the sound “n”?', choices: ['ㄱ', 'ㅏ', 'ㄴ'], correct: 'ㄴ', note: 'ㄴ makes the “n” sound, as in 나 (na).' },
      { prompt: 'ㄱ and ㅏ can be combined into one syllable block: 가.', choices: ['True', 'False'], correct: 'True', note: 'Write ㄱ on the left and ㅏ on the right.' },
    ],
  },
  {
    id: 'greetings', title: 'First greetings', summary: 'Say hello, thank you, and goodbye.', minutes: 6, glyph: '안녕', tone: 'coral',
    tip: 'Start with 안녕하세요 when meeting someone. The short 안녕 is casual, so save it for friends and people who have invited you to speak casually.',
    words: [['안녕하세요', 'annyeonghaseyo', 'Hello (polite)'], ['안녕', 'annyeong', 'Hi / bye (casual)'], ['감사합니다', 'gamsahamnida', 'Thank you'], ['안녕히 가세요', 'annyeonghi gaseyo', 'Goodbye (to someone leaving)'], ['안녕히 계세요', 'annyeonghi gyeseyo', 'Goodbye (to someone staying)']],
    questions: [
      { prompt: 'How do you greet someone politely?', choices: ['안녕히 가세요', '안녕하세요', '감사합니다'], correct: '안녕하세요', note: '안녕하세요 is a polite everyday way to say hello.' },
      { prompt: 'What does 감사합니다 mean?', choices: ['Hello', 'Goodbye', 'Thank you'], correct: 'Thank you', note: '감사합니다 expresses thanks politely.' },
      { prompt: '안녕 is the safest greeting for someone you’ve just met.', choices: ['True', 'False'], correct: 'False', note: '안녕 is casual; 안녕하세요 is a safer choice.' },
    ],
  },
  {
    id: 'numbers', title: 'Numbers 1–10', summary: 'Count to ten in native Korean.', minutes: 7, glyph: '123', tone: 'mint',
    tip: 'Korean has two number systems. Start with native Korean numbers, which you’ll hear when counting objects. Some forms shorten before a counter, such as 하나 → 한.',
    words: [['하나', 'hana', 'One'], ['둘', 'dul', 'Two'], ['셋', 'set', 'Three'], ['넷', 'net', 'Four'], ['다섯', 'daseot', 'Five'], ['여섯', 'yeoseot', 'Six'], ['일곱', 'ilgop', 'Seven'], ['여덟', 'yeodeol', 'Eight'], ['아홉', 'ahop', 'Nine'], ['열', 'yeol', 'Ten']],
    questions: [
      { prompt: 'What number is 다섯?', choices: ['Six', 'Four', 'Five'], correct: 'Five', note: 'Count 하나, 둘, 셋, 넷, 다섯.' },
      { prompt: 'Type the native Korean number for two (Hangul or romanization).', accepted: ['둘', 'dul'], correct: '둘 (dul)', note: '둘 is two and 열 is ten.' },
      { prompt: 'What comes just before 열?', choices: ['아홉', '셋', '여섯'], correct: '아홉', note: '아홉 is nine, just before 열 (ten).' },
    ],
  },
  {
    id: 'colors', title: 'Colors around you', summary: 'Describe things with everyday colors.', minutes: 5, glyph: '색', tone: 'butter',
    tip: '색 means “color.” When describing an object, try putting the color first: 파란색 가방 is a blue bag.',
    words: [['빨간색', 'ppalgansaek', 'Red'], ['파란색', 'paransaek', 'Blue'], ['노란색', 'noransaek', 'Yellow'], ['초록색', 'choroksaek', 'Green'], ['하얀색', 'hayansaek', 'White'], ['검은색', 'geomeunsaek', 'Black']],
    questions: [
      { prompt: 'What color is 파란색?', choices: ['Yellow', 'Blue', 'Green'], correct: 'Blue', note: '파란색 is blue; 노란색 is yellow.' },
      { prompt: '하얀색 means black.', choices: ['True', 'False'], correct: 'False', note: '하얀색 is white. 검은색 is black.' },
      { prompt: 'What color is a 노란색 가방?', choices: ['A yellow bag', 'A green bag', 'A red bag'], correct: 'A yellow bag', note: '노란색 means yellow and 가방 means bag.' },
    ],
  },
  {
    id: 'food', title: 'Food & dining', summary: 'Try words and phrases for ordering a meal.', minutes: 8, glyph: '밥', tone: 'coral',
    tip: 'To ask for something politely, put the item before 주세요. For example: 물 주세요 means “Water, please.”',
    words: [['밥', 'bap', 'Cooked rice / meal'], ['물', 'mul', 'Water'], ['김치', 'gimchi', 'Kimchi'], ['비빔밥', 'bibimbap', 'Mixed rice bowl'], ['주세요', 'juseyo', 'Please give me'], ['잘 먹겠습니다', 'jal meokgetseumnida', 'A polite phrase before eating']],
    questions: [
      { prompt: 'How do you ask for water?', choices: ['김치 주세요', '잘 먹겠습니다', '물 주세요'], correct: '물 주세요', note: '물 means water and 주세요 makes it a polite request.' },
      { prompt: 'Which word means cooked rice or a meal?', choices: ['밥', '물', '가방'], correct: '밥', note: '밥 can refer to cooked rice or a meal in general.' },
      { prompt: 'When would you usually say 잘 먹겠습니다?', choices: ['Before eating', 'When leaving', 'After introducing yourself'], correct: 'Before eating', note: 'It’s a polite way to acknowledge a meal before you start.' },
    ],
  },
  {
    id: 'family', title: 'Family members', summary: 'Talk about the people in your family.', minutes: 6, glyph: '가족', tone: 'violet',
    tip: 'Korean distinguishes informal family terms like 엄마 and 아빠 from more formal ones like 어머니 and 아버지.',
    words: [['가족', 'gajok', 'Family'], ['엄마', 'eomma', 'Mom'], ['아빠', 'appa', 'Dad'], ['어머니', 'eomeoni', 'Mother'], ['아버지', 'abeoji', 'Father'], ['동생', 'dongsaeng', 'Younger sibling']],
    questions: [
      { prompt: 'What does 가족 mean?', choices: ['Friend', 'Younger sibling', 'Family'], correct: 'Family', note: '가족 is the word for family.' },
      { prompt: 'What does 동생 mean?', choices: ['Younger sibling', 'Mother', 'Father'], correct: 'Younger sibling', note: '동생 refers to a younger sibling.' },
      { prompt: '엄마 is an informal word for mom.', choices: ['True', 'False'], correct: 'True', note: 'Use 어머니 for a more formal word for mother.' },
    ],
  },
  {
    id: 'days', title: 'Days of the week', summary: 'Make plans for today, tomorrow, and beyond.', minutes: 7, glyph: '날', tone: 'mint',
    tip: 'All seven day names end in 요일. The first syllable tells you the day: 월 for Monday, 화 for Tuesday, and so on.',
    words: [['월요일', 'woryoil', 'Monday'], ['화요일', 'hwayoil', 'Tuesday'], ['수요일', 'suyoil', 'Wednesday'], ['목요일', 'mogyoil', 'Thursday'], ['금요일', 'geumyoil', 'Friday'], ['토요일', 'toyoil', 'Saturday'], ['일요일', 'iryoil', 'Sunday'], ['오늘', 'oneul', 'Today'], ['내일', 'naeil', 'Tomorrow']],
    questions: [
      { prompt: 'Which day is 금요일?', choices: ['Friday', 'Sunday', 'Monday'], correct: 'Friday', note: '금요일 comes after 목요일 (Thursday).' },
      { prompt: 'Type the word for “today” (Hangul or romanization).', accepted: ['오늘', 'oneul'], correct: '오늘 (oneul)', note: '오늘 is today; 내일 is tomorrow.' },
      { prompt: 'What does 토요일 mean?', choices: ['Monday', 'Thursday', 'Saturday'], correct: 'Saturday', note: '토요일 is Saturday, followed by 일요일 (Sunday).' },
    ],
  },
  {
    id: 'verbs', title: 'Everyday verbs', summary: 'Build a vocabulary for things you do each day.', minutes: 7, glyph: '가다', tone: 'butter',
    tip: 'The -다 ending marks the dictionary form. In conversation the ending changes. For example, 먹다 becomes 먹어요 in polite everyday speech.',
    words: [['가다', 'gada', 'To go'], ['오다', 'oda', 'To come'], ['먹다', 'meokda', 'To eat'], ['마시다', 'masida', 'To drink'], ['자다', 'jada', 'To sleep'], ['보다', 'boda', 'To see / watch']],
    questions: [
      { prompt: 'What does 가다 mean?', choices: ['To come', 'To go', 'To see'], correct: 'To go', note: '가다 is “to go” and 오다 is “to come.”' },
      { prompt: 'Type the dictionary form of “to eat” (Hangul or romanization).', accepted: ['먹다', 'meokda'], correct: '먹다 (meokda)', note: '먹다 is the dictionary form; 먹어요 is a polite form you can say.' },
      { prompt: 'Which word means “to sleep”?', choices: ['보다', '마시다', '자다'], correct: '자다', note: '자다 means to sleep.' },
    ],
  },
  {
    id: 'adjectives', title: 'Common adjectives', summary: 'Describe size, appearance, and taste.', minutes: 7, glyph: '큰', tone: 'coral',
    tip: 'Many words that describe things end in -다 in the dictionary. To put one before a noun, the form changes: 크다 becomes 큰, as in 큰 집 (a big house).',
    words: [['크다', 'keuda', 'To be big'], ['작다', 'jakda', 'To be small'], ['예쁘다', 'yeppeuda', 'To be pretty'], ['좋다', 'jota', 'To be good'], ['맛있다', 'masitda', 'To be delicious'], ['맵다', 'maepda', 'To be spicy']],
    questions: [
      { prompt: 'What does 예쁘다 mean?', choices: ['To be big', 'To be pretty', 'To be small'], correct: 'To be pretty', note: '예쁘다 means “to be pretty.”' },
      { prompt: 'Which adjective describes delicious food?', choices: ['맛있다', '작다', '크다'], correct: '맛있다', note: 'Say 맛있어요 to say that something is delicious politely.' },
      { prompt: '큰 집 means a small house.', choices: ['True', 'False'], correct: 'False', note: '큰 집 is a big house; 작은 집 is a small house.' },
    ],
  },
  {
    id: 'questions', title: 'Asking questions', summary: 'Ask who, what, where, and more.', minutes: 8, glyph: '뭐', tone: 'violet',
    tip: 'Try 어디예요? for “Where is it?” Name a place first to be specific: 화장실이 어디예요? means “Where is the restroom?”',
    words: [['뭐', 'mwo', 'What'], ['누구', 'nugu', 'Who'], ['어디', 'eodi', 'Where'], ['언제', 'eonje', 'When'], ['왜', 'wae', 'Why'], ['어떻게', 'eotteoke', 'How']],
    questions: [
      { prompt: 'Which word asks “where”?', choices: ['왜', '어디', '누구'], correct: '어디', note: '어디 asks about a location.' },
      { prompt: 'Type the word for “what” (Hangul or romanization).', accepted: ['뭐', 'mwo'], correct: '뭐 (mwo)', note: '뭐 means “what” and 왜 means “why.”' },
      { prompt: 'What does 언제 ask about?', choices: ['A person', 'A place', 'A time'], correct: 'A time', note: '언제 means “when.”' },
    ],
  },
]

export function getQuestions(quizId: string): Question[] {
  if (quizId === 'review') return lessons.map((lesson, index) => lesson.questions[index % lesson.questions.length])
  return lessons.find((lesson) => lesson.id === quizId)?.questions ?? []
}

export function isCorrect(question: Question, answer: string) {
  const normalized = answer.trim().normalize('NFC').toLowerCase()
  const allowed = 'accepted' in question ? question.accepted : [question.correct]
  return allowed.some((value) => value.normalize('NFC').toLowerCase() === normalized)
}
