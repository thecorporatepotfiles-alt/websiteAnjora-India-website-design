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
    /** Public enquiry inbox (Google Workspace). */
    email: 'inquiry@anjoraindia.com',
    /** Phone number as shown to visitors. */
    phoneDisplay: '+91 82503 77707',
    /** Same number in E.164 format for tel: links. */
    phoneE164: '+918250377707',
    /** WhatsApp number — digits only, with country code (used for wa.me links). */
    whatsappNumber: '918250377707',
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

/**
 * The free 15-minute consultation visitors can book at /book-a-call/.
 * Times are offered in India Standard Time; visitors elsewhere also see
 * their own local time. Edit the hours, days and notice period here.
 */
export const consultation = {
  /** Length of the call, in minutes. */
  minutes: 15,
  path: '/book-a-call/',
  /** All times below are in this zone (IST, UTC+05:30, no daylight saving). */
  timeZone: 'Asia/Kolkata',
  timeZoneLabel: 'IST',
  utcOffset: '+05:30',
  /** Days calls are offered: 0 = Sunday … 6 = Saturday. */
  weekdays: [1, 2, 3, 4, 5, 6],
  /** First and last start times offered each day (24-hour, IST). */
  firstSlot: '10:00',
  lastSlot: '18:30',
  /** Minutes between offered start times. */
  slotStepMinutes: 30,
  /** How many days ahead visitors can choose (today counts as day 0). */
  daysAhead: 14,
  /** Earliest bookable slot is at least this many hours from now. */
  minNoticeHours: 3,
  /** How visitors can take the call. */
  callMethods: [
    { value: 'phone', label: 'Phone call' },
    { value: 'whatsapp', label: 'WhatsApp call' },
    { value: 'video', label: 'Video call (Google Meet)' },
  ],
  /** Shown after a request is sent. Keep it to a promise you can keep. */
  confirmationNote: 'We will confirm your time by WhatsApp or email, usually within one working day.',
  /**
   * Optional: who visitors will speak with, e.g. { name: 'Your Name', role: 'Founder' }.
   * Leave both empty to say "our team" instead.
   */
  host: { name: '', role: '' },
  /**
   * Optional: a scheduling link (Calendly, Cal.com, Google Calendar
   * appointment page). When set, /book-a-call/ also offers "Pick a time
   * instantly" next to the request form. Leave empty to use the form only.
   */
  schedulerUrl: '',
} as const;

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
  bookCall: { label: 'Book a Free Call', href: '/book-a-call/' },
} as const;

/** Legal / utility links shown in the footer. */
export const legalNav = [{ label: 'Privacy Policy', href: '/privacy-policy/' }] as const;
