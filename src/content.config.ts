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
 * Text as the portfolio admin (public/admin/config.yml) counts it: trimmed,
 * in characters (Unicode code points), so anything the admin accepts also
 * passes here and a saved project can never break the build.
 */
const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => [...value].length >= min, `Must be at least ${min} character${min === 1 ? '' : 's'}.`)
    .refine((value) => [...value].length <= max, `Must be at most ${max} characters.`);

/**
 * Portfolio — one folder per project: src/content/portfolio/<slug>/index.md
 * (the folder name is the URL: /portfolio/<slug>/) with its images saved
 * next to it, so Astro optimises them. The owner edits these at /admin/
 * (Sveltia CMS); public/admin/config.yml mirrors every rule below, so keep
 * the two in step. Files whose name starts with "_" (e.g. _TEMPLATE.md)
 * are ignored.
 * The id is the folder name exactly as the admin wrote it (Astro's default
 * would re-slugify it and, e.g., drop a "~"), so the admin's "View on Live
 * Site" link always matches the page.
 * Never publish invented projects, clients, testimonials or results.
 */
const portfolio = defineCollection({
  loader: glob({
    pattern: '**/[^_]*.md',
    base: './src/content/portfolio',
    generateId: ({ entry }) => entry.replace(/(?:\/index)?\.md$/, ''),
  }),
  schema: ({ image }) => {
    /** An image stored in the project folder plus its alt text (required whenever there is an image). */
    const picture = z.object({ image: image(), alt: text(1, 150) });
    return z.object({
      title: text(1, 70),
      client: text(1, 80),
      year: z.number().int().min(2000).max(2099),
      summary: text(1, 200),
      services: z.array(reference('services')).default([]),
      category: z.enum(['campaign', 'identity', 'event', 'social', 'design', 'video']),
      /** Optional cover; without one, cards show a typographic panel. */
      cover: picture.optional(),
      /** Optional extra images for the case-study page, in display order. */
      gallery: z.array(picture).max(12).default([]),
      featured: z.boolean().default(false),
      order: z.number().int().default(100),
      draft: z.boolean().default(false),
    });
  },
});

export const collections = { services, portfolio };
