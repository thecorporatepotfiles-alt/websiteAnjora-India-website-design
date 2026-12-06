import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Services — one Markdown file per service in src/content/services.
 * The file name is the URL slug: /services/<file-name>/.
 * To add a service: copy an existing file, change the frontmatter and body.
 */
const services = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/services' }),
  schema: z.object({
    /** Full service name, e.g. "Graphic Design & Creative Solutions". */
    title: z.string(),
    /** Compact name for cards, menus and the footer. */
    shortTitle: z.string(),
    /** Display order (1 = first). */
    order: z.number().int().positive(),
    category: z.enum(['growth', 'content', 'brand']),
    /** Icon name from src/components/ui/icons.ts (svc-*). */
    icon: z.string().startsWith('svc-'),
    /** One line for service cards (≤ 140 characters). */
    summary: z.string().max(140),
    /** Large statement on the service page. */
    headline: z.string(),
    /** Lead paragraph on the service page. */
    intro: z.string(),
    /** What's included — shown as a checklist. */
    includes: z.array(z.string()).min(3),
    /** Three outcomes the service is designed to deliver. */
    outcomes: z
      .array(z.object({ title: z.string(), text: z.string() }))
      .length(3),
    /** Related services (file names / slugs). */
    related: z.array(reference('services')).max(3).default([]),
    seo: z.object({
      title: z.string().max(70),
      description: z.string().min(70).max(170),
    }),
  }),
});

/**
 * Portfolio — intentionally empty for the first release (brief §7).
 * Add case studies as Markdown files in src/content/portfolio; see
 * src/content/portfolio/_TEMPLATE.md. Files starting with "_" are ignored.
 * Never publish invented projects, clients, testimonials or results.
 */
const portfolio = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string(),
      year: z.number().int(),
      summary: z.string().max(200),
      services: z.array(reference('services')).default([]),
      category: z.enum(['campaign', 'identity', 'event', 'social', 'design', 'video']),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
      order: z.number().int().default(100),
      draft: z.boolean().default(false),
    }),
});

export const collections = { services, portfolio };
