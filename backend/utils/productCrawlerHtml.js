// Render only public catalog fields; use the same record as the React page.
// This HTML is served to every visitor, then replaced by the interactive UI.
const escapeHtml = value => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const applyProductSnapshot = (html, product) => {
  const emptyRoot = /<div id="root"><\/div>/;
  if (!html || !product?.slug || !product.title || !emptyRoot.test(html)) return html;
  const title = escapeHtml(product.title);
  const description = escapeHtml(product.description || '');
  const features = Array.isArray(product.features) ? product.features.filter(item => typeof item === 'string' && item.trim()) : [];
  const specs = Object.entries(product.specs || {}).filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value));
  const price = typeof product.discountedPrice === 'number' && Number.isFinite(product.discountedPrice) && product.discountedPrice >= 0
    ? `<p>Listed price: ${escapeHtml(product.currency || 'INR')} ${product.discountedPrice.toFixed(2)}</p>` : '';
  const markup = `<main class="main-content"><article><h1>${title}</h1>`
    + (description ? `<p>${description}</p>` : '') + price
    + (features.length ? `<h2>Features</h2><ul>${features.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '')
    + (specs.length ? `<h2>Specifications</h2><dl>${specs.map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl>` : '')
    + '<p><a href="/typegear">Browse typing equipment</a></p></article></main>';
  const url = `https://typinghub.in/products/${product.slug}`;
  let result = html.replace(/<title>.*?<\/title>/i, () => `<title>${title} - TypeGear | TypingHub</title>`);
  for (const [attribute, name, value] of [
    ['name', 'description', product.description || product.title],
    ['property', 'og:title', product.title], ['property', 'og:description', product.description || product.title],
    ['property', 'og:url', url], ['name', 'twitter:title', product.title],
    ['name', 'twitter:description', product.description || product.title],
    // Thin partner listings stay out of the index until they have original copy.
    ['name', 'robots', 'noindex, follow']
  ]) {
    const tag = `<meta data-rh="true" ${attribute}="${name}" content="${escapeHtml(value)}">`;
    const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name}")[^>]*>`, 'i');
    result = pattern.test(result) ? result.replace(pattern, () => tag) : result.replace('</head>', () => `${tag}</head>`);
  }
  return result.replace(emptyRoot, () => `<div id="root" data-prerendered="products/${escapeHtml(product.slug)}">${markup}</div>`);
};

module.exports = { applyProductSnapshot };
