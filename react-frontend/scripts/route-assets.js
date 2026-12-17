// Make the initial route's CSS and lazy chunks discoverable in HTML. Keep the
// main stylesheet: it is the production fallback when inline styles are blocked.
const safeAsset = value => typeof value === 'string'
  && /^\/static\/(?:css|js)\/[a-zA-Z0-9._-]+\.(?:css|js)$/.test(value);
// A test page's free passage list, as useTypingTest requests it. The fetch
// waits for the bundle; this hint starts it with the HTML (the passage is the
// LCP element on test pages). crossorigin matches fetch()'s default
// credentials mode, so the browser reuses the preloaded response.
const safePassageFetch = value => typeof value === 'string'
  && /^\/api\/passages\/test\/[A-Za-z0-9%._~-]+$/.test(value);

function withRouteAssets(html, assets) {
  const tags = [];
  for (const href of new Set(assets.styles || [])) {
    if (safeAsset(href) && href.endsWith('.css') && !html.includes(`href="${href}"`)) {
      tags.push(`<link rel="stylesheet" href="${href}" data-route-asset>`);
    }
  }
  for (const href of new Set(assets.scripts || [])) {
    if (safeAsset(href) && href.endsWith('.js') && !html.includes(`src="${href}"`) && !html.includes(`href="${href}"`)) {
      tags.push(`<link rel="preload" as="script" href="${href}" data-route-asset>`);
    }
  }
  for (const href of new Set(assets.fetches || [])) {
    if (safePassageFetch(href) && !html.includes(`href="${href}"`)) {
      tags.push(`<link rel="preload" as="fetch" href="${href}" crossorigin="anonymous" data-route-asset>`);
    }
  }
  return html.replace('</head>', () => `${tags.join('')}</head>`);
}

// These pages already contain their full visible HTML and external CSS. Let
// that content paint before evaluating the main React bundle, as Home does.
// The bounded fallback also starts the app in hidden/background tabs.
function deferSnapshotMain(html) {
  const script = html.match(/<script defer(?:="defer")? src="(\/static\/js\/main\.[^"]+\.js)"><\/script>/);
  if (!script || !safeAsset(script[1]) || !html.includes('</body>')) return html;
  const loader = `<script data-snapshot-runtime>!function(){var d=!1;function g(){if(d)return;d=!0;var s=document.createElement("script");s.src=${JSON.stringify(script[1])};document.head.appendChild(s)}window.thAfterPaint?window.thAfterPaint(g):window.requestAnimationFrame&&requestAnimationFrame(function(){setTimeout(g,0)});setTimeout(g,1500)}()</script>`;
  return html.replace(script[0], '').replace('</body>', () => `${loader}</body>`);
}

// Only the initial HTML is compacted. React builds its own word nodes for
// highlighting and scrolling. Keep the opening 320 words intact so the
// visible lines in the 225px pane wrap the same before and after React.
// Below them, only unwrap simple English tokens. Preserve Hindi markup
// and words with internal break opportunities (dates, hyphens and URLs).
function compactPassageMarkup(html) {
  return html.replace(/<p(\s[^>]*\bclass="[^"]*\bsample-text\b[^"]*"[^>]*)>([\s\S]*?)<\/p>/g,
    (_, attrs, content) => {
      let text = content.replace(/<span class="passage-char(?: [^"]*)?">([\s\S]*?)<\/span>/g, '$1');
      if (attrs.trim() === 'class="sample-text"') {
        let words = 0;
        text = text.replace(/<span class="word">([^<]*)<\/span>/g, (markup, word) =>
          ++words > 320 && /^[A-Za-z0-9]+[.,!?:;]?$/.test(word) ? word : markup);
      }
      return `<p${attrs}>${text}</p>`;
    });
}

// A failed anonymous API fetch must not turn a visible built-in passage into
// an empty React startup. Reuse only the text already rendered on this public
// route. Explicit access denials, courses and personal input never fall back.
function withVisiblePassageFallback(route, categories, visiblePassage, deniedCategories = []) {
  if (route.startsWith('courses/') || route === 'custom-typing-test') return [];
  if (!categories.length || typeof visiblePassage !== 'string' || !visiblePassage.trim()) return categories;
  const primary = categories[0];
  if (!primary || primary.passages.length || deniedCategories.includes(primary.category) || /course|level[\s-]*\d/i.test(primary.category)) return categories;
  return [{ ...primary, passages: [{ title: 'Practice Passage', content: visiblePassage.trim() }] }, ...categories.slice(1)];
}

// Match the request-time normal-practice HTML: just one starting reference per
// supported language. The full public bank still loads asynchronously and the
// prerendered paragraph library remains intact. Keep the visible reference.
function minimalPracticeRows(rows, languages, visiblePassage = '') {
  const languageOf = row => row.language || (/\p{Script=Devanagari}/u.test(row.content || '') ? 'hindi' : 'english');
  return languages.flatMap(language => {
    const own = rows.filter(row => row && typeof row.content === 'string' && row.content.trim() && languageOf(row) === language);
    const visible = own.find(row => row.content === visiblePassage);
    const first = visible || own.slice().sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), language === 'hindi' ? 'hi' : undefined, { numeric: true }))[0];
    return first ? [first] : [];
  });
}

module.exports = { withRouteAssets, deferSnapshotMain, compactPassageMarkup, withVisiblePassageFallback, minimalPracticeRows };
