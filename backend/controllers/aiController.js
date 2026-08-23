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

    // 100% Free Models Fallback Chain:
    // 1st: meta-llama/llama-3.3-70b-instruct:free (Flagship 70B - flawless exam quality, instant response)
    // 2nd: google/gemma-2-9b-it:free (Google Gemma 9B - clean, direct output)
    // 3rd: openrouter/free (Dynamic free auto-router)
    // 4th: qwen/qwen-2.5-72b-instruct:free (Qwen 72B)
    // 5th: stealth/ox-alpha (Ox Alpha 1M Reasoning Model)
    // 6th: meta-llama/llama-3.1-8b-instruct:free (Fast Llama 3.1 8B)
    const freeModels = [
      'meta-llama/llama-3.3-70b-instruct:free',
      'google/gemma-2-9b-it:free',
      'openrouter/free',
      'qwen/qwen-2.5-72b-instruct:free',
      'stealth/ox-alpha',
      'meta-llama/llama-3.1-8b-instruct:free'
    ];

    for (const model of freeModels) {
      try {
        // Fast 7-second timeout per model so if a model queues, it falls back instantly
        const controller = new AbortController();
        const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 7000);
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        // Optimal token budget
        const tokenBudget = Math.max(1000, Math.round(max * 3));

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
            temperature: 0.6,
            top_p: 0.9,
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

        // Guard against internal meta-planning output from reasoning models
        if (/^(we need to|constraints:|let's aim|let us generate)/i.test(cleaned)) {
          console.warn(`[OpenRouter Warning] Model ${model} outputted internal meta-scratchpad. Skipping to next model.`);
          continue;
        }

        const wordCount = cleaned.split(/\s+/).filter(w => w.length > 0).length;
        
        // Accept passage if it provides a solid practice length (at least 60% of min or 50+ words)
        const acceptableMin = Math.max(50, Math.round(min * 0.6));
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
    
    // If all free models failed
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
  // Strip reasoning/thought tags from reasoning models (e.g., stealth/ox-alpha)
  let cleaned = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  cleaned = cleaned.replace(/<thought>[\s\S]*?<\/thought>/gi, '');
  cleaned = cleaned.replace(/<[^>]+>/g, ''); // Strip any XML/HTML tags
  cleaned = cleaned.replace(/^(here is (an?|the) (typing )?passage:?|sure,? here is:?|certainly:?)\s*/i, '');
  return cleaned.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
};

module.exports = {
  generateText
};