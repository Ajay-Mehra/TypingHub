// OpenRouter API Configuration
// NOTE: All AI calls must go through the backend proxy at /api/ai/
// Never put API keys in REACT_APP_ variables — they are bundled into the JS bundle
export const AI_CONFIG = {
  // API Endpoints — proxy through backend only
  BASE_URL: 'https://openrouter.ai/api/v1',

  // Required headers (key is injected server-side — never client-side)
  HEADERS: {
    'Content-Type': 'application/json',
    'HTTP-Referer': process.env.REACT_APP_DOMAIN
      ? `${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_DOMAIN}`
      : 'http://localhost:3000',
    'X-Title': 'TypingHub'
  },
  
  // Model Configuration - Using exact OpenRouter model names
  MODELS: [
    'stealth/ox-alpha',                      // 1st Priority (Ox Alpha: 1M context, free preview)
    'openrouter/free',                       // 2nd Priority (OpenRouter Free Auto-Router)
    'meta-llama/llama-3.3-70b-instruct:free',// Flagship 70B free model
    'deepseek/deepseek-r1:free',             // DeepSeek reasoning free model
    'qwen/qwen-2.5-72b-instruct:free',       // Qwen 2.5 72B free model
    'google/gemma-2-9b-it:free'              // Google Gemma free model
  ],
  
  MODEL: 'stealth/ox-alpha', // Default model
  
  // Generation Parameters
  DEFAULT_PARAMS: {
    max_tokens: 500,
    temperature: 0.7,
    top_p: 0.9,
    frequency_penalty: 0,
    presence_penalty: 0
  },
  
  // Topic-specific prompts for government exams
  TOPIC_PROMPTS: {
    general: {
      short: "The importance of education in modern society",
      medium: "Education is the cornerstone of human development and societal progress",
      long: "Education represents the most powerful tool for human development and societal transformation"
    },
    ssc: {
      short: "The Staff Selection Commission conducts various examinations",
      medium: "The Staff Selection Commission (SSC) plays a crucial role in India's government recruitment process",
      long: "The Staff Selection Commission (SSC) stands as a cornerstone of India's government recruitment system"
    },
    banking: {
      short: "Banking sector reforms have transformed India's financial landscape",
      medium: "India's banking sector has undergone remarkable transformation through comprehensive reforms",
      long: "India's banking sector has experienced unprecedented transformation through strategic reforms"
    },
    railway: {
      short: "Indian Railways modernization has improved connectivity across the nation",
      medium: "Indian Railways has been undergoing significant modernization to enhance passenger services",
      long: "Indian Railways represents one of the largest railway networks in the world"
    },
    police: {
      short: "Police reforms are essential for maintaining law and order",
      medium: "Modern policing requires comprehensive reforms to address contemporary challenges",
      long: "The Indian police force plays a vital role in maintaining internal security"
    },
    court: {
      short: "Court assistants support the judicial system efficiently",
      medium: "The role of court assistants is crucial in the administration of justice",
      long: "Court assistants play an integral role in the functioning of the judicial system"
    },
    technology: {
      short: "Technology has revolutionized various sectors in India",
      medium: "Digital transformation has become essential for government services",
      long: "The integration of technology in governance has improved service delivery"
    },
    'current-affairs': {
      short: "Current affairs play a crucial role in competitive examinations",
      medium: "Staying updated with current affairs is essential for government job aspirants",
      long: "Current affairs knowledge is fundamental for success in competitive examinations"
    }
  }
};

// Helper functions
export const getMaxLength = (length: string) => {
  switch (length) {
    case '100-150': return 150;
    case '150-200': return 200;
    case '200-250': return 250;
    case '250-300': return 300;
    case '300-350': return 350;
    case '350-400': return 400;
    case '400-450': return 450;
    default: return 200;
  }
};

export const cleanGeneratedText = (text: string) => {
  // Remove any potential HTML tags
  let cleanedText = text.replace(/<[^>]*>/g, '');
  
  // Remove multiple spaces and newlines
  cleanedText = cleanedText.replace(/\s+/g, ' ');
  
  // Ensure proper sentence structure
  if (!cleanedText.endsWith('.') && !cleanedText.endsWith('!') && !cleanedText.endsWith('?')) {
    cleanedText += '.';
  }
  
  return cleanedText.trim();
}; 