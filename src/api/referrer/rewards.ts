/**
 * Referral rewards. Keep in step with REFERRAL in the frontend's lib/plans.ts.
 *
 * A referrer earns once per business they bring, when that business first
 * pays: REWARD.monthly if it starts on the monthly plan, REWARD.yearly if it
 * starts yearly. Referred businesses get EXTRA_TRIAL_DAYS more trial.
 */
export const REWARD = { monthly: 1500, yearly: 6000 } as const;
export const MIN_PAYOUT = 3000;
export const EXTRA_TRIAL_DAYS = 5;

/** "0803 412 5567", "+2348034125567" → "2348034125567" */
export function normalizeWhatsapp(v: unknown): string {
  let d = String(v ?? '').replace(/\D/g, '');
  if (d.startsWith('0')) d = '234' + d.slice(1);
  return d;
}

export function cleanCode(v: unknown): string {
  return String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export const RESERVED_CODES = ['BIZORA', 'ADMIN', 'TEST', 'FREE', 'SUPPORT', 'HELP'];
export const validCode = (c: string) => /^[A-Z0-9]{4,16}$/.test(c) && !RESERVED_CODES.includes(c);
