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

    const aiPrompt = `You are an official examination passage creator for SSC, RRB NTPC, High Court, and Indian Government typing tests.
Generate an official English typing practice passage on the topic: "${topic}".

STRICT EXAM COMPLIANCE RULES:
1. LENGTH: Generate a continuous passage strictly between ${min} and ${max} words.
2. NO CONTRACTIONS: Never use contractions (write "do not" instead of "don't", "cannot" instead of "can't", "will not" instead of "won't", "it is" instead of "it's").
3. VOCABULARY & FLOW: Use formal, educational, and exam-standard English with an average word length of 5 characters (SSC standard). Sentences should be smooth and grammatically precise (12-20 words per sentence).
4. THEME: Focus on informative, factual, administrative, socio-economic, technological, or civic content suitable for civil service typing exams.
5. FORMAT: Output ONLY the passage as ONE SINGLE CONTINUOUS PARAGRAPH. No line breaks, no indentation, no title, no heading, no quotes around the passage, and no commentary.
6. PUNCTUATION: Use only standard punctuation (capital letters at sentence starts, commas, full stops, and semicolons). Never use markdown, bullet points, numbers, or symbols like @, #, $, %, ^, &, *, ~, |, <, >, \\, {, }, [, ].
7. DIRECT OUTPUT: Begin the passage immediately with the first word. Do not include any introduction or explanation.`;

    // OpenRouter API configuration
    const OPENROUTER_API_KEY = config.OPENROUTER_API_KEY;
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ 
        message: 'AI service not configured. Please set OPENROUTER_API_KEY.' 
      });
    }

    // Free models fallback chain (Optimized for 1-3 second instant generation):
    // 1st: meta-llama/llama-3.3-70b-instruct:free (Flagship 70B - ~1.5 to 2.5s response time)
    // 2nd: google/gemma-2-9b-it:free (Google Gemma 9B - ~1 to 2s response time)
    // 3rd: openrouter/free (Dynamic free auto-router)
    // 4th: meta-llama/llama-3.1-8b-instruct:free (Ultra-fast <1.5s)
    // 5th: stealth/ox-alpha (Ox Alpha 1M Reasoning Model)
    // 6th: qwen/qwen-2.5-72b-instruct:free (Qwen 72B)
    // 7th: mistralai/mistral-7b-instruct:free (Mistral 7B)
    const freeModels = [
      'meta-llama/llama-3.3-70b-instruct:free',
      'google/gemma-2-9b-it:free',
      'openrouter/free',
      'meta-llama/llama-3.1-8b-instruct:free',
      'stealth/ox-alpha',
      'qwen/qwen-2.5-72b-instruct:free',
      'mistralai/mistral-7b-instruct:free'
    ];
    const paidModels = ['openrouter/auto', 'openai/gpt-4o-mini'];
    const allowPaid = String(process.env.AI_ALLOW_PAID_MODELS || '').toLowerCase() === 'true';
    const models = allowPaid ? [...freeModels, ...paidModels] : freeModels;

    for (const model of models) {
      try {
        // Fast 6-second timeout per model for instant fallback if a model is busy
        const controller = new AbortController();
        const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 6000);
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        // Optimal token budget: Enough for exact word count without generation latency
        const tokenBudget = Math.max(600, Math.round(max * 2));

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
            messages: [{ role: 'user', content: aiPrompt }],
            max_tokens: tokenBudget,
            temperature: 0.4,
            top_p: 0.85,
            frequency_penalty: 0.1,
            presence_penalty: 0
          })
        });

        clearTimeout(timeout);

        if (!response.ok) {
          const errBody = await response.text().catch(() => '');
          console.warn(`[OpenRouter Warning] Model ${model} returned HTTP ${response.status}: ${errBody}`);
          continue;
        }

        const data = await response.json();
        
        if (!data.choices?.[0]?.message?.content) {
          continue;
        }

        let generatedText = data.choices[0].message.content.trim();
        const cleaned = cleanParagraphs(generatedText);
        const wordCount = cleaned.split(/\s+/).filter(w => w.length > 0).length;
        
        // Accept passage if it provides a solid practice length (at least 60% of min or 50+ words)
        const acceptableMin = Math.max(50, Math.round(min * 0.7));
        if (wordCount < acceptableMin) {
          console.warn(`[OpenRouter Warning] Model ${model} generated only ${wordCount} words (needed >= ${acceptableMin}).`);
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
        console.error(`Error with model ${model}:`, error.message || error);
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
  // Strip reasoning/thought tags from reasoning models (e.g., stealth/ox-alpha, deepseek-r1)
  let cleaned = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  cleaned = cleaned.replace(/<thought>[\s\S]*?<\/thought>/gi, '');
  cleaned = cleaned.replace(/<[^>]+>/g, ''); // Strip any lingering XML/HTML tags
  return cleaned.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
};

module.exports = {
  generateText
}; 