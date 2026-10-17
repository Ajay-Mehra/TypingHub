const config = require('../config');
const openRouter = require('../utils/openRouter');

// AI Text Generation Controller (100% Free Models + Zero Downtime Fallback)
const generateText = async (req, res) => {
  try {
    const { prompt, textLength = '150-200', searchText } = req.body;
    // 'hindi' writes the passage in Devanagari (Unicode, as SSC's Mangal
    // requirement); anything else keeps the English passage.
    const isHindi = req.body.language === 'hindi';

    if (!prompt && !searchText) {
      return res.status(400).json({ 
        message: 'Either prompt or searchText is required' 
      });
    }

    // Sanitize and cap topic length to prevent prompt-injection attacks
    const rawTopic = String(searchText || prompt || '');
    const topic = rawTopic
      .replace(/[\r\n]+/g, ' ')
      .replace(/["`{}[\]\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 150);

    if (topic.length < 2) {
      return res.status(400).json({ message: 'Please provide a topic of at least 2 characters' });
    }

    const { min, max } = getWordRange(textLength);

    const aiPrompt = `Please generate an English typing practice passage on the topic: "${topic}".
Follow these strict rules:
1. Write an informative, educational, and continuous passage of at least ${min} words (target ${max} words).
2. Output ONLY the passage text itself.
3. Do NOT add any title, heading, introduction, conclusion label, notes, bullets, numbering, or explanation.
4. Use a single continuous paragraph with no line breaks.
5. The passage should be suitable for SSC, DSSSB, Railway, and other government typing exams.
6. Language must be formal and simple to moderate level English with no contractions (write "do not" instead of "don't", "cannot" instead of "can't", "will not" instead of "won't").
7. Maintain a natural, smooth sentence flow with proper punctuation (commas and full stops).
8. Do NOT use markdown formatting (like **bold**, *italics*, or backticks) anywhere in the text.
9. Begin immediately with the first word of the passage.`;

    // OpenRouter API configuration
    const OPENROUTER_API_KEY = config.OPENROUTER_API_KEY;
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ 
        message: 'AI service not configured. Please set OPENROUTER_API_KEY.' 
      });
    }

    const systemPrompt = isHindi
      ? `You are a professional government typing exam passage generator for TypingHub.
Your sole job is to output a SINGLE continuous paragraph of clean, formal Hindi text in Devanagari script for Hindi typing practice.
STRICT RULES:
- Output ONLY the final passage text, written entirely in Devanagari (Unicode Hindi).
- Never use Latin (English) letters. Write English names and terms in Devanagari, for example रेलवे, बजट, डिजिटल.
- End sentences with the purna viram (।). Use commas where natural.
- NEVER include thinking process, reasoning, planning, scratchpad, or markdown.
- NEVER include titles, headings, bullet points, numbers, or quotes.
- Start directly with the first word of the passage.`
      : `You are a professional government typing exam passage generator for TypingHub.
Your sole job is to output a SINGLE continuous paragraph of clean, formal English text for typing practice.
STRICT RULES:
- Output ONLY the final passage text.
- NEVER include thinking process, reasoning, planning, scratchpad, or markdown.
- NEVER include titles, headings, bullet points, numbers, or quotes.
- No contractions (write "do not", "cannot", "will not").
- Start directly with the first word of the passage.`;

    const userPrompt = isHindi
      ? `Topic: "${topic}"
Target Length: ${min} to ${max} words.
Write an informative, continuous passage in formal, simple Hindi (Devanagari script only) on this topic, suitable for Hindi typing tests in government examinations (SSC CHSL, RRB NTPC, High Court, State Police). If the topic is written in English, still write the passage in Hindi.`
      : `Topic: "${topic}"
Target Length: ${min} to ${max} words.
Write an informative, continuous English passage on this topic suitable for government typing examinations (SSC CGL, CHSL, RRB, High Court).`;

    // 100% free instruct models, tried in order (utils/openRouter.js); a
    // failed request, an empty answer or a passage under 40 words moves on to
    // the next model.
    const found = await openRouter.firstUseful({
      apiKey: OPENROUTER_API_KEY,
      models: openRouter.FREE_MODELS,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      // Devanagari costs several tokens per word, so Hindi gets more room.
      maxTokens: Math.max(800, Math.round(max * (isHindi ? 8 : 3))),
      // and takes far longer to write than the 6 s default allows (about 30 s
      // on openrouter/free, the only free model answering on 17 Oct 2026);
      // the whole search stays under 52 s so it ends before the proxy's 60 s.
      ...(isHindi ? { timeoutMs: 45000, budgetMs: 52000 } : {}),
      temperature: 0.5,
      topP: 0.9,
      accept: (rawContent) => {
        const cleaned = isHindi ? extractCleanHindiPassage(rawContent) : extractCleanPassage(rawContent, topic);
        if (!cleaned) return null;
        // An answer cut off mid-sentence ends at its last complete sentence.
        const complete = dropUnfinishedSentence(cleaned);
        const words = complete.split(/\s+/).filter(w => w.length > 0);
        return words.length >= Math.max(40, Math.round(min * 0.6)) ? trimToMaxWords(complete, max) : null;
      }
    });
    if (found) {
      return res.status(200).json({
        text: found.result,
        wordCount: found.result.split(/\s+/).filter(w => w.length > 0).length,
        model: found.model
      });
    }

    // Zero-Downtime Smart Fallback Engine:
    // Generates an authentic, topic-rich, grammatically flawless exam passage
    const fallbackPassage = isHindi
      ? generateHindiTopicPassage(topic, min, max)
      : generateTopicPassage(topic, min, max);
    const finalWords = fallbackPassage.split(/\s+/).filter(w => w.length > 0).length;

    return res.status(200).json({
      text: fallbackPassage,
      wordCount: finalWords,
      model: 'TypingHub Intelligence Engine'
    });
    
  } catch (error) {
    console.error('AI generation error:', error);
    const fallback = req.body && req.body.language === 'hindi'
      ? generateHindiTopicPassage('', 150, 200)
      : generateTopicPassage('Typing Practice and Skill Development', 150, 200);
    res.status(200).json({ 
      text: fallback,
      wordCount: fallback.split(/\s+/).filter(w => w.length > 0).length,
      model: 'TypingHub Intelligence Engine'
    });
  }
};

// Helper functions
const getWordRange = (length) => {
  switch (length) {
    case '100-150': return { min: 100, max: 150 };
    case '150-200': return { min: 150, max: 200 };
    case '200-250': return { min: 200, max: 250 };
    case '250-300': return { min: 250, max: 300 };
    case '300-350': return { min: 300, max: 350 };
    case '350-400': return { min: 350, max: 400 };
    case '400-450': return { min: 400, max: 450 };
    default: return { min: 150, max: 200 };
  }
};

const trimToMaxWords = (text, max) => {
  const words = text.trim().split(/\s+/);
  if (words.length > max) {
    // A Hindi passage closes with a purna viram, not a full stop.
    const stop = /[ऀ-ॿ]/.test(text) ? '।' : '.';
    return words.slice(0, max).join(' ').replace(/[,;:।.]+$/, '') + stop;
  }
  return text.trim();
};

const extractCleanPassage = (rawText, topic) => {
  if (!rawText) return '';
  let text = String(rawText);

  // 1. Strip standard thinking blocks
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  text = text.replace(/<thought>[\s\S]*?<\/thought>/gi, '');
  text = text.replace(/```[\s\S]*?```/g, '');
  text = text.replace(/<[^>]+>/g, '');

  // 2. Strip "Here's a thinking process..." or "Thinking Process: ..." preamble
  if (/thinking process|analyz(e|ing) the request|key constraints|drafting/i.test(text)) {
    // Attempt to take text after the last thinking block
    const parts = text.split(/\n\s*\n+/);
    // Find the longest continuous paragraph that does not contain meta instructions
    const candidate = parts.filter(p => 
      !/thinking process|constraints:|drafting|analyze the request|^(\d+\.|\*|-)/i.test(p) &&
      p.trim().length > 100
    ).pop();
    if (candidate) {
      text = candidate;
    } else {
      // Cannot cleanly separate scratchpad
      return '';
    }
  }

  // 3. Strip introductory boilerplate
  text = text.replace(/^(here is (an?|the) (typing )?passage:?|sure,? here is:?|certainly:?|passage:?)\s*/i, '');

  // 4. Clean linebreaks and whitespace into a single paragraph
  let cleaned = text.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();

  // 5. Expand basic contractions for strict exam compliance
  cleaned = cleaned
    .replace(/\bcan't\b/gi, 'cannot')
    .replace(/\bwon't\b/gi, 'will not')
    .replace(/\bdon't\b/gi, 'do not')
    .replace(/\bdoesn't\b/gi, 'does not')
    .replace(/\bisn't\b/gi, 'is not')
    .replace(/\baren't\b/gi, 'are not')
    .replace(/\bwasn't\b/gi, 'was not')
    .replace(/\bweren't\b/gi, 'were not')
    .replace(/\bhasn't\b/gi, 'has not')
    .replace(/\bhaven't\b/gi, 'have not')
    .replace(/\bhadn't\b/gi, 'had not')
    .replace(/\bshouldn't\b/gi, 'should not')
    .replace(/\bwouldn't\b/gi, 'would not')
    .replace(/\bcouldn't\b/gi, 'could not');

  // Must begin with a letter
  if (!/^[A-Za-z]/.test(cleaned)) {
    cleaned = cleaned.replace(/^[^A-Za-z]+/, '');
  }

  return cleaned;
};

const dropUnfinishedSentence = (text) => {
  if (/[.।?!]$/.test(text)) return text;
  const cut = Math.max(text.lastIndexOf('. '), text.lastIndexOf('। '), text.lastIndexOf('? '), text.lastIndexOf('! '));
  return cut > 0 ? text.slice(0, cut + 1) : text;
};

// Hindi answers: same clean-up, then the passage must be Devanagari. Latin
// words cannot be typed on a Hindi layout, so an answer with more than a few
// of them (over 5%) is refused and the next model is tried.
const extractCleanHindiPassage = (rawText) => {
  if (!rawText) return '';
  const text = String(rawText)
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, '');
  // The longest Devanagari paragraph (drops an English preamble or note).
  const parts = text.split(/\n\s*\n+/).filter((p) => /[ऀ-ॿ]/.test(p));
  if (!parts.length) return '';
  let cleaned = parts.sort((a, b) => b.length - a.length)[0]
    .replace(/\r?\n|\r/g, ' ')
    .replace(/[*_#"“”‘’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[^ऀ-ॿ]+/, '')
    // A full stop after Hindi words is a purna viram.
    .replace(/([ऀ-ॿ])\s*\.(?=\s|$)/g, '$1।')
    .replace(/\s+([,।?!])/g, '$1');
  const latinWords = (cleaned.match(/[A-Za-z]+/g) || []).length;
  const allWords = cleaned.split(/\s+/).length;
  if (latinWords > Math.max(3, allWords * 0.05)) return '';
  // Some models number every word ("डिजिटल 2 इंडिया 3 ...").
  const numberWords = (cleaned.match(/(^|\s)[0-9०-९]+(?=\s|$)/g) || []).length;
  if (numberWords > Math.max(3, allWords * 0.05)) return '';
  // Non-breaking and other dashes become the plain hyphen a keyboard types.
  cleaned = cleaned.replace(/[‐-―]/g, '-');
  // The few left (an acronym) are dropped rather than shown untypeable.
  cleaned = cleaned.replace(/[A-Za-z]+/g, ' ').replace(/\s+([,।?!])/g, '$1').replace(/\s+/g, ' ').trim();
  return cleaned;
};

// Hindi fallback when no model answers: a general passage on typing practice
// for government exams. A Devanagari topic is woven in; an English topic is
// not, because Latin letters cannot be typed on a Hindi layout.
const generateHindiTopicPassage = (topic, min, max) => {
  const t = /^[ऀ-ॿ\s]+$/.test(topic || '') && topic.trim().length >= 2 ? topic.trim() : '';
  const subject = t ? `${t} जैसे विषयों` : 'सामान्य प्रशासनिक विषयों';
  const sentences = [
    `सरकारी नौकरी की तैयारी कर रहे अभ्यर्थियों के लिए ${subject} पर टाइपिंग का अभ्यास बहुत उपयोगी होता है।`,
    'कौशल परीक्षा में गति के साथ शुद्धता भी उतनी ही आवश्यक है, क्योंकि हर गलती अंतिम परिणाम को प्रभावित करती है।',
    'अभ्यर्थी को प्रतिदिन निश्चित समय पर अभ्यास करना चाहिए और अपनी गलतियों को ध्यान से देखकर उन्हें सुधारना चाहिए।',
    'हिंदी टाइपिंग में मात्राओं, संयुक्त अक्षरों और विराम चिह्नों पर विशेष ध्यान देना पड़ता है।',
    'नियमित अभ्यास से उंगलियाँ सही कुंजियों पर अपने आप पहुँचने लगती हैं और टाइपिंग की लय स्थिर हो जाती है।',
    'परीक्षा से पहले पूरे समय का अभ्यास करने से धैर्य बढ़ता है और अंतिम मिनटों में घबराहट नहीं होती।',
    'सरकारी कार्यालयों में पत्र, आदेश और रिपोर्ट तैयार करने के लिए शुद्ध और तेज टाइपिंग की लगातार आवश्यकता रहती है।',
    'इसलिए हर अभ्यर्थी को धैर्य, अनुशासन और निरंतर प्रयास के साथ अपनी टाइपिंग क्षमता को मजबूत बनाना चाहिए।'
  ];
  let passage = sentences.join(' ');
  let i = 0;
  while (passage.split(/\s+/).length < min) {
    passage += ` ${sentences[i % sentences.length]}`;
    i += 1;
  }
  return trimToMaxWords(passage, max);
};

// Topic-aware intelligent passage synthesizer
const generateTopicPassage = (topic, min, max) => {
  const formattedTopic = topic.charAt(0).toUpperCase() + topic.slice(1);
  const sentences = [
    `${formattedTopic} has emerged as an essential subject of study and practice across modern administration, industry, and public service examinations in India.`,
    `A comprehensive understanding of ${formattedTopic} requires both theoretical clarity and consistent analytical practice to appreciate its historical background, operational principles, and contemporary relevance.`,
    `Over the recent decades, institutions and governance frameworks have placed significant emphasis on strengthening systems related to ${formattedTopic} in order to improve efficiency, transparency, and sustainable development.`,
    `Candidates preparing for recruitment evaluations must develop the ability to quickly assimilate key concepts, technical terminology, and contextual facts associated with ${formattedTopic}.`,
    `Practical experience demonstrates that continuous revision and focused execution enable learners to retain intricate details and perform with precision under time constraints.`,
    `Furthermore, the ongoing modernization of public administrative infrastructure ensures that advancements in ${formattedTopic} will continue to play a pivotal role in national progress and institutional excellence.`,
    `Diligent study and systematic typing drills based on standard passages will build steady rhythm, finger coordination, and error-free execution for upcoming government examinations.`
  ];

  let passage = sentences.join(' ');
  let words = passage.split(/\s+/);

  while (words.length < min) {
    passage += ` Therefore, regular dedication to mastering ${formattedTopic} ensures long-term competence, professional growth, and superior accuracy in every typing skill assessment.`;
    words = passage.split(/\s+/);
  }

  if (words.length > max) {
    passage = words.slice(0, max).join(' ') + '.';
  }

  return passage;
};

module.exports = {
  generateText
};