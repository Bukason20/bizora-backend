import type { Core } from "@strapi/strapi";

// Designs that must exist in the Template collection. The seed below only
// CREATES missing ones (matched by slug) and fills isPremium where it's unset,
// so edits made in the admin panel are never overwritten.
const AGRI_DESIGNS: { name: string; slug: string; category: string; isPremium: boolean; description: string }[] = [
  { name: "Harvest", slug: "harvest", category: "produce", isPremium: false, description: "Calm and simple: a clear price list, delivery and your farm story." },
  { name: "Mercato", slug: "mercato", category: "produce", isPremium: true, description: "Modern market board: floating menu, photo bento and category filters." },
  { name: "Terroir", slug: "terroir", category: "produce", isPremium: true, description: "Earthy seed-catalogue look with big condensed type and a harvest ticker." },
  { name: "Verdant", slug: "verdant", category: "produce", isPremium: true, description: "Editorial deep green with stacking product cards and serif accents." },
  { name: "Coop", slug: "coop", category: "poultry", isPremium: false, description: "Bright and simple: next-batch strip, product cards and pre-orders." },
  { name: "Meadow", slug: "meadow", category: "poultry", isPremium: true, description: "Full-photo hero, yellow buttons, live counters and a photo mosaic." },
  { name: "Heritage", slug: "heritage", category: "poultry", isPremium: true, description: "Classic family farm: slideshow hero, engraved capitals and a price list." },
  { name: "Yolk", slug: "yolk", category: "poultry", isPremium: true, description: "Playful and bold: egg-shaped photos, a batch ticket and tilting cards." },
  { name: "Pond", slug: "pond", category: "livestock", isPremium: false, description: "Clean and calm, with a sticky order bar on phones." },
  { name: "Savanna", slug: "savanna", category: "livestock", isPremium: true, description: "Big light type, a growing colour circle and a swipeable product rail." },
  { name: "Ranch", slug: "ranch", category: "livestock", isPremium: true, description: "Diagonal split hero, festive countdown and a scroll-filled process line." },
  { name: "Tide", slug: "tide", category: "livestock", isPremium: true, description: "Dark aquatic look with waves, bubbles and a live / smoked / frozen switch." },
];

async function seedTemplates(strapi: Core.Strapi) {
  const uid = "api::template.template";
  for (const t of AGRI_DESIGNS) {
    try {
      const existing = await strapi.documents(uid).findFirst({ filters: { slug: t.slug } });
      if (existing) {
        if ((existing as { isPremium?: boolean | null }).isPremium == null) {
          await strapi.documents(uid).update({ documentId: existing.documentId, data: { isPremium: t.isPremium } as never, status: "published" });
        }
        continue;
      }
      await strapi.documents(uid).create({
        data: { ...t, niche: "agribusiness", tags: ["agribusiness", t.category] } as never,
        status: "published",
      });
      strapi.log.info(`[seed] created template "${t.slug}"`);
    } catch (err) {
      strapi.log.warn(`[seed] could not seed template "${t.slug}": ${(err as Error).message}`);
    }
  }
}

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await seedTemplates(strapi);
  },
};
