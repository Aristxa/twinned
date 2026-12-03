export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

/** As worded on the Audio Twin card ("Usually listens: Early evening"). */
export const TIMES = ["Early morning", "Morning", "Afternoon", "Early evening", "Evening", "Night", "Late night"] as const;

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const FIRST_JOIN_YEAR = 2008;
export const CURRENT_YEAR = 2026;
export const JOIN_YEARS = Array.from(
  { length: CURRENT_YEAR - FIRST_JOIN_YEAR + 1 },
  (_, i) => CURRENT_YEAR - i,
);

export const MAX_ARTISTS = 10;
export const SITE_NAME = "Twinned";
