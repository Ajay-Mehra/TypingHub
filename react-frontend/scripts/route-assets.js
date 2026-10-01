// Make the initial route's CSS and lazy chunks discoverable in HTML. Keep the
// main stylesheet: it is the production fallback when inline styles are blocked.
const safeAsset = value => typeof value === 'string'
  && /^\/static\/(?:css|js)\/[a-zA-Z0-9._-]+\.(?:css|js)$/.test(value);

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
  return html.replace('</head>', () => `${tags.join('')}</head>`);
}

module.exports = { withRouteAssets };
