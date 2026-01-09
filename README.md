# Kylie - AI Discord Bot

A Discord bot powered by Google's Gemini AI that responds to mentions and generates images.

## Features

- 🤖 **AI Chat**: Mention @Kylie to have a conversation powered by Gemini
- 🎨 **Image Generation**: Generate images using `/generate` command or by asking Kylie
- 💬 **Context Awareness**: Maintains conversation history per channel
- ⚡ **Easy Deployment**: Ready for Railway, Render, or any Node.js host

## Quick Start

### 1. Create Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and name it "Kylie"
3. Go to **Bot** section:
   - Click "Add Bot"
   - Copy the **Token** (you'll need this)
   - Enable **Message Content Intent** under Privileged Gateway Intents
4. Go to **OAuth2 > URL Generator**:
   - Select scopes: `bot`, `applications.commands`
   - Select bot permissions: `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`, `Use Slash Commands`
   - Copy the generated URL and open it to invite the bot to your server
5. Go to **General Information** and copy the **Application ID** (Client ID)

### 2. Get API Keys

#### Gemini API (for chat)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create an API key
3. Note down the key for configuration

#### Image Generation API
- Use the same Gemini API key if your model supports image generation
- Or configure a separate key for your image generation service

### 3. Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/kylie.git
cd kylie

# Install dependencies
npm install

# Create .env file from example
cp env.example .env

# Edit .env with your tokens
nano .env  # or use your preferred editor

# Deploy slash commands (run once)
npm run deploy-commands

# Start the bot
npm start

# Or for development with auto-reload
npm run dev
```

### 4. Environment Variables

Create a `.env` file with the following:

```env
# Required
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_application_id
GEMINI_API_KEY=your_gemini_api_key

# Optional - customize models
GEMINI_MODEL=gemini-3-pro
IMAGE_MODEL=nano-banana-pro
IMAGE_API_KEY=your_image_api_key  # If different from GEMINI_API_KEY
```

## Deployment

### Railway (Recommended)

1. Push your code to GitHub
2. Go to [Railway](https://railway.app)
3. Click "New Project" > "Deploy from GitHub repo"
4. Select your repository
5. Add environment variables in Railway dashboard:
   - `DISCORD_TOKEN`
   - `DISCORD_CLIENT_ID`
   - `GEMINI_API_KEY`
   - (and any other optional variables)
6. Railway will auto-deploy on every push to main

### Render

1. Push your code to GitHub
2. Go to [Render](https://render.com)
3. Create a new "Background Worker"
4. Connect your GitHub repo
5. Set build command: `npm install`
6. Set start command: `npm start`
7. Add environment variables
8. Deploy

### Other Platforms

The bot works on any platform that supports Node.js 20+:
- Fly.io
- Heroku
- DigitalOcean App Platform
- Self-hosted VPS

## Usage

### Chat with Kylie
Simply mention the bot in any channel:
```
@Kylie What is the capital of France?
@Kylie Can you explain quantum computing?
```

### Generate Images
Use the slash command:
```
/generate prompt:a beautiful sunset over mountains
/generate prompt:a cyberpunk city style:Digital Art
```

Or ask Kylie directly:
```
@Kylie generate an image of a cat wearing a top hat
@Kylie draw a fantasy castle in the clouds
```

## Project Structure

```
kylie/
├── src/
│   ├── index.js              # Bot entry point
│   ├── deploy-commands.js    # Slash command deployment
│   ├── commands/
│   │   └── generate.js       # /generate command
│   ├── events/
│   │   ├── ready.js          # Bot ready handler
│   │   └── messageCreate.js  # Message handler
│   └── services/
│       ├── gemini.js         # Gemini API integration
│       └── imageGen.js       # Image generation service
├── .gitignore
├── env.example
├── package.json
├── railway.json
└── README.md
```

## Troubleshooting

### Bot not responding to mentions
- Ensure "Message Content Intent" is enabled in Discord Developer Portal
- Check that the bot has permission to read and send messages in the channel

### Slash commands not showing
- Run `npm run deploy-commands` to register commands
- Global commands can take up to an hour to propagate
- Try restarting Discord

### API errors
- Verify your API keys are correct
- Check if you've exceeded API quotas
- Ensure the model names are valid for your API keys

## License

MIT License - feel free to use and modify!
