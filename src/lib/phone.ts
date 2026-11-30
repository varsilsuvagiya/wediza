/**
 * Normalise a phone number to E.164. Bare 10-digit numbers are treated as Indian (+91).
 * Returns null if it can't be made valid.
 */
export function toE164(input: string, defaultCountry = "91"): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith("+");
  let digits = trimmed.replace(/\D/g, "");
  if (!hasPlus) {
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    if (digits.length === 10) digits = defaultCountry + digits;
    else if (digits.startsWith("00")) digits = digits.slice(2);
  }
  const e164 = `+${digits}`;
  return /^\+[1-9]\d{6,14}$/.test(e164) ? e164 : null;
}

/** "+919825012345" → "919825012345" for wa.me links. */
export function waDigits(e164: string): string {
  return e164.replace(/\D/g, "");
}
