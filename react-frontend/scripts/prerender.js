const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PORT = 9999;
const buildDir = path.join(__dirname, '../build');

// 1. List of routes to pre-render
const routes = [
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
  '/typing-essential',
  '/products',
  '/about-us',
  '/declaration',
  '/terms-of-service',
  '/privacy-policy',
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
  '/competition-results'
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

  // Ensure puppeteer is installed, otherwise install it
  try {
    require('puppeteer');
  } catch (error) {
    console.log('📦 Installing puppeteer dependency...');
    execSync('npm install --no-save puppeteer', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  }

  const puppeteer = require('puppeteer');
  const server = await startServer();

  // Launch Puppeteer headless browser
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  for (const route of routes) {
    const url = `http://localhost:${PORT}${route}`;
    console.log(`🌐 Crawling: ${url}`);

    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      
      // Wait for React app shell
      try {
        await page.waitForSelector('.app', { timeout: 5000 });
        // Wait for lazy-loaded route to render (spinner to disappear)
        await page.waitForSelector('.loading-container', { hidden: true, timeout: 5000 });
      } catch (e) {
        console.log(`⚠️  Warning: Selector timeout on ${route}. Proceeding anyway.`);
      }

      // Small delay for meta tags to update
      await new Promise(resolve => setTimeout(resolve, 500));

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
      console.log(`✅ Pre-rendered and saved to: ${outPath}`);
    } catch (err) {
      console.error(`❌ Error crawling ${route}:`, err.message);
    }
  }

  console.log('🧹 Cleaning up...');
  await browser.close();
  server.close();
  console.log('🎉 Static pre-rendering completed successfully!');
}

run().catch(err => {
  console.error('💥 Pre-rendering failed:', err);
  process.exit(1);
});
