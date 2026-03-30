## Context
The design input is a hand-drawn wireframe: a title at the top and two large tiles labeled 1 and 2, annotated as News and Gradient. The shipped product should respect that layout instead of overcomplicating it.

## Goals
- Keep the home page visually faithful to the sketch
- Make each tile lead to a real, demoable AI experience
- Use live or recent headline data for the News experience
- Produce attractive, reusable gradient output in the Gradient experience

## Non-Goals
- Full account systems or saved project libraries
- Deep newsroom tooling or social feeds
- Professional-grade design export workflows

## Decisions
- Use React + Vite for a quick, polished frontend
- Use Express for API endpoints and Cloud Run deployment
- Fetch top headlines from a public RSS feed on the server
- Use a real OpenRouter free model for both briefing and gradient generation
- Render the AI outputs as cards, markdown, and gradient previews instead of raw JSON

## Risks / Trade-offs
- RSS sources can change formatting or rate-limit, so the server should degrade gracefully
- Free LLM models can be inconsistent, so prompts must request tightly-structured JSON
- The sketch is intentionally sparse, so product decisions need to stay minimal and aligned with the original layout
