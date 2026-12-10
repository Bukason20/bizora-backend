/**
 * project controller
 *
 * Locks down the public Project API:
 *  - editToken is private (schema) and never returned except once, on create
 *  - create always starts a 10-day trial; clients can't set themselves "active"
 *  - public listing only works for a single slug (no dumping every customer)
 *  - update/delete require a logged-in admin user (the Bizora dashboard)
 *  - owners edit their own site through /project-owner/* with their token
 */

import crypto from 'node:crypto';
import { factories } from '@strapi/strapi';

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
    return super.find(ctx);
  },

  async findOne(ctx) {
    if (!ctx.state.user) return ctx.forbidden();
    return super.findOne(ctx);
  },

  async create(ctx) {
    const input = ((ctx.request as any).body?.data ?? {}) as Record<string, any>;
    const now = new Date();
    const ends = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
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
    const sanitized = await this.sanitizeOutput(doc, ctx);
    return this.transformResponse(sanitized);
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
