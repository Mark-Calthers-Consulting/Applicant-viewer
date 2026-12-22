const normalizeHeader = header => header
  .normalize('NFKC')
  .replace(/\p{Cf}/gu, '')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase();

const hasValue = value => value !== undefined && value !== null && String(value).trim() !== '';

// Match form questions by name rather than their position in the sheet.
export function getApplicantField(applicant, ...headers) {
  const entries = Object.entries(applicant || {});
  for (const header of headers) {
    const normalized = normalizeHeader(header);
    const match = entries.find(([key, value]) => normalizeHeader(key) === normalized && hasValue(value));
    if (match) return match[1];
  }
  return undefined;
}

export function getBackgroundCheckField(applicant) {
  const entries = Object.entries(applicant || {}).filter(([, value]) => hasValue(value));
  const questions = [
    { label: 'Background check agreement', matches: header => /do you (?:have )?agree to this\b/.test(header) },
    { label: 'Objection to background check', matches: header => header.includes('do you have any objection to this') },
  ];

  for (const question of questions) {
    const match = entries.find(([key]) => {
      const header = normalizeHeader(key);
      return header.includes('background check') && question.matches(header);
    });
    if (match) return { label: question.label, value: match[1] };
  }
  return { label: 'Background check agreement', value: undefined };
}

export function getBackgroundCheckTone({ label, value }) {
  const answer = String(value ?? '').trim().toLowerCase();
  if (!['yes', 'no'].includes(answer)) return 'neutral';
  if (label === 'Background check agreement') return answer === 'yes' ? 'positive' : 'negative';
  if (label === 'Objection to background check') return answer === 'no' ? 'positive' : 'negative';
  return 'neutral';
}

const normalizeQualification = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const qualificationGroups = [
  ['SSCE, First School Leaving Certificate', 'SSCE', 'First School Leaving Certificate'],
  ['Diploma, NCE, OND', 'Diploma', 'NCE', 'OND'],
  ['B.Edu, BSc. B.Tech, B.A., HND, LLB', 'Bachelors Degree', "Bachelor's Degree", 'B.Ed', 'B.Edu', 'BSc', 'B.Tech', 'B.A', 'HND', 'LLB'],
  ['PGD'],
  ['MSc., MBA, LLM', "Masters' Degree", "Master's Degree", 'Masters Degree', 'MSc', 'MBA', 'LLM'],
  ['PHD'],
].map(group => group.map(normalizeQualification));

export function matchesQualification(value, selected) {
  if (!selected) return true;
  const qualification = normalizeQualification(value);
  const filter = normalizeQualification(selected);
  if (!qualification) return false;
  const group = qualificationGroups.find(options => options.includes(filter));
  return group ? group.includes(qualification) : qualification === filter;
}
