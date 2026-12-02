const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

export const todayInIndia = (now = Date.now()) => new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);

export const courseCouponDateRange = (startDay: string, lastDay: string) => ({
  validFrom: `${startDay}T00:00:00.000+05:30`,
  validTo: `${lastDay}T23:59:59.999+05:30`,
});

export const formatCourseCouponExpiry = (validTo: string) => {
  const expiry = new Date(validTo);
  const timeZone = 'Asia/Kolkata';
  const day = expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone });
  const time = expiry.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone });
  return `${day} at ${time} IST`;
};
