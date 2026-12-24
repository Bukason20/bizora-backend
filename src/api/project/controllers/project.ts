/**
 * project controller
 *
 * Locks down the public Project API:
 *  - editToken is private (schema) and never returned except once, on create
 *  - create always starts a 10-day trial (15 with a valid referral code);
 *    clients can't set themselves "active"
 *  - when an admin first sets a site "active", firstPaidAt is stamped (it
 *    decides referral earnings) and the plan defaults to monthly
 *  - public listing only works for a single slug (no dumping every customer)
 *  - update/delete require a logged-in admin user (the Bizora dashboard)
 *  - owners edit their own site through /project-owner/* with their token
 */

import crypto from 'node:crypto';
import { factories } from '@strapi/strapi';
import { EXTRA_TRIAL_DAYS, normalizeWhatsapp, cleanCode, validCode } from '../../referrer/rewards';

const UID = 'api::project.project';
const TRIAL_DAYS = 10;

function isSingleSlugQuery(filters: unknown): boolean {
  if (!filters || typeof filters !== 'object') return false;
  const keys = Object.keys(filters as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== 'slug') return false;
  const slug = (filters as Record<string, unknown>).slug;
  if (typeof slug === 'string') return true;
  if (slug && typeof slug === 'object') {
    const ops = Object.keys(slug as Record<string, unknown>);
    return (
      ops.length === 1 &&
      ops[0] === '$eq' &&
      typeof (slug as Record<string, unknown>).$eq === 'string'
    );
  }
  return false;
}

export default factories.createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    const isAdmin = Boolean(ctx.state.user);
    if (!isAdmin && !isSingleSlugQuery((ctx.query as any)?.filters)) {
      return ctx.forbidden('Listing projects is not allowed');
    }
    const result: any = await super.find(ctx);
    // Admins get each site's edit token so the dashboard can show the
    // owner's edit link. It stays hidden from everyone else.
    if (isAdmin && Array.isArray(result?.data) && result.data.length) {
      const ids = result.data.map((p: any) => p.documentId).filter(Boolean);
      const rows: any[] = await strapi.db.query(UID).findMany({
        where: { documentId: { $in: ids } },
        select: ['documentId', 'editToken'],
      });
      const tokens = new Map(rows.map((r) => [r.documentId, r.editToken]));
      result.data = result.data.map((p: any) => ({ ...p, editToken: tokens.get(p.documentId) ?? null }));
    }
    return result;
  },

  async findOne(ctx) {
    if (!ctx.state.user) return ctx.forbidden();
    return super.findOne(ctx);
  },

  async create(ctx) {
    const input = ((ctx.request as any).body?.data ?? {}) as Record<string, any>;
    const now = new Date();

    // Referral: a known, unblocked code that isn't the owner's own number.
    let referralCode: string | undefined;
    const code = cleanCode(input.referralCode);
    if (validCode(code)) {
      const ref: any = await (strapi as any).documents('api::referrer.referrer').findFirst({ filters: { code } });
      if (ref && !ref.blocked && normalizeWhatsapp(ref.whatsapp) !== normalizeWhatsapp(input.whatsapp)) {
        referralCode = ref.code;
      }
    }
    const days = TRIAL_DAYS + (referralCode ? EXTRA_TRIAL_DAYS : 0);
    const ends = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const editToken = crypto.randomBytes(16).toString('hex');

    const doc = await strapi.documents(UID).create({
      data: {
        businessName: input.businessName,
        slug: input.slug,
        template: input.template,
        data: input.data,
        whatsapp: input.whatsapp,
        // Business type (e.g. "catering-events"), for filtering in admin.
        niche:
          typeof input.data?.meta?.niche === 'string' ? input.data.meta.niche : undefined,
        ...(input.email ? { email: input.email } : {}),
        editToken,
        projectStatus: 'trial',
        ...(referralCode ? { referralCode } : {}),
        trialStartsAt: now.toISOString(),
        trialEndsAt: ends.toISOString(),
      } as any,
      status: 'published',
    });

    const sanitized = (await this.sanitizeOutput(doc, ctx)) as Record<string, unknown>;
    // The only time the token leaves the server: so the owner gets their edit link.
    return this.transformResponse({ ...sanitized, editToken });
  },

  async update(ctx) {
    if (!ctx.state.user) return ctx.forbidden();
    const body = (ctx.request as any).body ?? {};
    const data = (body.data ?? {}) as Record<string, any>;
    if (data.projectStatus === 'active') {
      const { id } = ctx.params as Record<string, string>;
      const doc = await strapi.documents(UID).findOne({ documentId: id });
      if (doc && !(doc as any).firstPaidAt) data.firstPaidAt = new Date().toISOString();
      if (doc && !data.plan && !(doc as any).plan) data.plan = 'monthly';
      body.data = data;
    }
    return super.update(ctx);
  },

  async delete(ctx) {
    if (!ctx.state.user) return ctx.forbidden();
    return super.delete(ctx);
  },

  // POST /api/project-owner/verify  { slug, token }
  async ownerVerify(ctx) {
    const { slug, token } = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    if (typeof slug !== 'string' || typeof token !== 'string' || !token) {
      return ctx.badRequest('slug and token are required');
    }
    const doc = await strapi.documents(UID).findFirst({
      filters: { slug, editToken: token } as any,
      populate: ['template'],
      status: 'published',
    });
    if (!doc) return ctx.unauthorized('Invalid edit link');
    const sanitized = (await this.sanitizeOutput(doc, ctx)) as Record<string, unknown>;
    // This route has no logged-in user, so the sanitizer drops the template
    // relation. The edit page needs it, so add the template's public fields back.
    const t: any = (doc as any).template;
    const template = t
      ? {
          id: t.id,
          documentId: t.documentId,
          name: t.name,
          slug: t.slug,
          niche: t.niche,
          category: t.category,
          description: t.description,
          tags: t.tags,
          isPremium: t.isPremium,
        }
      : null;
    return this.transformResponse({ ...sanitized, template });
  },

  // PUT /api/project-owner/:slug  { token, data }
  // Owners can only change their site content (the `data` JSON), nothing else.
  async ownerUpdate(ctx) {
    const { slug } = ctx.params as Record<string, string>;
    const { token, data } = ((ctx.request as any).body ?? {}) as Record<string, unknown>;
    if (typeof token !== 'string' || !token || !data || typeof data !== 'object') {
      return ctx.badRequest('token and data are required');
    }
    const doc = await strapi.documents(UID).findFirst({
      filters: { slug, editToken: token } as any,
      status: 'published',
    });
    if (!doc) return ctx.unauthorized('Invalid edit link');

    const updated = await strapi.documents(UID).update({
      documentId: doc.documentId,
      data: { data } as any,
      status: 'published',
    });
    const sanitized = await this.sanitizeOutput(updated, ctx);
    return this.transformResponse(sanitized);
  },
}));
