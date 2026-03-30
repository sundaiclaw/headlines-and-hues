import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import Parser from 'rss-parser';
import { z } from 'zod';
import { generateGradientConcept, generateNewsBriefing } from './openrouter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const parser = new Parser();
const app = express();
const port = Number(process.env.PORT || 8787);

const gradientSchema = z.object({
  prompt: z.string().trim().min(8, 'Add a more descriptive prompt for the gradient.'),
});

app.use(express.json({ limit: '1mb' }));
app.use(express.static(distDir));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function fetchHeadlines() {
  const feed = await parser.parseURL('https://feeds.bbci.co.uk/news/world/rss.xml');
  return (feed.items || []).slice(0, 6).map((item, index) => ({
    id: index + 1,
    title: item.title?.trim() || 'Untitled headline',
    source: feed.title || 'BBC News',
    link: item.link || 'https://www.bbc.com/news',
    isoDate: item.isoDate || null,
  }));
}

app.post('/api/news-briefing', async (_req, res) => {
  try {
    const headlines = await fetchHeadlines();
    const ai = await generateNewsBriefing(headlines);
    res.json({
      headlines,
      briefing: ai.result,
      model: ai.model,
    });
  } catch (error) {
    res.status(error.status || 500).json({
      error: error.message || 'Could not generate the news briefing.',
      code: error.code || 'unknown_error',
    });
  }
});

app.post('/api/gradient', async (req, res) => {
  const parsed = gradientSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid prompt.' });
  }

  try {
    const ai = await generateGradientConcept(parsed.data.prompt);
    res.json(ai);
  } catch (error) {
    res.status(error.status || 500).json({
      error: error.message || 'Could not generate the gradient.',
      code: error.code || 'unknown_error',
    });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Headlines & Hues listening on ${port}`);
});
