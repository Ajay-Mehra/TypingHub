// Shared presentation only; issuance and scoring remain server-authoritative.
function formatRelation(value, relationType = 'S/o') {
  let text = String(value || '').trim().replace(/\s+/g, ' ');
  if (!text) return '';
  const match = /^(s\/o|d\/o|w\/o|c\/o|son of|daughter of|wife of|care of)[\s.:,-]*(.*)$/i.exec(text);
  if (match) {
    const first = match[1][0].toUpperCase();
    relationType = first === 'D' ? 'D/o' : first === 'W' ? 'W/o' : first === 'C' ? 'C/o' : 'S/o';
    text = match[2].trim();
  }
  // Preserve supplied honorifics; never infer a relationship from Smt/Mrs or
  // automatically add Shri to a parent/guardian's name.
  return text ? `${relationType} ${text}` : '';
}
function formatIssueDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kolkata'});
}
function verificationUrl(code, name) {
  return `https://typinghub.in/certificate-verification?code=${encodeURIComponent(code)}&name=${encodeURIComponent(name)}`;
}
function criteriaLabel(criteria) {
  return criteria?.version === 2 ? 'Each stage: 30 net WPM · 95% character accuracy · 10 minutes' : '';
}
module.exports = {formatRelation,formatIssueDate,verificationUrl,criteriaLabel};
