/**
 * Small helpers shared by the service components and pages.
 * Category labels live in src/data/services-meta.ts; the short category
 * introductions used by the services index filter live here.
 */
import type { CollectionEntry } from 'astro:content';
import { icons, type IconName } from '@/components/ui/icons';
import { serviceCategories, type ServiceCategory } from '@/data/services-meta';

export type Service = CollectionEntry<'services'>;
export type CategoryFilter = ServiceCategory | 'all';

export const categoryKeys = Object.keys(serviceCategories) as ServiceCategory[];

/** One line per category, shown under the services filter. */
export const categoryIntros: Record<CategoryFilter, string> = {
  all: 'Marketing, advertising, content, design, brand identity and event creative, planned together and delivered by one team.',
  growth:
    'Social media, paid advertising and creator partnerships that build visibility and bring the right people to your brand.',
  content: 'Content strategy, storytelling and video that give people a reason to stop, watch and remember you.',
  brand: 'Identity, design, campaigns and event creative that make your business recognisable, credible and consistent.',
};

export const pad2 = (n: number): string => String(n).padStart(2, '0');

export const serviceHref = (id: string): string => `/services/${id}/`;

export const startProjectHref = (id: string): string => `/start-a-project/?service=${encodeURIComponent(id)}`;

/** Resolve a service's icon name, falling back safely if the content has a typo. */
export const serviceIcon = (name: string): IconName => (name in icons ? name : 'svc-design') as IconName;

export const sortServices = (list: Service[]): Service[] => [...list].sort((a, b) => a.data.order - b.data.order);

export function categoryCounts(list: Service[]) {
  return categoryKeys.map((key) => ({
    key,
    label: serviceCategories[key].label,
    count: list.filter((s) => s.data.category === key).length,
  }));
}

const WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
  'Twenty',
];

/** "Eleven" for 11 — keeps headings honest when services are added or removed. */
export const numberWord = (n: number): string => WORDS[n] ?? String(n);
