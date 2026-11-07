const { inHTMLData } = require('xss-filters');

/**
 * Recreates the request-sanitising middleware of the deprecated `xss-clean`
 * package with identical semantics, byte for byte: every JSON string in
 * req.body / req.query / req.params goes through xss-filters' inHTMLData
 * (encodes "<" and entity-shaped "&", leaves other data untouched), then the
 * whole value is trimmed and parsed back.
 *
 * Two behaviours are load-bearing elsewhere in this codebase and MUST NOT
 * change without also updating their consumers:
 *   1. Blog article HTML survives only because
 *      utils/blogAdmin.js captureRawBlogContent saves the raw body BEFORE this
 *      middleware runs (see the ordering in server.js).
 *   2. blogAdmin.js plainText()/validateBlogInput reverse the "&lt;" encoding
 *      this middleware produces.
 *
 * xss-clean itself is unmaintained (last publish 2018); the encoding logic
 * lives in xss-filters, which has no dependencies of its own, so the wrapper
 * moves in-repo and the dead package drops out of the tree.
 */
const clean = (data) => {
  let isObject = false;
  if (typeof data === 'object') {
    data = JSON.stringify(data);
    isObject = true;
  }

  // xss-clean also trims the serialized form; keep that behaviour.
  data = inHTMLData(data).trim();
  if (isObject) data = JSON.parse(data);

  return data;
};

const inputSanitizer = () => (req, res, next) => {
  if (req.body) req.body = clean(req.body);
  if (req.query) req.query = clean(req.query);
  if (req.params) req.params = clean(req.params);
  next();
};

module.exports = { inputSanitizer, clean };
