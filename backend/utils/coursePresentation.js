// Catalog copy describes new purchases. Stored customer entitlements are separate
// and must never be rewritten when an administrator changes a plan's validity.
const presentCourse = (course) => {
  const months = Number(course.validityMonths);
  if (!Number.isFinite(months) || months <= 0) return course;
  const period = `${months} ${months === 1 ? 'month' : 'months'}`;
  const accessCopy = (text) => typeof text === 'string'
    ? text.replace(/\b(?:lifetime|\d+[- ](?:months?|years?))(?=\s+(?:(?:full|unlimited|system|course)\s+)*access\b)/gi, period)
    : text;
  return {
    ...course,
    description: accessCopy(course.description),
    features: Array.isArray(course.features) ? course.features.map(accessCopy) : course.features
  };
};

module.exports = { presentCourse };
