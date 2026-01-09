import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { generateImage, isConfigured } from '../services/imageGen.js';

export const data = new SlashCommandBuilder()
  .setName('generate')
  .setDescription('Generate an image from a text prompt')
  .addStringOption(option =>
    option
      .setName('prompt')
      .setDescription('Describe the image you want to generate')
      .setRequired(true)
      .setMaxLength(1000)
  )
  .addStringOption(option =>
    option
      .setName('style')
      .setDescription('Optional style modifier')
      .setRequired(false)
      .addChoices(
        { name: 'Realistic', value: 'realistic photo' },
        { name: 'Artistic', value: 'artistic painting' },
        { name: 'Digital Art', value: 'digital art' },
        { name: 'Anime', value: 'anime style' },
        { name: 'Sketch', value: 'pencil sketch' },
        { name: 'Watercolor', value: 'watercolor painting' },
      )
  );

export async function execute(interaction) {
  // Check if image generation is configured
  if (!isConfigured()) {
    await interaction.reply({
      content: '❌ Image generation is not configured. The bot administrator needs to set up the IMAGE_API_KEY.',
      ephemeral: true,
    });
    return;
  }

  const prompt = interaction.options.getString('prompt');
  const style = interaction.options.getString('style');
  
  // Build the full prompt with style if provided
  const fullPrompt = style ? `${prompt}, ${style}` : prompt;
  
  // Defer the reply since image generation takes time
  await interaction.deferReply();
  
  try {
    // Generate the image
    const imageData = await generateImage(fullPrompt);
    
    // Create attachment
    const attachment = new AttachmentBuilder(imageData.buffer, {
      name: 'generated-image.png',
      description: prompt,
    });
    
    // Send the image
    await interaction.editReply({
      content: `🎨 **Generated image for:** ${prompt}${style ? `\n*Style: ${style}*` : ''}`,
      files: [attachment],
    });
    
  } catch (error) {
    console.error('Image generation error:', error);
    
    await interaction.editReply({
      content: `❌ Failed to generate image: ${error.message}\n\nPlease try a different prompt or try again later.`,
    });
  }
}
