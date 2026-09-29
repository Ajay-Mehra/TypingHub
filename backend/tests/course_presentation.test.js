const { presentCourse } = require('../utils/coursePresentation');

function runCoursePresentationTests(assert) {
  const stored = Object.freeze({
    courseId: 'complete-typing-course', validityMonths: 6, discountedPrice: 199,
    description: 'Master typing from basics to advanced. Lifetime access with certificate.',
    features: Object.freeze(['12 Months Full Unlimited System Access', '30-day roadmap', '12 months of lesson history'])
  });
  const view = presentCourse(stored);
  assert(view.description.endsWith('6 months access with certificate.'), 'Public catalog replaces stale lifetime promise with current validity');
  assert(view.features[0] === '6 months Full Unlimited System Access', 'Public feature uses the same validity as checkout');
  assert(view.features[1] === stored.features[1] && view.features[2] === stored.features[2], 'Curriculum and history durations remain unchanged');
  assert(view.discountedPrice === 199 && stored.description.includes('Lifetime'), 'Presentation preserves price and does not mutate stored records');
  const changed = presentCourse({ ...stored, validityMonths: 1 });
  assert(changed.description.includes('1 month access'), 'Changing catalog validity updates the displayed access term');
  assert(presentCourse({ ...stored, validityMonths: null }).description === stored.description, 'Missing validity does not invent an access term');
}

module.exports = { runCoursePresentationTests };
