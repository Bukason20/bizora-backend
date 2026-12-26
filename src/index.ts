import type { Core } from "@strapi/strapi";

// Designs that must exist in the Template collection. The seed below only
// CREATES missing ones (matched by slug) and fills isPremium where it's unset,
// so edits made in the admin panel are never overwritten.
const DESIGNS: { name: string; slug: string; category: string; isPremium: boolean; description: string; niche?: string; refreshDescription?: boolean }[] = [
  // Fashion: wigs
  { niche: "fashion", name: "The Crown", slug: "velour", category: "wigs", isPremium: false, description: "Warm cream editorial: bold serif headline, asymmetric split hero and a clean product grid." },
  { niche: "fashion", name: "The Statement", slug: "noir", category: "wigs", isPremium: true, description: "High-fashion and stark: white page, black uppercase type and tight, bold layouts." },
  { niche: "fashion", name: "The Editor", slug: "noir-luxe", category: "wigs", isPremium: true, description: "Couture magazine in cream and charcoal: sharp type, a swipeable lookbook and gold accents." },
  { niche: "fashion", name: "The Bloom", slug: "velvet-rose", category: "wigs", isPremium: true, description: "Warm and feminine: blush tones, rounded cards and a soft product carousel." },
  // Fashion: boutique
  { niche: "fashion", name: "Eclat", slug: "eclat", category: "boutique", isPremium: false, description: "The curator: light and airy, new arrivals up front and order each piece on WhatsApp." },
  { niche: "fashion", name: "Maison", slug: "maison", category: "boutique", isPremium: true, description: "The atelier: warm linen tones, elegant serif and a boutique-style collection layout." },
  { niche: "fashion", name: "Vivace", slug: "vivace", category: "boutique", isPremium: true, description: "The statement maker: black and off-white, big confident type and bold product tiles." },
  // Food: restaurant
  { niche: "food", name: "Savor", slug: "savor", category: "restaurant", isPremium: false, description: "Fresh green and white: a big plate rolling into the hero, info tiles for delivery and hours, a clean menu with add buttons.", refreshDescription: true },
  { niche: "food", name: "Crave", slug: "crave", category: "restaurant", isPremium: true, description: "Red and yellow fast-food energy: heavy type, category speech bubbles, yellow order buttons and a deal of the day.", refreshDescription: true },
  { niche: "food", name: "Bistro", slug: "bistro", category: "restaurant", isPremium: true, description: "Evening dining in charcoal and tangerine: a photo hero with a chef's picks bar, an arched story photo and dark menu tiles.", refreshDescription: true },
  { niche: "food", name: "Ember", slug: "ember", category: "restaurant", isPremium: true, description: "Maroon and blush: dish search in the header, a tall photo tile, a special deals bento and a story with real counts.", refreshDescription: true },
  { niche: "food", name: "Flavor", slug: "flavor", category: "restaurant", isPremium: true, description: "Bright white with a yellow and red sweep: a spinning plate, floating dish cards and a menu board grouped by category.", refreshDescription: true },
  { niche: "food", name: "Zest", slug: "zest", category: "restaurant", isPremium: true, description: "Warm caramel waves: a serif hero, a wavy band of favourites with a special-deal rosette and round-plate menu cards.", refreshDescription: true },
  { niche: "food", name: "Pepper", slug: "pepper", category: "restaurant", isPremium: true, description: "Hungry orange: a huge headline, the dish in a ring with plates orbiting it, round-photo cards and a special menu strip." },
  { niche: "food", name: "Chow", slug: "chow", category: "restaurant", isPremium: true, description: "Feels like a delivery app: a store card with delivery time and fee, sticky categories, menu rows and a live order summary." },
  // Food: bakery
  { niche: "food", name: "Crust", slug: "crust", category: "bakery", isPremium: false, description: "Rustic bakery tones with your cakes and pastries filterable by category." },
  { niche: "food", name: "Glaze", slug: "glaze", category: "bakery", isPremium: true, description: "Bright and clean white with a filterable menu that lets the bakes do the talking." },
  { niche: "food", name: "Confection", slug: "confection", category: "bakery", isPremium: true, description: "Elegant cream and serif, with a neat initials logo if you don't have one yet." },
  { niche: "food", name: "Creme", slug: "creme", category: "bakery", isPremium: true, description: "The patisserie: soft luxury in cream and blush with an elegant serif." },
  { niche: "food", name: "Bloom", slug: "bloom", category: "bakery", isPremium: true, description: "The sweet corner: romantic blush and rose tones with rounded, friendly cards." },
  { niche: "food", name: "Knead", slug: "knead", category: "bakery", isPremium: true, description: "Modern and crisp: grotesk type on off-white and a full menu page." },
  // Beauty: skincare
  { niche: "beauty", name: "Lumiere", slug: "lumiere", category: "skincare", isPremium: false, description: "Soft rose editorial: a dark rounded photo hero, a category ribbon, product cards with quick add and a bestseller spotlight.", refreshDescription: true },
  { niche: "beauty", name: "Aura", slug: "aura", category: "skincare", isPremium: true, description: "Black and amber luxe: a hero slider with hexagon buttons, a step-by-step order timeline and a full-width product row.", refreshDescription: true },
  { niche: "beauty", name: "Dew", slug: "dew", category: "skincare", isPremium: true, description: "Loud pink and lime pop: bold capitals, the photo on a lime blob, category cards and a bright banner.", refreshDescription: true },
  { niche: "beauty", name: "Elixir", slug: "elixir", category: "skincare", isPremium: true, description: "Editorial clinic on cream: tall serif capitals, a bestseller card on the hero and a thin-ruled product grid.", refreshDescription: true },
  { niche: "beauty", name: "GlowCo", slug: "glowCo", category: "skincare", isPremium: true, description: "Calm and modern: a full photo hero with a fan of product cards, a white story panel and tall category tiles.", refreshDescription: true },
  { niche: "beauty", name: "Ebony", slug: "ebony", category: "skincare", isPremium: true, description: "Deep cocoa and sand: a portrait in front of a giant wordmark, a category list with photo hover and sand product cards.", refreshDescription: true },
  { niche: "beauty", name: "Blush", slug: "blush", category: "skincare", isPremium: true, description: "Soft peach and mint spa: a portrait in an arch, folder-tab categories and a black about band with pill photos.", refreshDescription: true },
  { niche: "beauty", name: "Bare", slug: "bare", category: "skincare", isPremium: true, description: "Clean monochrome studio: a product floating in pulsing rings, mini product cards and numbered sections.", refreshDescription: true },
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
  // Logistics
  { niche: "logistics", name: "Relay", slug: "relay", category: "dispatch", isPremium: false, description: "Sharp and minimal: a clean price table, speeds and a sticky book button." },
  { niche: "logistics", name: "Velo", slug: "velo", category: "dispatch", isPremium: true, description: "App-style: pickup → drop-off box, signpost chips and a route that draws itself." },
  { niche: "logistics", name: "Dash", slug: "dash", category: "dispatch", isPremium: true, description: "Friendly and bold: skyline hero, spinning route ring and ticket-style prices." },
  { niche: "logistics", name: "Blitz", slug: "blitz", category: "dispatch", isPremium: true, description: "Urgent courier look: live same-day countdown and a flip-board of prices." },
  { niche: "logistics", name: "Harbor", slug: "harbor", category: "shipping", isPremium: false, description: "Sharp and minimal: route tabs, a clean rates table and copyable addresses." },
  { niche: "logistics", name: "Hoist", slug: "hoist", category: "shipping", isPremium: true, description: "Industrial: a swinging container with your name, Air/Sea switch and cost estimator." },
  { niche: "logistics", name: "Meridian", slug: "meridian", category: "shipping", isPremium: true, description: "Sea-blue and bright: curved hero, route cards and rates that open per country." },
  { niche: "logistics", name: "Atlas", slug: "atlas", category: "shipping", isPremium: true, description: "Global freight: world map with flight paths, a rate matrix and a rate request form." },
  { niche: "logistics", name: "Haven", slug: "haven", category: "moving", isPremium: false, description: "Warm and minimal: starting prices, what's included and a big quote button." },
  { niche: "logistics", name: "Convoy", slug: "convoy", category: "moving", isPremium: true, description: "Full-photo hero, a quick quote form and a slider that shows each move's price." },
  { niche: "logistics", name: "Carry", slug: "carry", category: "moving", isPremium: true, description: "Warm and modern: hero slideshow, hexagon cards and price tabs." },
  { niche: "logistics", name: "Settle", slug: "settle", category: "moving", isPremium: true, description: "Quiet and editorial: side index, prices that open up and stacked trust cards." },
  { niche: "retail", name: "Plug", slug: "plug", category: "gadgets", isPremium: false, description: "Sharp and minimal: category chips, shop by your phone and order each item on WhatsApp." },
  { niche: "retail", name: "Zenith", slug: "zenith", category: "gadgets", isPremium: true, description: "Clean flagship store: trust bar, hero slider, search and a WhatsApp basket." },
  { niche: "retail", name: "Pulse", slug: "pulse", category: "gadgets", isPremium: true, description: "Bright blue tech look: category cards, a phone picker and a why-buy-here circle." },
  { niche: "retail", name: "Onyx", slug: "onyx", category: "gadgets", isPremium: true, description: "Dark and techy: spotlight carousel, bento categories and chat-bubble reviews." },
  { niche: "retail", name: "Nook", slug: "nook", category: "homeware", isPremium: false, description: "Warm and minimal: room chips, a tidy product grid and clear delivery for big items." },
  { niche: "retail", name: "Hearth", slug: "hearth", category: "homeware", isPremium: true, description: "Terracotta editorial: a product lineup band, split bestseller cards and bundles." },
  { niche: "retail", name: "Nest", slug: "nest", category: "homeware", isPremium: true, description: "Cosy and playful: orbiting hero, floating product card and a hand-drawn bundle offer." },
  { niche: "retail", name: "Kiln", slug: "kiln", category: "homeware", isPremium: true, description: "Dark and terracotta duo: italic serif, rotating badge and answers built from your info." },
  { niche: "retail", name: "Basket", slug: "basket", category: "grocery", isPremium: false, description: "Fresh and simple: a delivery bar, aisle chips, unit and carton prices and send your list." },
  { niche: "retail", name: "Fresco", slug: "fresco", category: "grocery", isPremium: true, description: "Grocery-app look: huge store name hero, pastel aisle tiles and a free-delivery meter." },
  { niche: "retail", name: "Pantry", slug: "pantry", category: "grocery", isPremium: true, description: "Bold black and yellow: price sticker hero, aisle marquee and a delivery ticket." },
  { niche: "retail", name: "Mart", slug: "mart", category: "grocery", isPremium: true, description: "Big supermarket feel: red search header, round aisles, last-chance deals timer." },
  { niche: "general", name: "Tidy", slug: "tidy", category: "repairs", isPremium: false, description: "Clean and calm: a clear price list by service, quick facts and a sticky Book button." },
  { niche: "general", name: "Crew", slug: "crew", category: "repairs", isPremium: true, description: "Bold teal and yellow: a live 'What do you need?' picker, prices that open up and a booking sheet." },
  { niche: "general", name: "Frame", slug: "frame", category: "creative", isPremium: false, description: "Gallery first and elegant: a photo strip, filterable portfolio and packages with what's included." },
  { niche: "general", name: "Aperture", slug: "aperture", category: "creative", isPremium: true, description: "Dark and cinematic: viewfinder slideshow, lightbox gallery and 'Check your date' booking." },
  { niche: "general", name: "Clarity", slug: "clarity", category: "professional", isPremium: false, description: "Trust first: a credentials card, service cards, clear steps, listings and FAQs." },
  { niche: "general", name: "Atrium", slug: "atrium", category: "professional", isPremium: true, description: "Navy and gold: principal's card, numbered services, filterable listings and an enquiry sheet." },
  { niche: "beauty", name: "Parlour", slug: "parlour", category: "salon", isPremium: false, description: "Calm and classic: sand split hero, a dotted price menu under script headings and clear booking rules." },
  { niche: "beauty", name: "Mane", slug: "mane", category: "salon", isPremium: true, description: "Blush and espresso: giant two-tone headline, photo category cards and a drag-to-compare before & after." },
  { niche: "beauty", name: "Fade", slug: "fade", category: "salon", isPremium: true, description: "Monochrome barbershop: classic serif, moving barber-pole stripe, black price board and the crew." },
  { niche: "beauty", name: "Strand", slug: "strand", category: "salon", isPremium: true, description: "Quiet stone and taupe: huge thin name, treatments that reveal prices and a pick-your-day booking strip." },
  { niche: "beauty", name: "Crown", slug: "crown", category: "salon", isPremium: true, description: "Warm cocoa and cherry: floating service cards, a real booking calendar and a 'We'll call you' card." },
  { niche: "beauty", name: "Canvas", slug: "canvas", category: "makeup", isPremium: false, description: "Soft ivory and nude: arched portrait, occasion tabs that filter packages and simple booking terms." },
  { niche: "beauty", name: "Gloss", slug: "gloss", category: "makeup", isPremium: true, description: "Bold coral gradient: floating occasion tags, serif service marquee and a full-screen portfolio." },
  { niche: "beauty", name: "Sable", slug: "sable", category: "makeup", isPremium: true, description: "Black and silver glam: chrome quick-nav buttons, circular service portraits and a 'Book with me' finale." },
  { niche: "beauty", name: "Veil", slug: "veil", category: "makeup", isPremium: true, description: "Bridal editorial: script over tall capitals and a wedding planner that counts down and shows when to book." },
  { niche: "beauty", name: "Gilded", slug: "gilded", category: "makeup", isPremium: true, description: "Espresso and gold: overlapping about cards, a years collage, a luxury menu and a classes panel." },
  { niche: "beauty", name: "Polish", slug: "polish", category: "nails", isPremium: false, description: "Soft and clean: rounded hero card, menu with add-on chips and a clear 'before you book' box." },
  { niche: "beauty", name: "Lacquer", slug: "lacquer", category: "nails", isPremium: true, description: "Black and tan luxury: tall capitals, experience cards and a shade picker that goes into the booking." },
  { niche: "beauty", name: "Mood", slug: "mood", category: "nails", isPremium: true, description: "Playful pastels: skewed photo strips, mood cards that filter the menu, hearts and inspiration gallery." },
  { niche: "beauty", name: "Tips", slug: "tips", category: "nails", isPremium: true, description: "Chrome and holographic: a 3-step set builder with extras, nail counter and a running estimate." },
  { niche: "beauty", name: "Petal", slug: "petal", category: "nails", isPremium: true, description: "Dreamy blush and blue: giant rounded hero, drifting gallery, soft booking FAQs and sticky-note reviews." },
  { niche: "food", name: "Banquet", slug: "banquet", category: "catering", isPremium: false, description: "Warm and simple: food on an orange swoosh, package cards with what's included, event types and a quote request." },
  { niche: "food", name: "Owambe", slug: "owambe", category: "catering", isPremium: true, description: "Loud party colours: red and yellow blocks, event tabs, a guest-count price estimator and confetti energy." },
  { niche: "food", name: "Aurum", slug: "aurum", category: "catering", isPremium: true, description: "Black and gold, candlelit: an elegant package menu, a past-events gallery and a check-your-date request." },
  { niche: "food", name: "Sprig", slug: "sprig", category: "catering", isPremium: true, description: "Fresh green and white: package cards in green rings, past events in circles, what comes with the food and simple steps." },
  { niche: "food", name: "Platter", slug: "platter", category: "catering", isPremium: true, description: "Warm editorial beige: serif headings, a build-your-menu picker that writes your WhatsApp message, and package prices." },
  { niche: "food", name: "Toque", slug: "toque", category: "catering", isPremium: true, description: "Purple and orange, chef-led: the chef in a big circle, dish pills, a dashed booking path and a cost estimator." },
  { niche: "education", name: "Cohort", slug: "cohort", category: "academy", isPremium: false, description: "Clean and bright: split hero with feature card, course cards with fees and dates, next-class strip and FAQs." },
  { niche: "education", name: "Forge", slug: "forge", category: "academy", isPremium: true, description: "Deep green and lime: photo collage with a spinning Enrol badge, category marquee and curriculum that opens per course." },
  { niche: "education", name: "Prism", slug: "prism", category: "academy", isPremium: true, description: "Teal and orange: highlighted name, floating chips, course tracks you swipe, a class countdown and payment plan picker." },
  { niche: "education", name: "Nova", slug: "nova", category: "academy", isPremium: true, description: "Dark and bold: arched instructor photos, format tabs (online, physical, hybrid), results rail and an enrol sheet." },
  { niche: "education", name: "Chalk", slug: "chalk", category: "tutor", isPremium: false, description: "Warm and friendly: tutor portrait hero, subject chips, qualifications card, rates table and open slots." },
  { niche: "education", name: "Margin", slug: "margin", category: "tutor", isPremium: true, description: "Exercise-book look: ruled paper, red margin, handwritten notes and a lesson builder that fills your WhatsApp message." },
  { niche: "education", name: "Sunny", slug: "sunny", category: "tutor", isPremium: true, description: "Bright yellow and playful: tilted photo cards, level tabs (Primary, JSS, SSS) and a weekly timetable of open slots." },
  { niche: "education", name: "Laurel", slug: "laurel", category: "tutor", isPremium: true, description: "Calm sage and terracotta serif: arched portrait, a grade-improvement chart and an elegant rates card." },
  { niche: "education", name: "Pass", slug: "pass", category: "exams", isPremium: false, description: "Clean blue: hero with a circle frame, exam chips, programme cards, results and simple register steps." },
  { niche: "education", name: "Score", slug: "score", category: "exams", isPremium: true, description: "Scoreboard dark: big score counters from your results, a registration countdown and a try-a-CBT-question demo." },
  { niche: "education", name: "Merit", slug: "merit", category: "exams", isPremium: true, description: "Teal and orange campus feel: photo slider, overlapping feature cards and a timetable by class type." },
  { niche: "education", name: "Summit", slug: "summit", category: "exams", isPremium: true, description: "Soft violet glass: full-photo hero, a syllabus explorer by exam and a register panel with a deadline timer." },
];

async function seedTemplates(strapi: Core.Strapi) {
  const uid = "api::template.template";
  for (const t of DESIGNS) {
    try {
      const existing = await strapi.documents(uid).findFirst({ filters: { slug: t.slug } });
      if (existing) {
        if ((existing as { isPremium?: boolean | null }).isPremium == null) {
          await strapi.documents(uid).update({ documentId: existing.documentId, data: { isPremium: t.isPremium } as never, status: "published" });
        }
        // Redesigned templates: bring the stored description up to date.
        if (t.refreshDescription && (existing as { description?: string }).description !== t.description) {
          await strapi.documents(uid).update({ documentId: existing.documentId, data: { description: t.description } as never, status: "published" });
          strapi.log.info(`[seed] updated description for "${t.slug}"`);
        }
        continue;
      }
      const { refreshDescription: _r, ...fields } = t;
      await strapi.documents(uid).create({
        data: { ...fields, niche: t.niche ?? "agribusiness", tags: [t.niche ?? "agribusiness", t.category] } as never,
        status: "published",
      });
      strapi.log.info(`[seed] created template "${t.slug}"`);
    } catch (err) {
      strapi.log.warn(`[seed] could not seed template "${t.slug}": ${(err as Error).message}`);
    }
  }
}

/**
 * Permissions the site needs, switched on at startup so a fresh database
 * (e.g. a new Railway Postgres) works without clicking through
 * Settings → Users & Permissions. Only adds what's missing; never removes
 * anything set by hand. Controllers still do their own checks (e.g. project
 * find hides other people's sites, update needs an admin login).
 */
const PERMISSIONS: Record<"public" | "authenticated", string[]> = {
  public: [
    "api::template.template.find",
    "api::template.template.findOne",
    "api::project.project.find",
    "api::project.project.create",
    "api::feedback.feedback.create",
    "plugin::upload.content-api.upload",
  ],
  authenticated: [
    "api::template.template.find",
    "api::template.template.findOne",
    "api::template.template.create",
    "api::template.template.update",
    "api::template.template.delete",
    "api::project.project.find",
    "api::project.project.findOne",
    "api::project.project.create",
    "api::project.project.update",
    "api::project.project.delete",
    "api::feedback.feedback.find",
    "api::feedback.feedback.findOne",
    "api::feedback.feedback.create",
    "api::feedback.feedback.delete",
    "plugin::upload.content-api.upload",
    "plugin::users-permissions.user.me",
  ],
};

async function ensurePermissions(strapi: Core.Strapi) {
  for (const [type, actions] of Object.entries(PERMISSIONS)) {
    const role = await strapi.db.query("plugin::users-permissions.role").findOne({ where: { type } });
    if (!role) continue;
    const existing = await strapi.db
      .query("plugin::users-permissions.permission")
      .findMany({ where: { role: role.id }, select: ["action"] });
    const have = new Set(existing.map((p: { action: string }) => p.action));
    for (const action of actions) {
      if (have.has(action)) continue;
      await strapi.db.query("plugin::users-permissions.permission").create({ data: { action, role: role.id } });
      strapi.log.info(`[permissions] ${type}: allowed ${action}`);
    }
  }
}

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensurePermissions(strapi);
    await seedTemplates(strapi);
  },
};
