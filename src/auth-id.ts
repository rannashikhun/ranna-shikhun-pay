/**
 * Same as the app's resolveAuthIdentifier (mobile/src/lib/service.ts): a mobile
 * number signs in as p<digits>@phone.rannashikhun.app, so an account made in
 * the app with a mobile number works here with the same number and password.
 */
export const PHONE_EMAIL_DOMAIN = '@phone.rannashikhun.app';

const toEnglishDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

export function resolveAuthIdentifier(rawInput: string): { authEmail: string; isPhone: boolean } {
  const trimmed = rawInput.trim();
  if (trimmed.includes('@')) return { authEmail: trimmed.toLowerCase(), isPhone: false };
  let digits = toEnglishDigits(trimmed).replace(/\D/g, '');
  if (digits.startsWith('01') && digits.length === 11) digits = `88${digits}`;
  else if (digits.startsWith('00')) digits = digits.slice(2);
  return { authEmail: `p${digits}${PHONE_EMAIL_DOMAIN}`, isPhone: true };
}

/** True when the text is not an email and has a plausible number of digits. */
export function looksLikePhone(rawInput: string): boolean {
  const n = toEnglishDigits(rawInput).replace(/\D/g, '').length;
  return n >= 7 && n <= 15;
}

/** Shows a phone account as its number (01XXXXXXXXX) instead of the internal address. */
export function formatContact(email: string): string {
  if (!email.endsWith(PHONE_EMAIL_DOMAIN)) return email;
  const raw = email.slice(1, email.length - PHONE_EMAIL_DOMAIN.length);
  return raw.startsWith('8801') && raw.length === 13 ? `0${raw.slice(3)}` : `+${raw}`;
}
