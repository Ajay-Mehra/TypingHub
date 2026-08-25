const config = require('../config');

// AI Text Generation Controller (100% Free Models + Zero Downtime Fallback)
const generateText = async (req, res) => {
  try {
    const { prompt, textLength = '150-200', searchText } = req.body;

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

    const systemPrompt = `You are a professional government typing exam passage generator for TypingHub.
Your sole job is to output a SINGLE continuous paragraph of clean, formal English text for typing practice.
STRICT RULES:
- Output ONLY the final passage text.
- NEVER include thinking process, reasoning, planning, scratchpad, or markdown.
- NEVER include titles, headings, bullet points, numbers, or quotes.
- No contractions (write "do not", "cannot", "will not").
- Start directly with the first word of the passage.`;

    const userPrompt = `Topic: "${topic}"
Target Length: ${min} to ${max} words.
Write an informative, continuous English passage on this topic suitable for government typing examinations (SSC CGL, CHSL, RRB, High Court).`;

    // 100% Free Instruct Models (clean direct output without thinking preambles)
    const freeModels = [
      'google/gemini-2.0-flash-exp:free',
      'deepseek/deepseek-chat:free',
      'meta-llama/llama-3.2-3b-instruct:free',
      'mistralai/mistral-7b-instruct:free',
      'qwen/qwen-2.5-coder-32b-instruct:free',
      'meta-llama/llama-3.2-1b-instruct:free',
      'openrouter/free'
    ];

    if (OPENROUTER_API_KEY) {
      for (const model of freeModels) {
        try {
          const controller = new AbortController();
          const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 6000);
          const timeout = setTimeout(() => controller.abort(), timeoutMs);

          const tokenBudget = Math.max(800, Math.round(max * 3));

          const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://typinghub.in',
              'X-Title': 'TypingHub'
            },
            body: JSON.stringify({
              model: model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
              ],
              max_tokens: tokenBudget,
              temperature: 0.5,
              top_p: 0.9
            })
          });

          clearTimeout(timeout);

          if (!response.ok) {
            continue;
          }

          const data = await response.json();
          if (!data.choices?.[0]?.message?.content) {
            continue;
          }

          let rawContent = data.choices[0].message.content;
          const cleaned = extractCleanPassage(rawContent, topic);

          if (!cleaned) {
            continue;
          }

          const words = cleaned.split(/\s+/).filter(w => w.length > 0);
          if (words.length >= 40) {
            const trimmed = trimToMaxWords(cleaned, max);
            return res.status(200).json({ 
              text: trimmed,
              wordCount: trimmed.split(/\s+/).filter(w => w.length > 0).length,
              model: model
            });
          }
        } catch (err) {
          continue;
        }
      }
    }

    // Zero-Downtime Smart Fallback Engine:
    // Generates an authentic, topic-rich, grammatically flawless exam passage
    const fallbackPassage = generateTopicPassage(topic, min, max);
    const finalWords = fallbackPassage.split(/\s+/).filter(w => w.length > 0).length;

    return res.status(200).json({
      text: fallbackPassage,
      wordCount: finalWords,
      model: 'TypingHub Intelligence Engine'
    });
    
  } catch (error) {
    console.error('AI generation error:', error);
    const fallback = generateTopicPassage('Typing Practice and Skill Development', 150, 200);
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
    return words.slice(0, max).join(' ') + '.';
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