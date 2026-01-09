import { GoogleGenerativeAI } from '@google/generative-ai';

// Get configuration from environment
const apiKey = process.env.IMAGE_API_KEY || process.env.GEMINI_API_KEY;
const modelName = process.env.IMAGE_MODEL || 'imagen-3.0-generate-002';

// Initialize the client
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Generate an image from a text prompt
 * @param {string} prompt - The image generation prompt
 * @returns {Promise<Buffer>} - The generated image as a buffer
 */
export async function generateImage(prompt) {
  if (!genAI) {
    throw new Error('Image generation API key not configured. Please set IMAGE_API_KEY or GEMINI_API_KEY.');
  }

  try {
    // Use the Gemini model with image generation capability
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      generationConfig: {
        responseModalities: ['image', 'text'],
      },
    });

    const result = await model.generateContent(prompt);
    const response = result.response;
    
    // Extract image data from the response
    const parts = response.candidates?.[0]?.content?.parts || [];
    
    for (const part of parts) {
      if (part.inlineData) {
        // Return the image as a buffer
        const imageBuffer = Buffer.from(part.inlineData.data, 'base64');
        return {
          buffer: imageBuffer,
          mimeType: part.inlineData.mimeType || 'image/png',
        };
      }
    }
    
    // If no image was generated, throw an error
    throw new Error('No image was generated. The model may not support image generation or the prompt was rejected.');
    
  } catch (error) {
    console.error('Image generation error:', error);
    
    if (error.message?.includes('API key')) {
      throw new Error('Invalid API key for image generation. Please check your configuration.');
    }
    
    if (error.message?.includes('quota')) {
      throw new Error('API quota exceeded. Please try again later.');
    }
    
    if (error.message?.includes('safety')) {
      throw new Error('The image could not be generated due to safety filters. Please try a different prompt.');
    }

    if (error.message?.includes('not support')) {
      throw error;
    }
    
    throw new Error(`Failed to generate image: ${error.message}`);
  }
}

/**
 * Generate image using a text-to-image specific endpoint
 * Alternative implementation for models that require a different approach
 * @param {string} prompt - The image generation prompt
 * @returns {Promise<Object>} - The generated image data
 */
export async function generateImageAlternative(prompt) {
  const endpoint = process.env.IMAGE_API_ENDPOINT;
  
  if (!endpoint || !apiKey) {
    throw new Error('Image API endpoint or key not configured.');
  }
  
  try {
    const response = await fetch(`${endpoint}/${modelName}:generateImage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: prompt,
        numberOfImages: 1,
        aspectRatio: '1:1',
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.images?.[0]?.bytesBase64Encoded) {
      return {
        buffer: Buffer.from(data.images[0].bytesBase64Encoded, 'base64'),
        mimeType: data.images[0].mimeType || 'image/png',
      };
    }
    
    throw new Error('No image data in response');
  } catch (error) {
    console.error('Alternative image generation error:', error);
    throw error;
  }
}

/**
 * Check if the image generation service is properly configured
 * @returns {boolean}
 */
export function isConfigured() {
  return genAI !== null || (process.env.IMAGE_API_ENDPOINT && apiKey);
}

export default {
  generateImage,
  generateImageAlternative,
  isConfigured,
};
