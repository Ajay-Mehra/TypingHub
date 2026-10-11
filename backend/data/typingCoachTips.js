/**
 * Curated touch-typing technique tips for the Complete Typing Course AI coach
 * (utils/courseCoach.js). Each tip is short, factual and safe to show on its
 * own: the coach puts two or three matching tips into the model's prompt and
 * builds its no-AI fallback from them.
 *
 * Finger facts follow react-frontend/src/course/fingers.ts (US QWERTY, the
 * keyboard exam centres use). Hindi facts follow src/typing/hindiKeymaps.ts:
 * Remington GAIL is typed in typewriter order (short i matra before the
 * consonant, reph after), Inscript is phonetic with the halant key for half
 * letters. No tip promises a speed, a result or an exam outcome.
 *
 * tags: what the tip helps with. Error kinds (extra, missing, wrong, case,
 * punctuation, space, transposition), rows/fingers (home-row, top-row,
 * bottom-row, numbers, shift, pinky, index), and general ones (accuracy,
 * speed, rhythm, posture, endurance, habit, backspace), plus the Hindi
 * layouts (hindi, hindi-remington, hindi-inscript).
 */
const TYPING_COACH_TIPS = [
  {
    id: 'home-row-anchor',
    tags: ['home-row', 'accuracy', 'wrong'],
    en: 'Rest your fingers on A S D F and J K L ; and feel the small bumps on F and J; come back there after every key.',
    hi: 'उंगलियाँ A S D F और J K L ; पर रखें, F और J के उभार को महसूस करें और हर key के बाद वहीं लौटें।'
  },
  {
    id: 'accuracy-first',
    tags: ['accuracy', 'wrong', 'extra', 'missing'],
    en: 'Slow down until most keys are right the first time; speed builds on clean keystrokes, not on corrections.',
    hi: 'थोड़ा धीमे चलें ताकि ज़्यादातर keys पहली बार में सही हों; रफ़्तार सही टाइपिंग से ही बनती है।'
  },
  {
    id: 'steady-beat',
    tags: ['rhythm', 'speed', 'transposition'],
    en: 'Type at an even, steady beat instead of fast bursts followed by pauses.',
    hi: 'एक जैसी लय में टाइप करें, तेज़ झटकों और फिर रुकने से बचें।'
  },
  {
    id: 'eyes-on-text',
    tags: ['accuracy', 'speed', 'habit'],
    en: 'Keep your eyes on the text, not on the keyboard; let the finger, not the eye, find the key.',
    hi: 'नज़र स्क्रीन के text पर रखें, keyboard पर नहीं; key को उंगली से ढूँढें, आँख से नहीं।'
  },
  {
    id: 'posture',
    tags: ['posture', 'endurance'],
    en: 'Sit straight with feet flat, elbows close to your body and wrists level, not bent up or resting hard on the desk.',
    hi: 'सीधे बैठें, पैर ज़मीन पर, कोहनी शरीर के पास और कलाई सीधी रखें, मेज़ पर ज़ोर से न टिकाएँ।'
  },
  {
    id: 'space-thumb',
    tags: ['space'],
    en: 'Tap the space bar lightly with one thumb and keep the other fingers on the home row.',
    hi: 'Space bar को अंगूठे से हल्का दबाएँ और बाकी उंगलियाँ home row पर ही रखें।'
  },
  {
    id: 'space-word-end',
    tags: ['space', 'rhythm'],
    en: 'Missed or doubled spaces usually come from rushing at the end of a word; finish the word, then give one clear tap.',
    hi: 'Space छूटना या दो बार लगना अक्सर शब्द के अंत में जल्दबाज़ी से होता है; शब्द पूरा करें, फिर एक बार साफ़ दबाएँ।'
  },
  {
    id: 'space-punctuation',
    tags: ['space', 'punctuation'],
    en: 'Put no space before a comma or full stop and exactly one space after it.',
    hi: 'Comma या full stop से पहले space न दें, उसके बाद एक ही space दें।'
  },
  {
    id: 'extra-strike-once',
    tags: ['extra'],
    en: 'Extra letters often come from pressing a key twice or brushing the next key; strike each key once, lightly, and lift.',
    hi: 'अतिरिक्त अक्षर अक्सर key दो बार दबने या पास की key छू जाने से आते हैं; हर key एक बार, हल्के से दबाएँ।'
  },
  {
    id: 'missing-read-ahead',
    tags: ['missing', 'speed'],
    en: 'Missing letters happen when the hands run ahead of the eyes; read the word fully and type its letters in order.',
    hi: 'अक्षर छूटते हैं जब हाथ आँखों से आगे भागते हैं; पूरा शब्द पढ़ें और अक्षर क्रम से टाइप करें।'
  },
  {
    id: 'transposition-pairs',
    tags: ['transposition'],
    en: 'Swapped letters, like teh for the, mean the two hands are racing; slow down on that pair and type it evenly several times.',
    hi: 'अक्षरों का उलटना (teh / the) बताता है कि दोनों हाथ होड़ कर रहे हैं; उस जोड़ी को धीरे और बराबर लय में कई बार टाइप करें।'
  },
  {
    id: 'wrong-neighbour',
    tags: ['wrong', 'accuracy'],
    en: 'A wrong letter is usually the neighbouring key; check which finger owns the key and press it with that finger only.',
    hi: 'गलत अक्षर अक्सर पास वाली key होती है; देखें कि वह key किस उंगली की है और उसी उंगली से दबाएँ।'
  },
  {
    id: 'shift-opposite',
    tags: ['case', 'shift'],
    en: 'For a capital letter, hold Shift with the little finger of the other hand, press the letter, then release both.',
    hi: 'Capital अक्षर के लिए दूसरे हाथ की छोटी उंगली से Shift दबाकर रखें, अक्षर दबाएँ, फिर दोनों छोड़ें।'
  },
  {
    id: 'shift-sides',
    tags: ['case', 'shift'],
    en: 'Letters typed by the right hand take the left Shift key, and letters typed by the left hand take the right Shift key.',
    hi: 'दाएँ हाथ के अक्षरों के लिए बायाँ Shift और बाएँ हाथ के अक्षरों के लिए दायाँ Shift इस्तेमाल करें।'
  },
  {
    id: 'shift-release',
    tags: ['case', 'shift'],
    en: 'Release Shift as soon as the capital is typed, or the next letter becomes a capital too.',
    hi: 'Capital टाइप होते ही Shift छोड़ दें, वरना अगला अक्षर भी capital बन जाएगा।'
  },
  {
    id: 'punctuation-right-hand',
    tags: ['punctuation'],
    en: 'Comma is the right middle finger, full stop the right ring finger, and semicolon the right little finger.',
    hi: 'Comma दाएँ हाथ की बीच वाली उंगली से, full stop अनामिका से और semicolon छोटी उंगली से टाइप करें।'
  },
  {
    id: 'punctuation-care',
    tags: ['punctuation', 'accuracy'],
    en: 'Check punctuation as carefully as words; a missing comma or full stop is a mistake in the passage too.',
    hi: 'विराम चिह्नों को भी शब्दों जितना ध्यान से टाइप करें; छूटा comma या full stop भी गलती है।'
  },
  {
    id: 'top-row-reach',
    tags: ['top-row'],
    en: 'Reach up to the top row with one finger only, keep the others resting on the home row, and come straight back.',
    hi: 'ऊपर की row तक सिर्फ़ एक उंगली बढ़ाएँ, बाकी home row पर टिकी रहें, और तुरंत वापस आएँ।'
  },
  {
    id: 'bottom-row-curl',
    tags: ['bottom-row', 'index'],
    en: 'For the bottom row, curl the finger down instead of moving the whole hand; the index fingers cover V B and N M.',
    hi: 'नीचे की row के लिए पूरा हाथ नहीं, सिर्फ़ उंगली मोड़ें; V B बाएँ और N M दाएँ index finger से।'
  },
  {
    id: 'numbers-column',
    tags: ['numbers'],
    en: 'Each number uses the finger of its column: 1 the left little finger, 4 and 5 the left index, 6 and 7 the right index, 0 the right little finger.',
    hi: 'हर अंक अपने column की उंगली से: 1 बाईं छोटी उंगली, 4 और 5 बायाँ index, 6 और 7 दायाँ index, 0 दाईं छोटी उंगली।'
  },
  {
    id: 'numbers-return',
    tags: ['numbers', 'accuracy'],
    en: 'The number row is far from home; reach, press, and return to the home row before the next key.',
    hi: 'अंकों की row दूर है; उंगली बढ़ाएँ, दबाएँ और अगली key से पहले home row पर लौटें।'
  },
  {
    id: 'pinky-drill',
    tags: ['pinky'],
    en: 'Little fingers are the weakest; give them short extra drills on A Q Z and ; P / and keep them curved.',
    hi: 'छोटी उंगलियाँ सबसे कमज़ोर होती हैं; A Q Z और ; P / पर छोटे अभ्यास करें और उंगली मुड़ी रखें।'
  },
  {
    id: 'index-sideways',
    tags: ['index', 'home-row'],
    en: 'G and H are side reaches for the index fingers: slide over, press, and slide back to F or J.',
    hi: 'G और H के लिए index finger बगल में खिसकाएँ, दबाएँ और वापस F या J पर लाएँ।'
  },
  {
    id: 'backspace-off',
    tags: ['backspace', 'accuracy'],
    en: 'Some exams switch Backspace off; practise a few lines without it so that accuracy, not correction, becomes the habit.',
    hi: 'कुछ परीक्षाओं में Backspace बंद रहता है; कुछ lines बिना Backspace के टाइप करें ताकि सही टाइपिंग आदत बने।'
  },
  {
    id: 'keep-going',
    tags: ['rhythm', 'backspace'],
    en: 'In a timed test, keep going after a small slip instead of stopping; stopping breaks your rhythm.',
    hi: 'समय वाले test में छोटी गलती पर रुकें नहीं, आगे बढ़ते रहें; रुकने से लय टूटती है।'
  },
  {
    id: 'speed-retype',
    tags: ['speed'],
    en: 'To build speed, retype a short passage you know at a slightly faster pace, then go back to new text.',
    hi: 'रफ़्तार बढ़ाने के लिए जाना-पहचाना छोटा passage थोड़ा तेज़ दोबारा टाइप करें, फिर नया text लें।'
  },
  {
    id: 'accuracy-before-speed',
    tags: ['speed', 'accuracy'],
    en: 'Hold your accuracy near 95% or better before pushing speed; typing tests judge accuracy as well as speed.',
    hi: 'रफ़्तार बढ़ाने से पहले accuracy लगभग 95% या उससे ऊपर रखें; typing test में दोनों देखे जाते हैं।'
  },
  {
    id: 'read-ahead',
    tags: ['speed', 'rhythm'],
    en: 'Read a word or two ahead of what you are typing so your fingers never wait for your eyes.',
    hi: 'जो टाइप कर रहे हैं उससे एक-दो शब्द आगे पढ़ें ताकि उंगलियों को रुकना न पड़े।'
  },
  {
    id: 'common-words',
    tags: ['speed', 'rhythm'],
    en: 'Short common words like the, and, of and to are worth practising until each one is a single smooth motion.',
    hi: 'the, and, of, to जैसे छोटे आम शब्दों का अभ्यास करें ताकि हर शब्द एक ही सहज हरकत में टाइप हो।'
  },
  {
    id: 'light-touch',
    tags: ['endurance', 'extra'],
    en: 'Use a light touch; pressing hard tires the fingers and slows the next key.',
    hi: 'Keys हल्के से दबाएँ; ज़ोर से दबाने पर उंगलियाँ थकती हैं और अगली key धीमी होती है।'
  },
  {
    id: 'relax-long-tests',
    tags: ['endurance', 'posture'],
    en: 'In long tests, relax your shoulders and breathe evenly; tension slows you down after the first few minutes.',
    hi: 'लंबे test में कंधे ढीले रखें और आराम से साँस लें; तनाव कुछ मिनट बाद रफ़्तार कम कर देता है।'
  },
  {
    id: 'short-breaks',
    tags: ['endurance', 'habit'],
    en: 'Take a short break every 20 to 30 minutes and stretch your fingers and wrists.',
    hi: 'हर 20 से 30 मिनट में छोटा ब्रेक लें और उंगलियों व कलाइयों को खींचें।'
  },
  {
    id: 'daily-habit',
    tags: ['habit'],
    en: 'A little practice every day builds finger memory better than one long session a week.',
    hi: 'हफ़्ते में एक लंबे अभ्यास से बेहतर है रोज़ थोड़ा अभ्यास; इससे उंगलियों की याद पक्की होती है।'
  },
  {
    id: 'weak-keys-in-words',
    tags: ['wrong', 'habit', 'accuracy'],
    en: 'Practise a weak key inside real words, not only on its own, so the fingers learn the moves between keys.',
    hi: 'कमज़ोर key का अभ्यास सिर्फ़ अकेले नहीं, असली शब्दों में करें ताकि keys के बीच की हरकत सधे।'
  },
  {
    id: 'short-bursts',
    tags: ['habit', 'pinky', 'wrong'],
    en: 'Drill problem keys in bursts of one or two minutes; several short rounds help more than one long one.',
    hi: 'मुश्किल keys का अभ्यास एक-दो मिनट के छोटे दौर में करें; कई छोटे दौर एक लंबे दौर से ज़्यादा मदद करते हैं।'
  },
  {
    id: 'remington-i-matra',
    tags: ['hindi', 'hindi-remington'],
    en: 'In Remington typing the short i matra (ि) is typed before the consonant, just as on a typewriter.',
    hi: 'Remington में छोटी इ की मात्रा (ि) व्यंजन से पहले टाइप होती है, जैसे typewriter पर।'
  },
  {
    id: 'remington-reph',
    tags: ['hindi', 'hindi-remington'],
    en: 'In Remington typing the reph, the small र mark on top of a letter, is typed after that letter, as on a typewriter.',
    hi: 'Remington में रेफ (अक्षर के ऊपर का छोटा र) उस अक्षर के बाद टाइप होता है, जैसे typewriter पर।'
  },
  {
    id: 'inscript-phonetic',
    tags: ['hindi', 'hindi-inscript'],
    en: 'Inscript is phonetic: vowel signs sit mostly under the left hand and consonants under the right, so learn the vowel signs early.',
    hi: 'Inscript ध्वनि के क्रम पर है: मात्राएँ ज़्यादातर बाएँ हाथ पर और व्यंजन दाएँ हाथ पर हैं, इसलिए मात्राएँ पहले सीखें।'
  },
  {
    id: 'inscript-halant',
    tags: ['hindi', 'hindi-inscript', 'missing'],
    en: 'In Inscript a half letter is made with the halant key (्) between two consonants, for example क then ् then ष for क्ष.',
    hi: 'Inscript में आधा अक्षर दो व्यंजनों के बीच हलंत (्) से बनता है, जैसे क्ष के लिए क, फिर ्, फिर ष।'
  },
  {
    id: 'inscript-order',
    tags: ['hindi', 'hindi-inscript', 'transposition'],
    en: 'In Inscript type the consonant first and then its vowel sign, even for ि; the screen places it for you.',
    hi: 'Inscript में पहले व्यंजन और फिर उसकी मात्रा टाइप करें, ि के लिए भी; स्क्रीन उसे सही जगह लगा देती है।'
  },
  {
    id: 'hindi-shift',
    tags: ['hindi', 'shift', 'case'],
    en: 'Many Hindi letters need Shift; hold it with the little finger of the other hand, just as for English capitals.',
    hi: 'कई हिंदी अक्षरों के लिए Shift चाहिए; English capitals की तरह दूसरे हाथ की छोटी उंगली से दबाएँ।'
  },
  {
    id: 'hindi-danda',
    tags: ['hindi', 'punctuation'],
    en: 'The danda (।) ends a Hindi sentence; type it every time, it is checked like a full stop.',
    hi: 'पूर्ण विराम (।) हिंदी वाक्य का अंत है; इसे हर बार टाइप करें, इसे full stop की तरह जाँचा जाता है।'
  }
];

module.exports = { TYPING_COACH_TIPS };
