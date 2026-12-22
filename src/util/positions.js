const cleanPosition = value => String(value ?? '')
  .normalize('NFKC')
  .replace(/\p{Cf}/gu, '')
  .replace(/\s+/g, ' ')
  .trim();

const positionKey = value => cleanPosition(value).toLowerCase();
const alphabetical = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function getPositionOptions(applicants) {
  const positions = new Map();
  for (const applicant of applicants) {
    const label = cleanPosition(applicant['Position Applying for']);
    const key = positionKey(label);
    if (key && !positions.has(key)) positions.set(key, label);
  }
  return [...positions.values()].sort(alphabetical.compare);
}

export function matchesPosition(value, selected) {
  return !selected || positionKey(value) === positionKey(selected);
}
