import { basicConsonants, basicFinals, basicVowels, buildSyllable, finalSound, isVowel, spokenForm } from './hangul'

export type Word = [korean: string, reading: string, meaning: string]

/**
 * `audio` is Korean text read aloud for a listening question; the learner hears it instead of reading it.
 * `koreanChoices` marks choices written in Hangul, which are shown larger.
 */
type ChoiceQuestion = { prompt: string; choices: string[]; correct: string; note: string; audio?: string; koreanChoices?: boolean }
/** `show` is Hangul shown large above the answer box, such as the block to read in reading practice. */
type TypedQuestion = { prompt: string; accepted: string[]; correct: string; note: string; show?: string }
export type Question = ChoiceQuestion | TypedQuestion

export type Lesson = {
  id: string
  title: string
  summary: string
  minutes: number
  glyph: string
  tone: string
  tip: string
  /** Illustrated lesson card from the original desktop app, in public/img/lessons/. Lessons added since have none. */
  image?: string
  /** Shows the syllable builder in the lesson. */
  builder?: boolean
  words: Word[]
  questions: Question[]
}

export const lessons: Lesson[] = [
  {
    id: 'hangul', title: 'Meet Hangul', summary: 'Get to know the Korean alphabet.', minutes: 5, glyph: '한', tone: 'violet',
    tip: 'Hangul was created in 1443 by King Sejong the Great, and it is phonetic, so you can learn it quickly. Letters fit together in syllable blocks. Put ㄱ (g/k) next to ㅏ (a) and you get 가 (ga). Read the letters inside each block together.',
    image: 'img/lessons/hangul.webp',
    builder: true,
    words: [['ㄱ', 'g / k', 'A consonant'], ['ㄴ', 'n', 'A consonant'], ['ㄷ', 'd', 'A consonant, as in “dog”'], ['ㅁ', 'm', 'A consonant, as in “man”'], ['ㅂ', 'b', 'A consonant, as in “box”'], ['ㅏ', 'a', 'A vowel, as in “father”'], ['ㅓ', 'eo', 'A vowel, as in “up”'], ['ㅗ', 'o', 'A vowel, as in “no”'], ['ㅜ', 'u', 'A vowel, as in “moon”'], ['ㅣ', 'i', 'A vowel, as in “feet”'], ['가', 'ga', 'ㄱ + ㅏ'], ['나', 'na', 'ㄴ + ㅏ']],
    questions: [
      { prompt: 'What is the Korean alphabet called?', choices: ['Hangul', 'Hanja', 'Kanji'], correct: 'Hangul', note: 'Hangul (한글) is the name of the Korean alphabet.' },
      { prompt: 'Which letter makes the sound “n”?', choices: ['ㄱ', 'ㅏ', 'ㄴ'], correct: 'ㄴ', note: 'ㄴ makes the “n” sound, as in 나 (na).' },
      { prompt: 'ㄱ and ㅏ can be combined into one syllable block: 가.', choices: ['True', 'False'], correct: 'True', note: 'Write ㄱ on the left and ㅏ on the right.' },
    ],
  },
  {
    id: 'hangul-plus', title: 'More Hangul', summary: 'Learn the rest of the basic letters and build syllables.', minutes: 7, glyph: '글', tone: 'mint',
    tip: 'Many letters grow from ones you know. An extra stroke adds a puff of air: ㄱ becomes ㅋ, ㄷ becomes ㅌ, ㅂ becomes ㅍ, and ㅈ becomes ㅊ. A second short stroke adds a y sound to a vowel, so ㅏ becomes ㅑ and ㅗ becomes ㅛ. Tall vowels like ㅏ sit to the right of the consonant, and wide ones like ㅗ sit below it.',
    builder: true,
    words: [['ㄹ', 'r / l', 'A consonant, between “r” and “l”'], ['ㅅ', 's', 'A consonant, as in “sun”'], ['ㅇ', 'silent / ng', 'Silent at the start of a syllable, “ng” at the end'], ['ㅈ', 'j', 'A consonant, as in “jam”'], ['ㅊ', 'ch', 'ㅈ with a puff of air, as in “church”'], ['ㅋ', 'k', 'ㄱ with a puff of air, as in “kite”'], ['ㅌ', 't', 'ㄷ with a puff of air, as in “top”'], ['ㅍ', 'p', 'ㅂ with a puff of air, as in “pen”'], ['ㅎ', 'h', 'A consonant, as in “hat”'], ['ㅑ', 'ya', 'ㅏ with a y sound, as in “yard”'], ['ㅕ', 'yeo', 'ㅓ with a y sound, as in “young”'], ['ㅛ', 'yo', 'ㅗ with a y sound, as in “yoga”'], ['ㅠ', 'yu', 'ㅜ with a y sound, as in “you”'], ['ㅡ', 'eu', 'A vowel, like “oo” with your lips spread'], ['하', 'ha', 'ㅎ + ㅏ, side by side'], ['요', 'yo', 'ㅇ + ㅛ, one above the other']],
    questions: [
      { prompt: 'Which letter is silent at the start of a syllable?', choices: ['ㅎ', 'ㅇ', 'ㅅ'], correct: 'ㅇ', note: 'ㅇ is silent at the start, so 아 is said just “a”. At the end of a syllable it sounds like “ng”.' },
      { prompt: 'What sound does ㅑ make?', choices: ['yo', 'eo', 'ya'], correct: 'ya', note: 'A second short stroke adds a y sound: ㅏ (a) becomes ㅑ (ya).' },
      { prompt: 'ㅋ is ㄱ with an extra stroke, said with a puff of air.', choices: ['True', 'False'], correct: 'True', note: 'An extra stroke adds air: ㄱ → ㅋ, ㄷ → ㅌ, ㅂ → ㅍ, ㅈ → ㅊ.' },
    ],
  },
  {
    id: 'batchim', title: 'Final sounds', summary: 'Close a syllable with a final consonant.', minutes: 7, glyph: '받', tone: 'butter',
    tip: 'A syllable can end with a consonant, called 받침 (batchim). It sits at the bottom of the block: 하 + ㄴ = 한. At the end, the 14 basic consonants make only seven sounds: ㄱ and ㅋ say “k”; ㄷ ㅅ ㅈ ㅊ ㅌ and ㅎ say “t”; ㅂ and ㅍ say “p”; and ㄴ, ㄹ, ㅁ and ㅇ say “n”, “l”, “m” and “ng”.',
    builder: true,
    words: [['책', 'chaek', 'Book'], ['산', 'san', 'Mountain'], ['곧', 'got', 'Soon'], ['달', 'dal', 'Moon'], ['봄', 'bom', 'Spring (the season)'], ['집', 'jip', 'House, home'], ['강', 'gang', 'River'], ['옷', 'ot', 'Clothes'], ['낮', 'nat', 'Daytime'], ['꽃', 'kkot', 'Flower'], ['밭', 'bat', 'Field'], ['앞', 'ap', 'Front'], ['부엌', 'bueok', 'Kitchen']],
    questions: [
      { prompt: 'Where does a final consonant go in a syllable block?', choices: ['On the left', 'At the bottom', 'On top'], correct: 'At the bottom', note: 'The final consonant (받침) sits under the rest of the block: 하 + ㄴ = 한.' },
      { prompt: 'At the end of a syllable, ㅅ sounds like…', choices: ['s', 'ng', 't'], correct: 't', note: 'ㄷ ㅅ ㅈ ㅊ ㅌ ㅎ all sound like “t” at the end, so 옷 (clothes) is said “ot”.' },
      { prompt: 'Type the word for “river” (Hangul or romanization).', accepted: ['강', 'gang'], correct: '강 (gang)', note: 'ㅇ is silent at the start but says “ng” at the end: 강.' },
    ],
  },
  {
    id: 'greetings', title: 'First greetings', summary: 'Say hello, thank you, and goodbye.', minutes: 6, glyph: '안녕', tone: 'coral',
    tip: 'Start with 안녕하세요 when meeting someone. The short 안녕 is casual, so save it for friends and people who have invited you to speak casually.',
    image: 'img/lessons/greetings.webp',
    words: [['안녕하세요', 'annyeonghaseyo', 'Hello (polite)'], ['안녕', 'annyeong', 'Hi / bye (casual)'], ['감사합니다', 'gamsahamnida', 'Thank you'], ['죄송합니다', 'joesonghamnida', 'I’m sorry (formal)'], ['안녕히 가세요', 'annyeonghi gaseyo', 'Goodbye (to someone leaving)'], ['안녕히 계세요', 'annyeonghi gyeseyo', 'Goodbye (to someone staying)']],
    questions: [
      { prompt: 'How do you greet someone politely?', choices: ['안녕히 가세요', '안녕하세요', '감사합니다'], correct: '안녕하세요', note: '안녕하세요 is a polite everyday way to say hello.' },
      { prompt: 'What does 감사합니다 mean?', choices: ['Hello', 'Goodbye', 'Thank you'], correct: 'Thank you', note: '감사합니다 expresses thanks politely.' },
      { prompt: '안녕 is the safest greeting for someone you’ve just met.', choices: ['True', 'False'], correct: 'False', note: '안녕 is casual; 안녕하세요 is a safer choice.' },
    ],
  },
  {
    id: 'numbers', title: 'Numbers 1–10', summary: 'Count to ten in native Korean.', minutes: 7, glyph: '123', tone: 'mint',
    tip: 'Korean has two number systems. Start with native Korean numbers, which you’ll hear when counting objects. Some forms shorten before a counter, such as 하나 → 한.',
    image: 'img/lessons/numbers.webp',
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
    image: 'img/lessons/colors.webp',
    words: [['빨간색', 'ppalgansaek', 'Red'], ['파란색', 'paransaek', 'Blue'], ['노란색', 'noransaek', 'Yellow'], ['초록색', 'choroksaek', 'Green'], ['하얀색', 'hayansaek', 'White'], ['검은색', 'geomeunsaek', 'Black'], ['주황색', 'juhwangsaek', 'Orange'], ['보라색', 'borasaek', 'Purple'], ['분홍색', 'bunhongsaek', 'Pink'], ['갈색', 'galsaek', 'Brown']],
    questions: [
      { prompt: 'What color is 파란색?', choices: ['Yellow', 'Blue', 'Green'], correct: 'Blue', note: '파란색 is blue; 노란색 is yellow.' },
      { prompt: '하얀색 means black.', choices: ['True', 'False'], correct: 'False', note: '하얀색 is white. 검은색 is black.' },
      { prompt: 'What color is a 노란색 가방?', choices: ['A yellow bag', 'A green bag', 'A red bag'], correct: 'A yellow bag', note: '노란색 means yellow and 가방 means bag.' },
    ],
  },
  {
    id: 'food', title: 'Food & dining', summary: 'Try words and phrases for ordering a meal.', minutes: 8, glyph: '밥', tone: 'coral',
    tip: 'To ask for something politely, put the item before 주세요. For example: 물 주세요 means “Water, please.”',
    image: 'img/lessons/food.webp',
    words: [['밥', 'bap', 'Cooked rice / meal'], ['물', 'mul', 'Water'], ['김치', 'gimchi', 'Kimchi'], ['비빔밥', 'bibimbap', 'Mixed rice bowl'], ['불고기', 'bulgogi', 'Marinated grilled beef'], ['라면', 'ramyeon', 'Instant noodles'], ['주세요', 'juseyo', 'Please give me'], ['주문할게요', 'jumunhalgeyo', 'I’ll order (polite)'], ['맛있어요', 'masisseoyo', 'It’s delicious (polite)'], ['계산서 주세요', 'gyesanseo juseyo', 'The bill, please'], ['잘 먹겠습니다', 'jal meokgetseumnida', 'A polite phrase before eating']],
    questions: [
      { prompt: 'How do you ask for water?', choices: ['김치 주세요', '잘 먹겠습니다', '물 주세요'], correct: '물 주세요', note: '물 means water and 주세요 makes it a polite request.' },
      { prompt: 'Which word means cooked rice or a meal?', choices: ['밥', '물', '가방'], correct: '밥', note: '밥 can refer to cooked rice or a meal in general.' },
      { prompt: 'When would you usually say 잘 먹겠습니다?', choices: ['Before eating', 'When leaving', 'After introducing yourself'], correct: 'Before eating', note: 'It’s a polite way to acknowledge a meal before you start.' },
    ],
  },
  {
    id: 'family', title: 'Family members', summary: 'Talk about the people in your family.', minutes: 6, glyph: '가족', tone: 'violet',
    tip: 'Korean distinguishes informal family terms like 엄마 and 아빠 from more formal ones like 어머니 and 아버지.',
    image: 'img/lessons/family.webp',
    words: [['가족', 'gajok', 'Family'], ['엄마', 'eomma', 'Mom'], ['아빠', 'appa', 'Dad'], ['어머니', 'eomeoni', 'Mother'], ['아버지', 'abeoji', 'Father'], ['오빠', 'oppa', 'Older brother (said by females)'], ['형', 'hyeong', 'Older brother (said by males)'], ['언니', 'eonni', 'Older sister (said by females)'], ['누나', 'nuna', 'Older sister (said by males)'], ['동생', 'dongsaeng', 'Younger sibling']],
    questions: [
      { prompt: 'What does 가족 mean?', choices: ['Friend', 'Younger sibling', 'Family'], correct: 'Family', note: '가족 is the word for family.' },
      { prompt: 'What does 동생 mean?', choices: ['Younger sibling', 'Mother', 'Father'], correct: 'Younger sibling', note: '동생 refers to a younger sibling.' },
      { prompt: '엄마 is an informal word for mom.', choices: ['True', 'False'], correct: 'True', note: 'Use 어머니 for a more formal word for mother.' },
    ],
  },
  {
    id: 'days', title: 'Days of the week', summary: 'Make plans for today, tomorrow, and beyond.', minutes: 7, glyph: '날', tone: 'mint',
    tip: 'All seven day names end in 요일. The first syllable tells you the day: 월 for Monday, 화 for Tuesday, and so on.',
    image: 'img/lessons/days.webp',
    words: [['월요일', 'woryoil', 'Monday'], ['화요일', 'hwayoil', 'Tuesday'], ['수요일', 'suyoil', 'Wednesday'], ['목요일', 'mogyoil', 'Thursday'], ['금요일', 'geumyoil', 'Friday'], ['토요일', 'toyoil', 'Saturday'], ['일요일', 'iryoil', 'Sunday'], ['어제', 'eoje', 'Yesterday'], ['오늘', 'oneul', 'Today'], ['내일', 'naeil', 'Tomorrow']],
    questions: [
      { prompt: 'Which day is 금요일?', choices: ['Friday', 'Sunday', 'Monday'], correct: 'Friday', note: '금요일 comes after 목요일 (Thursday).' },
      { prompt: 'Type the word for “today” (Hangul or romanization).', accepted: ['오늘', 'oneul'], correct: '오늘 (oneul)', note: '오늘 is today; 내일 is tomorrow.' },
      { prompt: 'What does 토요일 mean?', choices: ['Monday', 'Thursday', 'Saturday'], correct: 'Saturday', note: '토요일 is Saturday, followed by 일요일 (Sunday).' },
    ],
  },
  {
    id: 'verbs', title: 'Everyday verbs', summary: 'Build a vocabulary for things you do each day.', minutes: 7, glyph: '가다', tone: 'butter',
    tip: 'The -다 ending marks the dictionary form. In conversation the ending changes. For example, 먹다 becomes 먹어요 in polite everyday speech.',
    image: 'img/lessons/verbs.webp',
    words: [['가다', 'gada', 'To go'], ['오다', 'oda', 'To come'], ['먹다', 'meokda', 'To eat'], ['마시다', 'masida', 'To drink'], ['자다', 'jada', 'To sleep'], ['보다', 'boda', 'To see / watch'], ['듣다', 'deutda', 'To listen'], ['말하다', 'malhada', 'To speak'], ['읽다', 'ikda', 'To read'], ['쓰다', 'sseuda', 'To write']],
    questions: [
      { prompt: 'What does 가다 mean?', choices: ['To come', 'To go', 'To see'], correct: 'To go', note: '가다 is “to go” and 오다 is “to come.”' },
      { prompt: 'Type the dictionary form of “to eat” (Hangul or romanization).', accepted: ['먹다', 'meokda'], correct: '먹다 (meokda)', note: '먹다 is the dictionary form; 먹어요 is a polite form you can say.' },
      { prompt: 'Which word means “to sleep”?', choices: ['보다', '마시다', '자다'], correct: '자다', note: '자다 means to sleep.' },
    ],
  },
  {
    id: 'adjectives', title: 'Common adjectives', summary: 'Describe size, appearance, and taste.', minutes: 7, glyph: '큰', tone: 'coral',
    tip: 'Many words that describe things end in -다 in the dictionary. To put one before a noun, the form changes: 크다 becomes 큰, as in 큰 집 (a big house).',
    image: 'img/lessons/adjectives.webp',
    words: [['크다', 'keuda', 'To be big'], ['작다', 'jakda', 'To be small'], ['좋다', 'jota', 'To be good'], ['나쁘다', 'nappeuda', 'To be bad'], ['예쁘다', 'yeppeuda', 'To be pretty'], ['맛있다', 'masitda', 'To be delicious'], ['맵다', 'maepda', 'To be spicy'], ['재미있다', 'jaemiitda', 'To be fun / interesting'], ['어렵다', 'eoryeopda', 'To be difficult'], ['쉽다', 'swipda', 'To be easy'], ['빠르다', 'ppareuda', 'To be fast']],
    questions: [
      { prompt: 'What does 예쁘다 mean?', choices: ['To be big', 'To be pretty', 'To be small'], correct: 'To be pretty', note: '예쁘다 means “to be pretty.”' },
      { prompt: 'Which adjective describes delicious food?', choices: ['맛있다', '작다', '크다'], correct: '맛있다', note: 'Say 맛있어요 to say that something is delicious politely.' },
      { prompt: '큰 집 means a small house.', choices: ['True', 'False'], correct: 'False', note: '큰 집 is a big house; 작은 집 is a small house.' },
    ],
  },
  {
    id: 'questions', title: 'Asking questions', summary: 'Ask who, what, where, and more.', minutes: 8, glyph: '뭐', tone: 'violet',
    tip: 'Try 어디예요? for “Where is it?” Name a place first to be specific: 화장실이 어디예요? means “Where is the restroom?”',
    image: 'img/lessons/questions.webp',
    words: [['뭐', 'mwo', 'What'], ['누구', 'nugu', 'Who'], ['어디', 'eodi', 'Where'], ['언제', 'eonje', 'When'], ['왜', 'wae', 'Why'], ['어떻게', 'eotteoke', 'How'], ['이름이 뭐예요?', 'ireumi mwoyeyo?', 'What is your name?'], ['어디에 살아요?', 'eodie sarayo?', 'Where do you live?'], ['몇 살이에요?', 'myeot sarieyo?', 'How old are you?']],
    questions: [
      { prompt: 'Which word asks “where”?', choices: ['왜', '어디', '누구'], correct: '어디', note: '어디 asks about a location.' },
      { prompt: 'Type the word for “what” (Hangul or romanization).', accepted: ['뭐', 'mwo'], correct: '뭐 (mwo)', note: '뭐 means “what” and 왜 means “why.”' },
      { prompt: 'What does 언제 ask about?', choices: ['A person', 'A place', 'A time'], correct: 'A time', note: '언제 means “when.”' },
    ],
  },
]

const trueFalse = ['True', 'False']

/** The 20-question final test from the original desktop app: 10 multiple choice, 5 true/false, 5 typed. */
export const finalTest: Question[] = [
  { prompt: 'What sound does ㅏ make?', choices: ['a', 'o', 'u'], correct: 'a', note: 'ㅏ sounds like the “a” in “father.”' },
  { prompt: 'How do you say “hello” to a friend?', choices: ['안녕 (annyeong)', '밥 (bap)', '가다 (gada)'], correct: '안녕 (annyeong)', note: '안녕 is a casual hello; use 안녕하세요 with people you don’t know well.' },
  { prompt: 'Which word is the number one?', choices: ['둘 (dul)', '하나 (hana)', '셋 (set)'], correct: '하나 (hana)', note: '하나, 둘, 셋 is one, two, three.' },
  { prompt: 'Which color is red?', choices: ['빨간색 (ppalgansaek)', '파란색 (paransaek)', '노란색 (noransaek)'], correct: '빨간색 (ppalgansaek)', note: '빨간색 is red, 파란색 is blue and 노란색 is yellow.' },
  { prompt: 'Which word means rice?', choices: ['밥 (bap)', '김치 (gimchi)', '물 (mul)'], correct: '밥 (bap)', note: '밥 is cooked rice, and also a meal in general.' },
  { prompt: 'What does 아버지 (abeoji) mean?', choices: ['Mom', 'Dad', 'Friend'], correct: 'Dad', note: '아버지 is a formal word for father; 아빠 is the informal “dad.”' },
  { prompt: 'Which day is Monday?', choices: ['월요일 (woryoil)', '화요일 (hwayoil)', '수요일 (suyoil)'], correct: '월요일 (woryoil)', note: '월요일 is Monday, 화요일 Tuesday and 수요일 Wednesday.' },
  { prompt: 'What does 가다 (gada) mean?', choices: ['To eat', 'To go', 'To sleep'], correct: 'To go', note: '가다 is “to go”; 먹다 is “to eat” and 자다 is “to sleep.”' },
  { prompt: 'What does 예쁘다 (yeppeuda) mean?', choices: ['To be big', 'To be small', 'To be pretty'], correct: 'To be pretty', note: '예쁘다 means “to be pretty.”' },
  { prompt: 'What does 어디 (eodi) mean?', choices: ['Who', 'What', 'Where'], correct: 'Where', note: '어디 asks about a place.' },
  { prompt: 'Hangul was created by King Sejong.', choices: trueFalse, correct: 'True', note: 'King Sejong the Great created Hangul in 1443.' },
  { prompt: '안녕 (annyeong) is a casual greeting for friends.', choices: trueFalse, correct: 'True', note: 'Use 안녕하세요 with strangers and elders.' },
  { prompt: '둘 (dul) means the number five.', choices: trueFalse, correct: 'False', note: '둘 is two. Five is 다섯 (daseot).' },
  { prompt: '엄마 (eomma) means mom.', choices: trueFalse, correct: 'True', note: '엄마 is the informal word for mom.' },
  { prompt: '하얀색 (hayansaek) is black.', choices: trueFalse, correct: 'False', note: '하얀색 is white. Black is 검은색 (geomeunsaek).' },
  { prompt: 'Type the native Korean number two (Hangul or romanization).', accepted: ['둘', 'dul'], correct: '둘 (dul)', note: '하나, 둘, 셋 is one, two, three.' },
  { prompt: 'Type the Korean word for blue (Hangul or romanization).', accepted: ['파란색', 'paransaek', 'paran-saek', '파란', 'paran'], correct: '파란색 (paransaek)', note: '파란색 is blue; 노란색 is yellow.' },
  { prompt: 'Type the Korean verb “to eat” (Hangul or romanization).', accepted: ['먹다', 'meokda'], correct: '먹다 (meokda)', note: '먹다 is “to eat”; 자다 is “to sleep.”' },
  { prompt: 'Type the Korean word for today (Hangul or romanization).', accepted: ['오늘', 'oneul'], correct: '오늘 (oneul)', note: '오늘 is today; 내일 is tomorrow.' },
  { prompt: 'Type the Korean word for “what” (Hangul or romanization).', accepted: ['뭐', 'mwo', '무엇', 'mueot'], correct: '뭐 (mwo)', note: '뭐 (or the more formal 무엇) means “what”; 왜 means “why.”' },
]

export const quizTitles: Record<string, string> = {
  review: 'Mixed review',
  final: 'Final test',
  listening: 'Listening practice',
  mistakes: 'Mistakes review',
  letters: 'Hangul sounds',
  reading: 'Reading practice',
  speaking: 'Speaking practice',
  ...Object.fromEntries(lessons.map((lesson) => [lesson.id, lesson.title])),
}

export function getQuestions(quizId: string): Question[] {
  if (quizId === 'final') return finalTest
  if (quizId === 'review') return lessons.map((lesson, index) => lesson.questions[index % lesson.questions.length])
  return lessons.find((lesson) => lesson.id === quizId)?.questions ?? []
}

export function isCorrect(question: Question, answer: string) {
  const normalized = answer.trim().normalize('NFC').toLowerCase()
  const allowed = 'accepted' in question ? question.accepted : [question.correct]
  return allowed.some((value) => value.normalize('NFC').toLowerCase() === normalized)
}

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Lessons about the alphabet itself: their "words" are letters, not vocabulary. */
const hangulLessons = ['hangul', 'hangul-plus']

/**
 * Builds a fresh listening quiz: the learner hears a word and picks its meaning.
 * Wrong choices come from the same lesson first, so they're plausible. The Hangul
 * lessons are left out because their letters share meanings ("A consonant"), so the choices wouldn't tell them apart.
 */
export function buildListeningQuiz(count = 10, random = Math.random): Question[] {
  const pool = lessons.filter((lesson) => !hangulLessons.includes(lesson.id)).flatMap((lesson) => lesson.words.map((word) => ({ lesson, word })))
  const everyMeaning = pool.map(({ word }) => word[2])
  return shuffle(pool, random).slice(0, count).map(({ lesson, word: [korean, reading, meaning] }) => {
    const sameLesson = shuffle(lesson.words.map((word) => word[2]), random)
    const wrong = [...new Set([...sameLesson, ...shuffle(everyMeaning, random)])].filter((choice) => choice !== meaning).slice(0, 2)
    return {
      prompt: 'Listen, then choose what it means.',
      audio: korean,
      choices: shuffle([meaning, ...wrong], random),
      correct: meaning,
      note: `${korean} (${reading}) means “${meaning}.”`,
    }
  })
}

/** The single letters taught in the Hangul lessons, such as ㄱ and ㅏ (not syllables like 가). */
export const hangulLetters = () => lessons.filter((lesson) => hangulLessons.includes(lesson.id)).flatMap((lesson) => lesson.words).filter(([korean]) => spokenForm(korean) !== korean)

/**
 * Builds a "Which letter did you hear?" round: `count` Hangul letters, each played by its sound. The
 * learner picks it from three letters of the same kind (consonants with consonants, vowels with vowels).
 */
export function buildLetterQuiz(count = 10, random = Math.random): Question[] {
  const letters = hangulLetters()
  return shuffle(letters, random).slice(0, count).map(([letter, reading]) => {
    const sameKind = letters.map(([other]) => other).filter((other) => other !== letter && isVowel(other) === isVowel(letter))
    const heard = spokenForm(letter)
    return {
      prompt: 'Which letter did you hear?',
      audio: letter,
      koreanChoices: true,
      choices: shuffle([letter, ...shuffle(sameKind, random).slice(0, 2)], random),
      correct: letter,
      note: letter === 'ㅇ' ? `ㅇ is silent at the start of a syllable. You heard ${heard}: ㅇ with ㅏ, said just “a”.`
        : isVowel(letter) ? `${letter} makes the “${reading}” sound. You heard ${heard}: the silent ㅇ with ${letter}.`
          : `${letter} makes the “${reading}” sound. You heard ${heard}: ${letter} with ㅏ.`,
    }
  })
}

/* ---------- Reading practice ---------- */

const pick = <T,>(items: readonly T[], random: () => number) => items[Math.floor(random() * items.length)]

/**
 * Other ways a learner may fairly read a block: ㄹ at the start between "r" and "l", and 시 as "shi".
 * The official romanization is always accepted.
 */
function readingVariants(consonant: string, vowel: string, reading: string) {
  const variants = new Set([reading])
  if (consonant === 'ㄹ') variants.add(`l${reading.slice(1)}`)
  if (consonant === 'ㅅ' && vowel === 'ㅣ') variants.add(`sh${reading.slice(1)}`)
  return [...variants]
}

/**
 * Builds a "How do you read this block?" round: `count` different blocks made from the basic letters,
 * about half of them with a final consonant. The learner types the romanization.
 */
export function buildReadingQuiz(count = 10, random = Math.random): Question[] {
  const questions: Question[] = []
  const seen = new Set<string>()
  while (questions.length < count) {
    const [consonant] = pick(basicConsonants, random)
    const [vowel] = pick(basicVowels, random)
    const [final] = random() < 0.5 ? pick(basicFinals, random) : ['']
    const { block, reading } = buildSyllable(consonant, vowel, final)
    if (seen.has(block)) continue
    seen.add(block)
    const startReading = basicConsonants.find(([letter]) => letter === final)?.[1]
    const notes = [
      `${block} is ${[consonant, vowel, final].filter(Boolean).join(' + ')}, read “${reading}”.`,
      consonant === 'ㅇ' ? 'ㅇ is silent at the start.' : '',
      final === 'ㅇ' ? 'ㅇ at the end says “ng”.' : final && finalSound(final) !== startReading ? `${final} at the end says “${finalSound(final)}”.` : '',
    ]
    questions.push({
      prompt: 'How do you read this block?',
      show: block,
      accepted: readingVariants(consonant, vowel, reading),
      correct: reading,
      note: notes.filter(Boolean).join(' '),
    })
  }
  return questions
}

/* ---------- Speaking practice ---------- */

/**
 * Words for a speaking round, from the vocabulary lessons. Letters are left out (a recognizer hears
 * words, not ㄱ), and so are numbers, which recognizers often write as digits.
 */
export function buildSpeakingRound(count = 5, random = Math.random): Word[] {
  const pool = lessons.filter((lesson) => !hangulLessons.includes(lesson.id) && lesson.id !== 'numbers').flatMap((lesson) => lesson.words)
  return shuffle(pool, random).slice(0, count)
}
