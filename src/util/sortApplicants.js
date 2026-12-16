const getSortableName = applicant => [applicant.Surname, applicant['Other Names']]
  .map(part => String(part ?? '').normalize('NFKC').replace(/\p{Cf}/gu, '').trim())
  .filter(Boolean)
  .join(' ')
  .replace(/\s+/gu, ' ');

export const sortApplicants = (applicants, sortOrder = 'newest') => {
  return [...applicants].sort((first, second) => {
    if (sortOrder === 'name-asc' || sortOrder === 'name-desc') {
      const firstName = getSortableName(first);
      const secondName = getSortableName(second);

      if (!firstName && !secondName) return 0;
      if (!firstName) return 1;
      if (!secondName) return -1;

      const comparison = firstName.localeCompare(secondName, 'en', { sensitivity: 'base' });

      return sortOrder === 'name-asc' ? comparison : -comparison;
    }

    const firstTimestamp = Date.parse(first.Timestamp);
    const secondTimestamp = Date.parse(second.Timestamp);

    // Keep applicants without a valid submission date at the end in either order.
    if (Number.isNaN(firstTimestamp) && Number.isNaN(secondTimestamp)) return 0;
    if (Number.isNaN(firstTimestamp)) return 1;
    if (Number.isNaN(secondTimestamp)) return -1;

    return sortOrder === 'oldest'
      ? firstTimestamp - secondTimestamp
      : secondTimestamp - firstTimestamp;
  });
};
