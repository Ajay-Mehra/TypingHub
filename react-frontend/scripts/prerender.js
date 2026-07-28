const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PORT = 9999;
const buildDir = path.join(__dirname, '../build');
const publicDir = path.join(__dirname, '../public');

// Helper to fetch JSON from API
function fetchFromAPI(endpoint) {
  return new Promise((resolve) => {
    http.get(`http://localhost:9501${endpoint}`, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', (err) => {
      console.log(`⚠️ API Fetch Error for ${endpoint}:`, err.message);
      resolve(null);
    });
  });
}

// 1. List of static routes to pre-render
const staticRoutes = [
  '/',
  '/typing-test',
  '/ssc-cgl-test',
  '/ssc-chsl-test',
  '/rrb-ntpc-test',
  '/typing-certificate-test',
  '/junior-court-assistant-test',
  '/junior-assistant-test',
  '/superintendent-test',
  '/exam-wise-test',
  '/create-test',
  '/typing-course',
  '/certificate',
  '/certificate-verification',
  '/blog',
  '/typegear',
  '/about-us',
  '/declaration',
  '/terms-of-service',
  '/privacy-policy',
  '/refund-policy',
  '/contact-us',
  '/faq',
  '/courses/ssc-cgl',
  '/courses/ssc-chsl',
  '/courses/rrb-ntpc',
  '/courses/complete-typing-course',
  '/courses/junior-court-assistant',
  '/courses/junior-assistant',
  '/courses/superintendent',
  '/courses/up-police',
  '/courses/bihar-police',
  '/courses/aiims-crc',
  '/courses/allahabad-high-court',
  '/typing-level-practice',
  '/typing-engine-practice',
  '/live-typing-test',
  '/up-police-test',
  '/bihar-police-test',
  '/aiims-crc-test',
  '/allahabad-high-court-test',
  '/competition-test',
  '/competition-results',
  '/kvs-nvs-test',
  '/delhi-police-hcm-test',
  '/epfo-ssa-test',
  '/rsmssb-ldc-test',
  '/upsssc-junior-assistant-test',
  '/mp-cpct-test',
  '/psssb-clerk-test',
  '/district-court-test',
  '/supreme-court-jca-test',
  '/delhi-high-court-test',
  '/patna-high-court-test',
  '/rajasthan-high-court-test',
  '/punjab-haryana-high-court-test',
  '/mp-high-court-test',
  '/bombay-high-court-test',
  '/courses/delhi-police-hcm',
  '/courses/epfo-ssa',
  '/courses/kvs-nvs',
  '/courses/mp-cpct'
];

// 2. Start a simple static server
function startServer() {
  const server = http.createServer((req, res) => {
    // Clean path
    let urlPath = req.url.split('?')[0];
    let filePath = path.join(buildDir, urlPath === '/' ? 'index.html' : urlPath);

    // If it's a directory or route (no file extension), fallback to index.html for SPA
    if (!path.extname(filePath)) {
      filePath = path.join(buildDir, 'index.html');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('File Not Found');
      } else {
        const ext = path.extname(filePath).toLowerCase();
        let contentType = 'text/html';
        if (ext === '.js') contentType = 'text/javascript';
        else if (ext === '.css') contentType = 'text/css';
        else if (ext === '.json') contentType = 'application/json';
        else if (ext === '.png') contentType = 'image/png';
        else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
        else if (ext === '.webp') contentType = 'image/webp';
        else if (ext === '.svg') contentType = 'image/svg+xml';
        else if (ext === '.ico') contentType = 'image/x-icon';

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content, 'utf-8');
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(PORT, () => {
      console.log(`💻 Local HTTP server started on port ${PORT}`);
      resolve(server);
    });
  });
}

// 3. Main pre-render logic
async function run() {
  console.log('🤖 Starting Static Pre-rendering...');

  // Fetch dynamic blogs
  console.log('🌐 Fetching published blogs from backend...');
  const blogResponse = await fetchFromAPI('/api/blogs?limit=1000');
  const blogs = blogResponse?.blogs || [];
  console.log(`📝 Found ${blogs.length} published blogs.`);

  // Fetch dynamic products
  console.log('🌐 Fetching active products from backend...');
  const productResponse = await fetchFromAPI('/api/products?limit=100');
  const products = Array.isArray(productResponse) ? productResponse : (productResponse?.products || []);
  console.log(`📦 Found ${products.length} active products.`);

  // Combine static and dynamic routes
  const dynamicRoutes = [];
  blogs.forEach(blog => {
    dynamicRoutes.push(`/blog/${blog.slug || blog._id}`);
  });
  products.forEach(prod => {
    dynamicRoutes.push(`/products/${prod.slug || prod._id}`);
  });

  const allRoutes = [...staticRoutes, ...dynamicRoutes];
  console.log(`🚀 Pre-rendering total of ${allRoutes.length} routes...`);

  // Ensure puppeteer is installed, otherwise install it
  try {
    require('puppeteer');
  } catch (error) {
    console.log('📦 Installing puppeteer dependency...');
    execSync('npm install --no-save puppeteer', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  }

  const puppeteer = require('puppeteer');
  const server = await startServer();

  // Launch Headless Chrome
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  for (const route of allRoutes) {
    const url = `http://localhost:${PORT}${route}`;
    console.log(`🌐 Crawling: ${url}`);

    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      
      // Wait for React app shell
      try {
        await page.waitForSelector('.app', { timeout: 4000 });
        // Wait for lazy-loaded route to render (spinner to disappear)
        await page.waitForSelector('.loading-container', { hidden: true, timeout: 4000 });
      } catch (e) {
        // Safe to ignore if selector isn't present
      }

      // Wait for Helmet meta tags to be set properly
      try {
        await page.waitForFunction(() => {
          const helmet = document.querySelector('meta[name="robots"]');
          return helmet !== null;
        }, { timeout: 3000 });
      } catch (e) {
        // Meta tags might not be set, continue anyway
      }

      // Increased delay for meta tags to update properly (React Helmet async)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const html = await page.content();

      // Determine output file path
      let outPath;
      if (route === '/') {
        outPath = path.join(buildDir, 'index.html');
      } else {
        const outDir = path.join(buildDir, route);
        if (!fs.existsSync(outDir)) {
          fs.mkdirSync(outDir, { recursive: true });
        }
        outPath = path.join(outDir, 'index.html');
      }

      fs.writeFileSync(outPath, html);
      console.log(`✅ Pre-rendered and saved: ${route}`);
    } catch (err) {
      console.error(`❌ Error crawling ${route}:`, err.message);
    }
  }

  // 4. Generate dynamic, unified sitemap.xml
  console.log('🗺️ Generating unified sitemap.xml...');
  const today = new Date().toISOString().split('T')[0];
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
  xml += '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n';
  xml += '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9\n';
  xml += '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n\n';

  // Static routes sitemap entries
  staticRoutes.forEach(route => {
    let priority = '0.6';
    let freq = 'weekly';
    if (route === '/') {
      priority = '1.0';
      freq = 'daily';
    } else if (route.includes('-test') || route === '/exam-wise-test' || route === '/typing-course') {
      priority = '0.9';
    } else if (route.startsWith('/courses/')) {
      priority = '0.8';
      freq = 'weekly';
    } else if (route === '/typegear' || route === '/blog') {
      priority = '0.8';
    } else if (route === '/terms-of-service' || route === '/privacy-policy' || route === '/refund-policy' || route === '/declaration') {
      priority = '0.4';
      freq = 'monthly';
    }

    xml += `  <url>\n    <loc>https://typinghub.in${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
  });

  // Dynamic Blog routes entries
  blogs.forEach(blog => {
    const slug = blog.slug || blog._id;
    const lastmod = new Date(blog.updatedAt || blog.createdAt).toISOString().split('T')[0];
    xml += `  <url>\n    <loc>https://typinghub.in/blog/${slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  });

  // Dynamic Product routes entries
  products.forEach(prod => {
    const slug = prod.slug || prod._id;
    const lastmod = new Date(prod.updatedAt || prod.createdAt).toISOString().split('T')[0];
    xml += `  <url>\n    <loc>https://typinghub.in/products/${slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  xml += '</urlset>\n';

  // Save to both public and build dirs to ensure they are consistent
  fs.writeFileSync(path.join(buildDir, 'sitemap.xml'), xml);
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml);
  }
  console.log('✅ Unified sitemap.xml generated successfully in public and build directories!');

  console.log('🧹 Cleaning up headful/headless chrome...');
  await browser.close();
  server.close();
  console.log('🎉 Static pre-rendering and sitemap generation completed successfully!');
}

run().catch(err => {
  console.error('💥 Pre-rendering failed:', err);
  process.exit(1);
});
