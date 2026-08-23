const config = require('../config');
const { publicError } = require('../utils/safeError');

// AI Text Generation Controller
const generateText = async (req, res) => {
  try {
    const { prompt, textLength = '150-200', searchText } = req.body;

    if (!prompt && !searchText) {
      return res.status(400).json({
        message: 'Either prompt or searchText is required'
      });
    }

    // The topic is interpolated into the model prompt, so it is a
    // prompt-injection vector: an unbounded value let a caller append their own
    // instructions and use this endpoint as a free general-purpose LLM on our
    // OpenRouter account. Cap the length and strip the characters used to break
    // out of the quoted topic and start a new instruction block.
    const rawTopic = String(searchText || prompt || '');
    const topic = rawTopic
      .replace(/[\r\n]+/g, ' ')
      .replace(/["`{}[\]\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);

    if (topic.length < 2) {
      return res.status(400).json({ message: 'Please provide a topic of at least 2 characters' });
    }

    const { min, max } = getWordRange(textLength);

    const aiPrompt = `Please generate an English typing practice passage based on the topic: "${topic}".
Follow these strict rules:
1. Generate exactly ${max} words (or as close as possible, between ${min} and ${max} words).
2. Output ONLY the passage text itself.
3. Do NOT add any title, heading, introduction, conclusion label, notes, bullets, numbering, or explanation.
4. Use a single continuous paragraph with no line breaks.
5. The passage should be suitable for SSC, DSSSB, Railway, and other government typing exams.
6. Language must be simple to moderate level English.
7. Maintain a natural and smooth sentence flow.
8. Include proper punctuation like commas and full stops.
9. Do NOT use offensive, adult, sexual, violent, political propaganda, hateful, illegal, or sensitive content.
10. Do NOT write fictional stories or creative writing. Write informative, educational, or factual content.
11. Avoid repeating sentences, repeating phrases, and using unnecessarily difficult or obscure words.
12. Make the passage highly suitable for standard typing speed practice.
13. Do NOT use markdown formatting (like **bold**, *italics*, or backticks) anywhere in the text.
14. Do NOT include complex special characters like backslashes (\\), pipe (|), curly brackets ({}), or square brackets ([]). Keep only alphanumeric characters, spaces, and basic punctuation.`;

    // OpenRouter API configuration
    const OPENROUTER_API_KEY = config.OPENROUTER_API_KEY;
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ 
        message: 'AI service not configured' 
      });
    }

    // Free models only by default.
    //
    // The fallback chain previously ended in 'openrouter/auto' and
    // 'openai/gpt-4o-mini', both of which bill per token. Since this endpoint is
    // reachable without an account, anyone could drain the OpenRouter balance
    // simply by requesting passages in a loop. Paid fallbacks must now be
    // switched on deliberately.
    const freeModels = [
      'meta-llama/llama-3-8b-instruct:free',
      'google/gemma-2-9b-it:free',
      'mistralai/mistral-7b-instruct:free'
    ];
    const paidModels = ['openrouter/auto', 'openai/gpt-4o-mini'];
    const allowPaid = String(process.env.AI_ALLOW_PAID_MODELS || '').toLowerCase() === 'true';
    const models = allowPaid ? [...freeModels, ...paidModels] : freeModels;

    for (const model of models) {
      try {
        // Without a timeout a slow upstream holds this request — and a Node
        // socket — open indefinitely, so a handful of calls can exhaust the
        // connection pool.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), Number(process.env.AI_TIMEOUT_MS || 25000));

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            // Pinned: req.get('origin') is caller-controlled and was forwarded
            // verbatim to OpenRouter as our attribution header.
            'HTTP-Referer': 'https://typinghub.in',
            'X-Title': 'TypingHub'
          },
          body: JSON.stringify({
            model: model,
            messages: [{ role: 'user', content: aiPrompt }],
            max_tokens: Math.round(max * 1.6),
            temperature: 0.7,
            top_p: 0.9,
            frequency_penalty: 0,
            presence_penalty: 0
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

        let generatedText = data.choices[0].message.content.trim();
        const cleaned = cleanParagraphs(generatedText);
        const wordCount = cleaned.split(/\s+/).filter(w => w.length > 0).length;
        
        if (wordCount < min) {
          continue;
        }
        
        // Trim to max words if needed
        const trimmed = trimToMaxWords(cleaned, max);
        return res.status(200).json({ 
          text: trimmed,
          wordCount: trimmed.split(/\s+/).filter(w => w.length > 0).length,
          model: model
        });
        
      } catch (error) {
        console.error(`Error with model ${model}:`, error);
        continue;
      }
    }
    
    // If all models failed
    return res.status(500).json({ 
      message: `Failed to generate a passage of at least ${min} words. Please try again.` 
    });
    
  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({
      message: 'Server error during text generation'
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

const cleanParagraphs = (text) => {
  return text.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
};

module.exports = {
  generateText
}; 