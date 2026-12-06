/**
 * Portfolio helpers shared by /portfolio/, /portfolio/<slug>/ and the home
 * page teaser.
 *
 * The portfolio is intentionally empty for the first release (brief §7).
 * To publish a case study, copy src/content/portfolio/_TEMPLATE.md to a new
 * file directly inside src/content/portfolio (no sub-folders: the file name is
 * the URL slug) and set `draft: false`. Every page that lists work switches
 * from its "being curated" state to the real grid automatically, and the
 * portfolio pages drop their `noindex`.
 *
 * Never publish invented projects, clients, testimonials or results.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type PortfolioEntry = CollectionEntry<'portfolio'>;
export type PortfolioCategory = PortfolioEntry['data']['category'];
type Service = CollectionEntry<'services'>;

export interface PortfolioCategoryMeta {
  /** Plural label for chips and filters. */
  label: string;
  /** Singular label for a single case study. */
  singular: string;
  /** What this kind of work covers, in one line. */
  text: string;
  /** Services most often behind this kind of work (service file names). */
  services: string[];
}

/** Category order here is the display order everywhere. */
export const portfolioCategories: Record<PortfolioCategory, PortfolioCategoryMeta> = {
  campaign: {
    label: 'Campaigns',
    singular: 'Campaign',
    text: 'Integrated campaigns, from the first idea to launch, management and optimisation.',
    services: ['creative-campaign-management', 'meta-advertising', 'google-advertising'],
  },
  identity: {
    label: 'Brand identities',
    singular: 'Brand identity',
    text: 'Identity systems: positioning, logo, colour, typography and the guidelines that hold them together.',
    services: ['branding-brand-identity', 'graphic-design'],
  },
  event: {
    label: 'Event branding',
    singular: 'Event branding',
    text: 'Event identities, stage and venue graphics, signage and promotion.',
    services: ['event-branding', 'graphic-design'],
  },
  social: {
    label: 'Social & content',
    singular: 'Social & content',
    text: 'Social media programmes, content series and creator partnerships.',
    services: ['social-media-management', 'social-media-marketing', 'content-marketing', 'influencer-marketing'],
  },
  design: {
    label: 'Design',
    singular: 'Design',
    text: 'Campaign creative, print, packaging and digital design.',
    services: ['graphic-design'],
  },
  video: {
    label: 'Video',
    singular: 'Video',
    text: 'Brand films, reels and edits made for the platforms they live on.',
    services: ['video-editing-production'],
  },
};

export const portfolioCategoryKeys = Object.keys(portfolioCategories) as PortfolioCategory[];

export const portfolioHref = (id: string): string => `/portfolio/${id}/`;

const byOrder = (a: PortfolioEntry, b: PortfolioEntry) =>
  a.data.order - b.data.order || b.data.year - a.data.year || a.data.title.localeCompare(b.data.title);

/** Published (non-draft) case studies, in display order. */
export async function getPublishedWork(): Promise<PortfolioEntry[]> {
  const entries = await getCollection('portfolio', (entry) => !entry.data.draft);
  return entries.sort(byOrder);
}

/** Published case studies marked `featured: true`, for the home page. */
export async function getFeaturedWork(limit = 3): Promise<PortfolioEntry[]> {
  return (await getPublishedWork()).filter((entry) => entry.data.featured).slice(0, limit);
}

/** Resolve service references to entries, silently skipping any that no longer exist. */
export async function resolveServices(refs: PortfolioEntry['data']['services']): Promise<Service[]> {
  const entries = await Promise.all(refs.map((ref) => getEntry(ref)));
  return entries.filter((entry): entry is Service => Boolean(entry));
}
