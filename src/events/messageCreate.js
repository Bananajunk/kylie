import { generateChatResponse, isConfigured } from '../services/gemini.js';
import { generateImage, isConfigured as isImageConfigured } from '../services/imageGen.js';
import { AttachmentBuilder } from 'discord.js';

export const name = 'messageCreate';
export const once = false;

// Simple cache for conversation context (per channel)
const conversationCache = new Map();
const MAX_HISTORY = 10;

/**
 * Get recent conversation history for a channel
 */
function getConversationHistory(channelId) {
  return conversationCache.get(channelId) || [];
}

/**
 * Add a message to conversation history
 */
function addToHistory(channelId, content, isBot) {
  const history = getConversationHistory(channelId);
  history.push({ content, isBot, timestamp: Date.now() });
  
  // Keep only the last N messages
  while (history.length > MAX_HISTORY) {
    history.shift();
  }
  
  conversationCache.set(channelId, history);
}

/**
 * Check if message is asking for image generation
 */
function isImageRequest(content) {
  const imageKeywords = [
    'generate an image',
    'create an image',
    'make an image',
    'draw',
    'generate a picture',
    'create a picture',
    'make a picture',
    'generate art',
    'create art',
  ];
  
  const lowerContent = content.toLowerCase();
  return imageKeywords.some(keyword => lowerContent.includes(keyword));
}

/**
 * Extract image prompt from message
 */
function extractImagePrompt(content) {
  // Remove the bot mention and common prefixes
  let prompt = content
    .replace(/<@!?\d+>/g, '') // Remove mentions
    .replace(/^(please\s+)?(can you\s+)?(generate|create|make|draw)\s+(an?\s+)?(image|picture|art)\s+(of\s+)?/i, '')
    .trim();
  
  return prompt || content.replace(/<@!?\d+>/g, '').trim();
}

export async function execute(message) {
  // Ignore bot messages
  if (message.author.bot) return;
  
  // Check if the bot is mentioned
  const botMentioned = message.mentions.has(message.client.user);
  
  if (!botMentioned) return;
  
  // Get the message content without the mention
  const content = message.content
    .replace(/<@!?\d+>/g, '')
    .trim();
  
  // If empty message (just a mention), provide help
  if (!content) {
    await message.reply({
      content: `Hey ${message.author.username}! 👋 I'm Kylie, your AI assistant.\n\n` +
        `**How to use me:**\n` +
        `• Mention me with a question: \`@Kylie what is...?\`\n` +
        `• Ask me to generate images: \`@Kylie generate an image of a sunset\`\n` +
        `• Or use the \`/generate\` command for images\n\n` +
        `What can I help you with?`,
    });
    return;
  }
  
  // Show typing indicator
  await message.channel.sendTyping();
  
  try {
    // Check if this is an image generation request
    if (isImageRequest(content)) {
      if (!isImageConfigured()) {
        await message.reply({
          content: '❌ Image generation is not configured. Please set up the IMAGE_API_KEY environment variable.',
        });
        return;
      }
      
      const prompt = extractImagePrompt(content);
      
      await message.reply({
        content: `🎨 Generating image for: "${prompt}"...\nThis may take a moment.`,
      });
      
      try {
        const imageData = await generateImage(prompt);
        
        const attachment = new AttachmentBuilder(imageData.buffer, {
          name: 'generated-image.png',
          description: prompt,
        });
        
        await message.channel.send({
          content: `✨ Here's your image, ${message.author.username}!`,
          files: [attachment],
        });
      } catch (imageError) {
        await message.channel.send({
          content: `❌ ${imageError.message}`,
        });
      }
      return;
    }
    
    // Regular chat response
    if (!isConfigured()) {
      await message.reply({
        content: '❌ Chat is not configured. Please set up the GEMINI_API_KEY environment variable.',
      });
      return;
    }
    
    // Get conversation history for context
    const history = getConversationHistory(message.channel.id);
    
    // Generate response
    const response = await generateChatResponse(content, history);
    
    // Add to history
    addToHistory(message.channel.id, content, false);
    addToHistory(message.channel.id, response, true);
    
    // Send the response
    await message.reply({
      content: response,
      allowedMentions: { repliedUser: true },
    });
    
  } catch (error) {
    console.error('Error handling message:', error);
    
    await message.reply({
      content: `❌ Sorry, I encountered an error: ${error.message}`,
    });
  }
}
