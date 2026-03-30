# Headlines & Hues

## OpenSpec change
headlines-and-hues

## What it does
Headlines & Hues turns a very simple sketch into a playful AI product with two destinations. The News side gathers recent headlines and distills them into a concise briefing. The Gradient side turns a mood, topic, or headline into a polished gradient palette with a short design rationale.

## Tech stack
- React + Vite frontend
- Node.js + Express backend
- OpenRouter chat completions using a free model from env
- RSS feed ingestion for fresh headlines

## AI integration requirements
- Use OpenRouter env vars only
- Make real model calls in both major user flows
- Return structured JSON for the UI to render readable cards and gradient previews
- Keep the app visually close to the original sketch: title plus two main tiles

## Demo flow
1. Open the home screen and choose News.
2. Generate an AI briefing from recent headlines.
3. Pick a headline or theme and send it to Gradient.
4. Generate a matching AI palette and gradient.
5. Copy the CSS or inspect the color chips.
