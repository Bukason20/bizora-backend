/**
 * Owner routes — authenticated by the site's edit token (checked in the
 * controller), not by Strapi roles. No admin-panel permission toggles needed.
 */
export default {
  routes: [
    {
      method: 'POST',
      path: '/project-owner/verify',
      handler: 'api::project.project.ownerVerify',
      config: { auth: false },
    },
    {
      method: 'PUT',
      path: '/project-owner/:slug',
      handler: 'api::project.project.ownerUpdate',
      config: { auth: false },
    },
  ],
};
