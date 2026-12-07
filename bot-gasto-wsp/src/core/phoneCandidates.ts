const MIN_LOCAL_LENGTH = 8;

export const phoneCandidates = (phone: string, countryCode: string) => {
  const candidates = [phone];
  if (countryCode && phone.startsWith(countryCode)) {
    const local = phone.slice(countryCode.length);
    if (local.length >= MIN_LOCAL_LENGTH) candidates.push(local);
  }
  return candidates;
};
