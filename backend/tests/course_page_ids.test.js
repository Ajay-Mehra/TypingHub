const fs = require('fs');
const path = require('path');

// Every course page must ask the catalogue for a courseId that exists.
// A mismatch shows "Course currently unavailable" and hides a buyer's
// entitlement (the Supreme Court JCA page used 'junior-court-assistant').
function runCoursePageIdTests(assert) {
  // The seed catalog moved from server.js to data/defaultCourses.js.
  const catalogueIds = new Set(require('../data/defaultCourses').map((c) => c.courseId));
  assert(catalogueIds.size >= 10, 'Course seed ids are readable from data/defaultCourses.js');
  const serverSource = fs.readFileSync(path.join(__dirname, '../server.js'), 'utf8');
  assert(/require\('\.\/data\/defaultCourses'\)/.test(serverSource), 'server.js seeds an empty catalog from data/defaultCourses.js');

  const pagesDir = path.join(__dirname, '../../react-frontend/src/pages/courses');
  const pages = fs.readdirSync(pagesDir).filter((file) => file.endsWith('.tsx'));
  for (const file of pages) {
    const match = fs.readFileSync(path.join(pagesDir, file), 'utf8').match(/courseId="([^"]+)"/);
    if (!match) continue;
    assert(catalogueIds.has(match[1]), `${file} uses catalogue courseId "${match[1]}"`);
  }
}

module.exports = { runCoursePageIdTests };
