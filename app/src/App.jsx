import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';

const initialGradient = {
  title: '',
  description: '',
  colors: [],
  gradientCss: '',
  rationale: '',
  headlineHook: '',
};

function App() {
  const [screen, setScreen] = useState(window.location.hash.replace('#/', '') || 'home');
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsError, setNewsError] = useState('');
  const [newsData, setNewsData] = useState(null);
  const [gradientLoading, setGradientLoading] = useState(false);
  const [gradientError, setGradientError] = useState('');
  const [gradientInput, setGradientInput] = useState('Turn today’s biggest climate story into a cinematic dusk gradient.');
  const [gradientData, setGradientData] = useState(initialGradient);

  useEffect(() => {
    const sync = () => setScreen(window.location.hash.replace('#/', '') || 'home');
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const headlineOptions = useMemo(() => newsData?.headlines || [], [newsData]);

  function go(next) {
    window.location.hash = next === 'home' ? '' : `/${next}`;
    setScreen(next);
  }

  async function generateNewsBriefing() {
    setNewsLoading(true);
    setNewsError('');

    try {
      const response = await fetch('/api/news-briefing', { method: 'POST' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not generate the briefing.');
      setNewsData(payload);
      if (!gradientInput || gradientInput.includes('climate story')) {
        setGradientInput(payload.briefing.topSignals?.[0]?.topic || payload.headlines?.[0]?.title || gradientInput);
      }
    } catch (error) {
      setNewsError(error.message || 'Unexpected error.');
    } finally {
      setNewsLoading(false);
    }
  }

  async function generateGradient(event) {
    event?.preventDefault();
    setGradientLoading(true);
    setGradientError('');

    try {
      const response = await fetch('/api/gradient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: gradientInput }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not generate the gradient.');
      setGradientData(payload.result);
      if (screen !== 'gradient') go('gradient');
    } catch (error) {
      setGradientError(error.message || 'Unexpected error.');
    } finally {
      setGradientLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="hero-card top-card">
        <div>
          <span className="eyebrow">Built from a two-tile sketch</span>
          <h1>Headlines &amp; Hues</h1>
          <p>
            A tiny AI app with exactly two doors: one turns live headlines into a fast briefing,
            the other turns a topic into a mood-rich gradient palette.
          </p>
        </div>
        <nav className="tab-row">
          <button className={screen === 'home' ? 'nav-pill active' : 'nav-pill'} onClick={() => go('home')}>Home</button>
          <button className={screen === 'news' ? 'nav-pill active' : 'nav-pill'} onClick={() => go('news')}>News</button>
          <button className={screen === 'gradient' ? 'nav-pill active' : 'nav-pill'} onClick={() => go('gradient')}>Gradient</button>
        </nav>
      </header>

      {screen === 'home' ? (
        <main className="home-grid">
          <button className="feature-tile" onClick={() => go('news')}>
            <span className="tile-number">1</span>
            <strong>News</strong>
            <p>Generate an AI daily briefing from recent headlines and spot what matters fastest.</p>
          </button>
          <button className="feature-tile hue" onClick={() => go('gradient')}>
            <span className="tile-number">2</span>
            <strong>Gradient</strong>
            <p>Turn a mood, headline, or theme into a palette, gradient CSS, and visual direction.</p>
          </button>
        </main>
      ) : null}

      {screen === 'news' ? (
        <main className="content-grid">
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>AI News Briefing</h2>
                <p className="muted">Pulls a fresh set of headlines and distills them into themes, urgency, and next reads.</p>
              </div>
              <button onClick={generateNewsBriefing} disabled={newsLoading}>{newsLoading ? 'Briefing…' : 'Refresh briefing'}</button>
            </div>
            {newsError ? <div className="error-box">{newsError}</div> : null}
            {!newsData ? <div className="empty-state">No briefing yet. Run the AI pass to load live headlines.</div> : null}
            {newsData ? (
              <div className="results-stack">
                <article className="summary-card">
                  <h3>{newsData.briefing.heading}</h3>
                  <p>{newsData.briefing.summary}</p>
                </article>
                <div className="cards-grid two-up">
                  <article className="panel mini-panel">
                    <h3>Top signals</h3>
                    <ul className="result-list">
                      {newsData.briefing.topSignals.map((signal, index) => (
                        <li key={index}>
                          <strong>{signal.topic}</strong>
                          <p>{signal.whyItMatters}</p>
                          <small><b>Watch next:</b> {signal.whatToWatch}</small>
                        </li>
                      ))}
                    </ul>
                  </article>
                  <article className="panel mini-panel">
                    <h3>Notable headlines</h3>
                    <ul className="result-list compact-list">
                      {newsData.headlines.map((headline, index) => (
                        <li key={index}>
                          <strong>{headline.title}</strong>
                          <small>{headline.source}</small>
                          <div className="inline-actions">
                            <a href={headline.link} target="_blank" rel="noreferrer">Open source</a>
                            <button className="ghost small" onClick={() => { setGradientInput(headline.title); go('gradient'); }}>Send to Gradient</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
                <article className="panel markdown-panel">
                  <div className="section-head">
                    <h3>Readable briefing</h3>
                    <button className="ghost small" onClick={() => { setGradientInput(newsData.briefing.topSignals?.[0]?.topic || 'Breaking global markets'); go('gradient'); }}>Turn top signal into gradient</button>
                  </div>
                  <div className="markdown-body">
                    <ReactMarkdown>{newsData.briefing.markdownBriefing}</ReactMarkdown>
                  </div>
                </article>
              </div>
            ) : null}
          </section>

          <section className="panel side-panel">
            <div className="section-head"><h2>Quick handoff</h2></div>
            <p className="muted">Use one of the fetched headlines as the seed for a matching gradient.</p>
            <form className="stack-form" onSubmit={generateGradient}>
              <label>
                <span>Prompt or headline</span>
                <textarea rows={10} value={gradientInput} onChange={(event) => setGradientInput(event.target.value)} placeholder="Paste a headline, topic, or feeling…" />
              </label>
              <button type="submit" disabled={gradientLoading}>{gradientLoading ? 'Generating…' : 'Generate gradient from this'}</button>
            </form>
            {headlineOptions.length ? (
              <div className="chip-wrap">
                {headlineOptions.slice(0, 4).map((headline, index) => (
                  <button key={index} className="ghost chip" onClick={() => setGradientInput(headline.title)}>{headline.title}</button>
                ))}
              </div>
            ) : null}
            {gradientError ? <div className="error-box">{gradientError}</div> : null}
          </section>
        </main>
      ) : null}

      {screen === 'gradient' ? (
        <main className="content-grid gradient-layout">
          <section className="panel">
            <div className="section-head">
              <div>
                <h2>AI Gradient Studio</h2>
                <p className="muted">Describe a feeling, topic, or headline and get a palette plus ready-to-use CSS.</p>
              </div>
            </div>
            <form className="stack-form" onSubmit={generateGradient}>
              <label>
                <span>What should the gradient feel like?</span>
                <textarea rows={8} value={gradientInput} onChange={(event) => setGradientInput(event.target.value)} placeholder="Example: hopeful biotech breakthrough at sunrise" />
              </label>
              <div className="form-actions left">
                <button type="submit" disabled={gradientLoading}>{gradientLoading ? 'Generating…' : 'Generate gradient'}</button>
                <button type="button" className="ghost" onClick={() => setGradientInput(newsData?.headlines?.[0]?.title || 'Midnight launch energy with neon optimism')}>Load a headline seed</button>
              </div>
            </form>
            {gradientError ? <div className="error-box">{gradientError}</div> : null}
          </section>

          <section className="panel results-panel">
            {!gradientData.gradientCss ? (
              <div className="empty-state">No gradient yet. Generate one from a prompt or send a headline over from the News screen.</div>
            ) : (
              <div className="results-stack">
                <article className="summary-card">
                  <h3>{gradientData.title}</h3>
                  <p>{gradientData.description}</p>
                </article>
                <div className="gradient-preview" style={{ background: gradientData.gradientCss }} />
                <div className="cards-grid two-up">
                  <article className="panel mini-panel">
                    <h3>Palette</h3>
                    <div className="palette-grid">
                      {gradientData.colors.map((color) => (
                        <div className="color-chip" key={color.hex}>
                          <div className="swatch" style={{ background: color.hex }} />
                          <strong>{color.name}</strong>
                          <small>{color.hex}</small>
                        </div>
                      ))}
                    </div>
                  </article>
                  <article className="panel mini-panel">
                    <h3>Rationale</h3>
                    <p>{gradientData.rationale}</p>
                    <small><b>Headline hook:</b> {gradientData.headlineHook}</small>
                  </article>
                </div>
                <article className="panel code-panel">
                  <div className="section-head">
                    <h3>Gradient CSS</h3>
                    <button className="ghost small" onClick={() => navigator.clipboard.writeText(gradientData.gradientCss)}>Copy CSS</button>
                  </div>
                  <pre>{gradientData.gradientCss}</pre>
                </article>
              </div>
            )}
          </section>
        </main>
      ) : null}
    </div>
  );
}

export default App;
