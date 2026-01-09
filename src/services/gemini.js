import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini client
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

// Get the model name from environment or use default
const modelName = process.env.GEMINI_MODEL || 'gemini-pro';

// System prompt for Kylie's personality
const SYSTEM_PROMPT = `You are Kylie, a friendly and helpful AI assistant in a Discord server. 
You're knowledgeable, witty, and always ready to help. Keep your responses concise and 
Discord-friendly (under 2000 characters). Use markdown formatting when appropriate.
If someone asks you to generate an image, let them know they can use the /generate command.`;

/**
 * Generate a chat response using Gemini
 * @param {string} userMessage - The user's message
 * @param {Array} conversationHistory - Previous messages for context (optional)
 * @returns {Promise<string>} - The AI response
 */
export async function generateChatResponse(userMessage, conversationHistory = []) {
  if (!genAI) {
    throw new Error('Gemini API key not configured. Please set GEMINI_API_KEY environment variable.');
  }

  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    
    // Build the conversation with system prompt
    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: `System instruction: ${SYSTEM_PROMPT}` }],
        },
        {
          role: 'model',
          parts: [{ text: 'Understood! I\'m Kylie, ready to help out in Discord. What can I do for you?' }],
        },
        ...conversationHistory.map(msg => ({
          role: msg.isBot ? 'model' : 'user',
          parts: [{ text: msg.content }],
        })),
      ],
    });

    const result = await chat.sendMessage(userMessage);
    const response = result.response.text();
    
    // Ensure response fits Discord's limit
    if (response.length > 2000) {
      return response.substring(0, 1997) + '...';
    }
    
    return response;
  } catch (error) {
    console.error('Gemini API error:', error);
    
    if (error.message?.includes('API key')) {
      throw new Error('Invalid Gemini API key. Please check your configuration.');
    }
    
    if (error.message?.includes('quota')) {
      throw new Error('API quota exceeded. Please try again later.');
    }
    
    throw new Error('Failed to generate response. Please try again.');
  }
}

/**
 * Check if the Gemini service is properly configured
 * @returns {boolean}
 */
export function isConfigured() {
  return genAI !== null;
}

export default {
  generateChatResponse,
  isConfigured,
};
