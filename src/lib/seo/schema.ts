/**
 * JSON-LD structured data builders (schema.org).
 * Only facts we can stand behind — no invented ratings, reviews or addresses.
 */
import { site } from '@/config/site';

const base = site.url;
export const ORG_ID = `${base}/#organization`;
export const WEBSITE_ID = `${base}/#website`;

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    legalName: site.legalName,
    url: `${base}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${base}/favicon-512.png`,
      width: 512,
      height: 512,
    },
    image: `${base}/og/anjora-india-og.png`,
    slogan: site.tagline,
    description: site.description,
    email: site.contact.email,
    telephone: site.contact.phoneE164,
    areaServed: { '@type': 'Country', name: 'India' },
    address: { '@type': 'PostalAddress', addressCountry: site.foundingCountry },
    knowsAbout: [
      'Social media management',
      'Social media marketing',
      'Meta advertising',
      'Google advertising',
      'Influencer marketing',
      'Content marketing',
      'Graphic design',
      'Video editing and production',
      'Creative campaign management',
      'Branding and brand identity',
      'Event branding',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: site.contact.email,
        telephone: site.contact.phoneE164,
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
      },
    ],
    sameAs: site.social.map((s) => s.url),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${base}/`,
    name: site.name,
    description: site.description,
    inLanguage: site.language,
    publisher: { '@id': ORG_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.path, base).href,
    })),
  };
}

export function serviceSchema(opts: { name: string; description: string; path: string; serviceType: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: new URL(opts.path, base).href,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'India' },
  };
}

export function webPageSchema(opts: { name: string; description: string; path: string; type?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'WebPage',
    name: opts.name,
    description: opts.description,
    url: new URL(opts.path, base).href,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    inLanguage: site.language,
  };
}
