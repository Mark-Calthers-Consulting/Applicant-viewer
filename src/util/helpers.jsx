export const getAgeFromDOB = (dobString) => {
    const dob = new Date(dobString);
    if (isNaN(dob)) return null;

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
    }

    return age;
};

export const getCutoffDate = (range) => {
  const now = new Date();

  switch (range) {
    case '7d':
      now.setDate(now.getDate() - 7);
      break;

    case '1m':
      now.setMonth(now.getMonth() - 1);
      break;

    case '3m':
      now.setMonth(now.getMonth() - 3);
      break;

    case '1y':
      now.setFullYear(now.getFullYear() - 1);
      break;

    default:
      return null;
  }

  return now;
};
