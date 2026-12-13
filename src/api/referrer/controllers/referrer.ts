/**
 * Referrer controller
 *
 *  - join:      anyone can get a code (one per WhatsApp number)
 *  - lookup:    public, returns only the first name, for "Amaka invited you"
 *  - click:     counts a visit that arrived with ?ref=CODE
 *  - me:        the referrer's dashboard (private token), with their
 *               referred businesses, earnings and payouts
 *  - admin*:    list, record a payout, block/unblock (Bizora admin login)
 */

import crypto from 'node:crypto';
import { factories } from '@strapi/strapi';
import { REWARD, MIN_PAYOUT, normalizeWhatsapp, cleanCode, validCode } from '../rewards';

const UID = 'api::referrer.referrer';
const PROJECT = 'api::project.project';
const PAYOUT = 'api::referral-payout.referral-payout';

type Ref = Record<string, any>;

// Strapi's generated types (types/generated) don't know these content types
// until `strapi develop` regenerates them, and the build fails on that. Going
// through `docs()` keeps the build green either way.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const docs = (strapi: any, uid: string): any => strapi.documents(uid);

function shortText(v: unknown, max = 80): string | undefined {
  const s = typeof v === 'string' ? v.trim().slice(0, max) : '';
  return s || undefined;
}

async function isAdmin(strapi: any, ctx: any): Promise<boolean> {
  const header = String(ctx.request.header?.authorization ?? '');
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return false;
  try {
    const payload = await strapi.plugin('users-permissions').service('jwt').verify(token);
    if (!payload?.id) return false;
    const user = await strapi.db.query('plugin::users-permissions.user').findOne({ where: { id: payload.id } });
    return Boolean(user && !user.blocked);
  } catch {
    return false;
  }
}

/** Status a customer would see: a trial past its end date is on the Free plan. */
function liveStatus(p: Ref): string {
  if (p.projectStatus === 'trial' && p.trialEndsAt && new Date(p.trialEndsAt).getTime() < Date.now()) return 'free';
  return p.projectStatus;
}

const earningOf = (p: Ref) => (p.firstPaidAt ? (p.plan === 'yearly' ? REWARD.yearly : REWARD.monthly) : 0);

async function summary(strapi: any, ref: Ref, withToken = false) {
  const projects: Ref[] = await docs(strapi, PROJECT).findMany({
    filters: { referralCode: ref.code },
    fields: ['businessName', 'slug', 'projectStatus', 'trialEndsAt', 'plan', 'firstPaidAt', 'createdAt'],
    sort: 'createdAt:desc',
    status: 'published',
    limit: 500,
  });
  const payouts: Ref[] = await docs(strapi, PAYOUT).findMany({
    filters: { referrer: { documentId: ref.documentId } },
    fields: ['amount', 'paidAt', 'note', 'createdAt'],
    sort: 'createdAt:desc',
    limit: 200,
  });
  const referrals = projects.map((p) => ({
    businessName: p.businessName,
    slug: p.slug,
    createdAt: p.createdAt,
    status: liveStatus(p),
    plan: p.plan ?? null,
    paid: Boolean(p.firstPaidAt),
    earning: earningOf(p),
  }));
  const earned = referrals.reduce((s, r) => s + r.earning, 0);
  const paidOut = payouts.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  return {
    documentId: ref.documentId,
    name: ref.name,
    code: ref.code,
    whatsapp: ref.whatsapp,
    bankName: ref.bankName ?? null,
    accountNumber: ref.accountNumber ?? null,
    accountName: ref.accountName ?? null,
    blocked: Boolean(ref.blocked),
    clicks: ref.clicks ?? 0,
    createdAt: ref.createdAt,
    ...(withToken ? { token: ref.token } : {}),
    referrals,
    payouts: payouts.map((p) => ({ amount: p.amount, paidAt: p.paidAt ?? p.createdAt, note: p.note ?? null })),
    totals: {
      signups: referrals.length,
      paying: referrals.filter((r) => r.paid).length,
      earned,
      paidOut,
      balance: earned - paidOut,
    },
    rules: { reward: REWARD, minPayout: MIN_PAYOUT },
  };
}

async function byToken(strapi: any, token: unknown): Promise<Ref | null> {
  if (typeof token !== 'string' || token.length < 20) return null;
  return docs(strapi, UID).findFirst({ filters: { token } as any });
}

async function uniqueCode(strapi: any, base: string): Promise<string> {
  const stem = (base.replace(/[^A-Z]/g, '').slice(0, 8) || 'BIZ').padEnd(3, 'X');
  for (let i = 0; i < 20; i++) {
    const code = `${stem}${Math.floor(10 + Math.random() * 990)}`;
    const taken = await docs(strapi, UID).findFirst({ filters: { code } });
    if (!taken && validCode(code)) return code;
  }
  return `BIZ${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export default factories.createCoreController(UID as any, ({ strapi }) => ({
  // POST /api/referrers/join  { name, whatsapp, code?, bankName?, accountNumber?, accountName? }
  async join(ctx) {
    const body = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    const name = shortText(body.name, 60);
    const whatsapp = normalizeWhatsapp(body.whatsapp);
    if (!name || name.length < 2) return ctx.badRequest('Please enter your name');
    if (whatsapp.length < 12 || whatsapp.length > 13) return ctx.badRequest('Please enter a full WhatsApp number');

    const existing = await docs(strapi, UID).findFirst({ filters: { whatsapp } });
    if (existing) {
      return ctx.conflict(
        `This WhatsApp number already has a referral code (${existing.code}). Open your dashboard link, or WhatsApp Bizora to get it again.`,
      );
    }

    let code = cleanCode(body.code);
    if (code) {
      if (!validCode(code)) return ctx.badRequest('Codes are 4 to 16 letters or numbers');
      const taken = await docs(strapi, UID).findFirst({ filters: { code } });
      if (taken) return ctx.conflict('That code is taken. Try another one.');
    } else {
      code = await uniqueCode(strapi, cleanCode(name));
    }

    const token = crypto.randomBytes(24).toString('hex');
    const ref = await docs(strapi, UID).create({
      data: {
        name,
        whatsapp,
        code,
        token,
        bankName: shortText(body.bankName, 60),
        accountNumber: shortText(String(body.accountNumber ?? '').replace(/\D/g, ''), 10),
        accountName: shortText(body.accountName, 80),
        clicks: 0,
        blocked: false,
      } as any,
    });
    ctx.body = { data: { code: ref.code, name: ref.name, token } };
  },

  // GET /api/referrers/lookup/:code → { name, code } (first name only)
  async lookup(ctx) {
    const code = cleanCode((ctx.params as any).code);
    if (!validCode(code)) return ctx.notFound();
    const ref = await docs(strapi, UID).findFirst({ filters: { code } });
    if (!ref || ref.blocked) return ctx.notFound();
    ctx.body = { data: { code: ref.code, name: String(ref.name).split(/\s+/)[0] } };
  },

  // POST /api/referrers/click { code } — best effort, never fails the page
  async click(ctx) {
    const code = cleanCode(((ctx.request as any).body ?? {}).code);
    if (validCode(code)) {
      const ref = await docs(strapi, UID).findFirst({ filters: { code } });
      if (ref && !ref.blocked) {
        await docs(strapi, UID).update({
          documentId: ref.documentId,
          data: { clicks: (ref.clicks ?? 0) + 1 } as any,
        });
      }
    }
    ctx.body = { ok: true };
  },

  // POST /api/referrers/me { token }
  async me(ctx) {
    const ref = await byToken(strapi, ((ctx.request as any).body ?? {}).token);
    if (!ref) return ctx.unauthorized('This dashboard link is not valid');
    ctx.body = { data: await summary(strapi, ref) };
  },

  // PUT /api/referrers/me { token, bankName, accountNumber, accountName }
  async updateMe(ctx) {
    const body = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    const ref = await byToken(strapi, body.token);
    if (!ref) return ctx.unauthorized('This dashboard link is not valid');
    const updated = await docs(strapi, UID).update({
      documentId: ref.documentId,
      data: {
        bankName: shortText(body.bankName, 60) ?? null,
        accountNumber: shortText(String(body.accountNumber ?? '').replace(/\D/g, ''), 10) ?? null,
        accountName: shortText(body.accountName, 80) ?? null,
      } as any,
    });
    ctx.body = { data: await summary(strapi, { ...ref, ...updated }) };
  },

  // GET /api/referrers/admin
  async adminList(ctx) {
    if (!(await isAdmin(strapi, ctx))) return ctx.unauthorized();
    const refs: Ref[] = await docs(strapi, UID).findMany({ sort: 'createdAt:desc', limit: 1000 });
    ctx.body = { data: await Promise.all(refs.map((r) => summary(strapi, r, true))) };
  },

  // POST /api/referrers/admin/:documentId/payout { amount, note? }
  async adminPayout(ctx) {
    if (!(await isAdmin(strapi, ctx))) return ctx.unauthorized();
    const { documentId } = ctx.params as Record<string, string>;
    const body = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    const amount = Math.round(Number(body.amount));
    if (!amount || amount <= 0) return ctx.badRequest('Enter the amount you paid');
    const ref = await docs(strapi, UID).findOne({ documentId });
    if (!ref) return ctx.notFound();
    await docs(strapi, PAYOUT).create({
      data: { referrer: documentId, amount, paidAt: new Date().toISOString(), note: shortText(body.note, 120) } as any,
    });
    ctx.body = { data: await summary(strapi, ref, true) };
  },

  // PUT /api/referrers/admin/:documentId { blocked }
  async adminUpdate(ctx) {
    if (!(await isAdmin(strapi, ctx))) return ctx.unauthorized();
    const { documentId } = ctx.params as Record<string, string>;
    const body = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    const updated = await docs(strapi, UID).update({
      documentId,
      data: { blocked: Boolean(body.blocked) } as any,
    });
    if (!updated) return ctx.notFound();
    ctx.body = { data: await summary(strapi, updated, true) };
  },
}));
