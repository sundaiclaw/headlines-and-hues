# Headlines & Hues

Headlines & Hues turns a simple two-tile sketch into a playful AI product: one side creates a daily news briefing from live headlines, and the other side turns a topic into a mood-rich gradient palette.

## What it does

- mirrors the original sketch with a title area and two large entry tiles
- fetches recent headlines from a public BBC World RSS feed
- uses a real OpenRouter free model to create a structured daily briefing
- lets you send a headline or topic into a gradient generator
- returns a visual gradient preview, four named colors, and copyable CSS

## How to Run (from zero)

### Prerequisites

- Node.js 22+
- an OpenRouter API key
- a free OpenRouter model

### Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/sundaiclaw/headlines-and-hues.git
   ```
2. Enter the app directory:
   ```bash
   cd headlines-and-hues/app
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create an env file:
   ```bash
   cp .env.example .env
   ```
5. Set the env vars in `.env`:
   ```bash
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_MODEL=arcee-ai/trinity-large-preview:free
   OPENROUTER_API_KEY=your_key_here
   PORT=8787
   ```
6. Start the app:
   ```bash
   npm run dev
   ```
7. Open the local URL:
   ```
   http://localhost:5173
   ```

## Limitations

- The News view depends on the RSS source being available and reasonably fresh.
- Free models can vary in tone and consistency, so results may shift between runs.
- The app currently uses a single news source rather than a multi-source media blend.
- Gradients are optimized for inspiration and UI styling, not professional color-management workflows.

## Stack

- React + Vite
- Express
- RSS Parser
- OpenRouter
- Google Cloud Run
- OpenSpec + Fabro scaffold

## Demo

- Live app: https://headlines-and-hues-859414203684.us-central1.run.app
- GitHub: https://github.com/sundaiclaw/headlines-and-hues

Build on Sundai Club on March 30, 2026  
Sundai Project: https://www.sundai.club/projects/9bfb91ee-ddd5-4ffc-a9ee-ca1eeecd5f17
