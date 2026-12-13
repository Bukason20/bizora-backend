/**
 * Referral routes. Referrers are checked by their private dashboard token and
 * admins by their login token, inside the controller, so nothing needs to be
 * switched on in the Strapi permissions screen.
 */
export default {
  routes: [
    { method: 'POST', path: '/referrers/join', handler: 'api::referrer.referrer.join', config: { auth: false } },
    { method: 'GET', path: '/referrers/lookup/:code', handler: 'api::referrer.referrer.lookup', config: { auth: false } },
    { method: 'POST', path: '/referrers/click', handler: 'api::referrer.referrer.click', config: { auth: false } },
    { method: 'POST', path: '/referrers/me', handler: 'api::referrer.referrer.me', config: { auth: false } },
    { method: 'PUT', path: '/referrers/me', handler: 'api::referrer.referrer.updateMe', config: { auth: false } },
    { method: 'GET', path: '/referrers/admin', handler: 'api::referrer.referrer.adminList', config: { auth: false } },
    { method: 'POST', path: '/referrers/admin/:documentId/payout', handler: 'api::referrer.referrer.adminPayout', config: { auth: false } },
    { method: 'PUT', path: '/referrers/admin/:documentId', handler: 'api::referrer.referrer.adminUpdate', config: { auth: false } },
  ],
};
