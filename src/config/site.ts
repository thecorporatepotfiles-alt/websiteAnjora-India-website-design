/**
 * Site-wide configuration — the one place to edit company details.
 *
 * ⚠️  BEFORE LAUNCH: replace every value marked `TODO(launch)` with the real
 *     details. `npm run check:launch` fails while any placeholder remains.
 */

export const site = {
  name: 'ANJORA INDIA',
  legalName: 'ANJORA INDIA',
  url: 'https://anjoraindia.com',
  domain: 'anjoraindia.com',
  tagline: 'Built to Make Brands Matter.',
  /** Default meta description (≈155 chars). */
  description:
    'ANJORA INDIA is a marketing, advertising, branding and creative company. Strategy, social media, performance ads, content, design and event branding.',
  industry: 'Marketing, Advertising, Branding & Creative Solutions',
  locale: 'en_IN',
  language: 'en-IN',
  foundingCountry: 'IN',
  themeColor: '#17191F',

  /** Who the guidelines say ANJORA works with (Brand Guidelines p.9). */
  audiences: [
    'Startups',
    'Established brands',
    'Hospitality businesses',
    'Event companies',
    'Corporate organisations',
  ],

  contact: {
    /** TODO(launch): confirm the public enquiry inbox. */
    email: 'hello@anjoraindia.com',
    /** TODO(launch): real phone number, as shown to visitors. */
    phoneDisplay: '+91 00000 00000',
    /** TODO(launch): same number in E.164 format for tel: links. */
    phoneE164: '+910000000000',
    /** TODO(launch): WhatsApp Business number — digits only, with country code. */
    whatsappNumber: '910000000000',
    /** Pre-filled WhatsApp greeting. */
    whatsappGreeting: "Hello ANJORA INDIA! I'd like to talk about my brand.",
    /** Shown in the footer and contact page. Add a city once confirmed. */
    location: 'India',
    /** Optional — leave empty to hide. */
    hours: 'Monday to Saturday, 10:00–19:00 IST',
  },

  /**
   * Social profiles. The brand handle is "anjoraindia" on every platform
   * (Brand Guidelines p.12). TODO(launch): confirm each profile is live, and
   * delete any platform you are not using — it disappears from the site.
   */
  social: [
    { id: 'instagram', label: 'Instagram', handle: '@anjoraindia', url: 'https://www.instagram.com/anjoraindia/' },
    { id: 'facebook', label: 'Facebook', handle: 'anjoraindia', url: 'https://www.facebook.com/anjoraindia' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'anjoraindia', url: 'https://www.linkedin.com/company/anjoraindia/' },
    { id: 'youtube', label: 'YouTube', handle: '@anjoraindia', url: 'https://www.youtube.com/@anjoraindia' },
    { id: 'x', label: 'X', handle: '@anjoraindia', url: 'https://x.com/anjoraindia' },
  ],
} as const;

export type SocialId = (typeof site.social)[number]['id'];

/** Primary navigation (brief §4). */
export const primaryNav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/', hasMenu: true },
  { label: 'Portfolio', href: '/portfolio/' },
  { label: 'Our Approach', href: '/our-approach/' },
  { label: 'Contact', href: '/contact/' },
] as const;

/** Main calls to action, reused across the site. */
export const ctas = {
  startProject: { label: 'Start a Project', href: '/start-a-project/' },
  buildBrand: { label: "Let's Build Your Brand", href: '/start-a-project/' },
  exploreServices: { label: 'Explore Our Services', href: '/services/' },
  talk: { label: "Let's Talk", href: '/contact/' },
} as const;

/** Legal / utility links shown in the footer. */
export const legalNav = [{ label: 'Privacy Policy', href: '/privacy-policy/' }] as const;
