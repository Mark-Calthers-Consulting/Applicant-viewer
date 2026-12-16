const monthFormatter = new Intl.DateTimeFormat('en-GB', {
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Africa/Lagos',
});

export const getDirectoryMetrics = (applicants, now = new Date()) => {
  const currentMonth = monthFormatter.format(now);
  const cutoff = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const jobs = new Set();
  let thisMonth = 0;
  let last7Days = 0;

  for (const applicant of applicants) {
    const position = applicant['Position Applying for']?.trim().toLowerCase();
    if (position) jobs.add(position);

    const appliedAt = new Date(applicant.Timestamp);
    const timestamp = appliedAt.getTime();
    if (Number.isNaN(timestamp) || timestamp > now.getTime()) continue;

    if (monthFormatter.format(appliedAt) === currentMonth) thisMonth++;
    if (timestamp >= cutoff) last7Days++;
  }

  return {
    totalPool: applicants.length,
    jobRoles: jobs.size,
    thisMonth,
    last7Days,
    monthLabel: new Intl.DateTimeFormat('en-GB', {
      month: 'long', year: 'numeric', timeZone: 'Africa/Lagos',
    }).format(now),
  };
};
