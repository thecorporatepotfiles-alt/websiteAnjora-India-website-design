/**
 * Brand story content shared by the home page and inner pages.
 * Values come from the Brand Guidelines p.2. "The six-letter philosophy is a
 * creative device, not a literal Sanskrit expansion of the name" — and the
 * inspiration stays subtle: Indian in spirit, international in presentation,
 * never like a religious organisation.
 */

import type { IconName } from '@/components/ui/icons';

export interface BrandValue {
  letter: string;
  name: string;
  devanagari: string;
  meaning: string;
  inPractice: string;
}

export const brandValues: BrandValue[] = [
  {
    letter: 'A',
    name: 'Atmabal',
    devanagari: 'आत्मबल',
    meaning: 'Inner strength and confidence.',
    inPractice: 'We bring conviction to every brief, and the confidence to recommend what is right rather than what is easy.',
  },
  {
    letter: 'N',
    name: 'Nishtha',
    devanagari: 'निष्ठा',
    meaning: 'Dedication and commitment.',
    inPractice: 'We commit fully to your goals and stay with the work until it is done properly.',
  },
  {
    letter: 'J',
    name: 'Gyan',
    devanagari: 'ज्ञान',
    meaning: 'Knowledge, wisdom and intelligence.',
    inPractice: 'Research, insight and craft inform every decision we make.',
  },
  {
    letter: 'O',
    name: 'Om',
    devanagari: 'ॐ',
    meaning: 'Positive energy and universal consciousness.',
    inPractice: 'We bring positive energy to every partnership and keep the bigger picture in view.',
  },
  {
    letter: 'R',
    name: 'Ram Bhakti',
    devanagari: 'रामभक्ति',
    meaning: 'Faith, loyalty and devotion.',
    inPractice: 'We stay loyal to the brands we partner with and faithful to the promises we make.',
  },
  {
    letter: 'A',
    name: 'Abhaya',
    devanagari: 'अभय',
    meaning: 'Fearlessness and courage.',
    inPractice: 'We are not afraid of bold ideas, or of honest conversations.',
  },
];

export interface ApproachStage {
  number: string;
  title: string;
  icon: IconName;
  summary: string;
  activities: string[];
}

/** Our four-stage process (brief §3, Section 6). */
export const approachStages: ApproachStage[] = [
  {
    number: '01',
    title: 'Discover',
    icon: 'discover',
    summary:
      'We listen first. We learn your business, your audience, your competitors and what success looks like for you.',
    activities: [
      'Business and brand understanding',
      'Audience and competitor research',
      'Audit of current channels and assets',
      'Goals and success measures',
    ],
  },
  {
    number: '02',
    title: 'Strategise',
    icon: 'strategise',
    summary:
      'We turn insight into a clear plan: positioning, messaging, channels, creative direction and a prioritised roadmap.',
    activities: [
      'Positioning and messaging',
      'Channel and media planning',
      'Creative direction',
      'Roadmap and measurable goals',
    ],
  },
  {
    number: '03',
    title: 'Create',
    icon: 'create',
    summary:
      'We bring the plan to life with design, content, video and campaigns crafted to look premium and perform.',
    activities: [
      'Identity and design',
      'Content and video production',
      'Campaign build and setup',
      'Quality checks and approvals',
    ],
  },
  {
    number: '04',
    title: 'Grow',
    icon: 'grow',
    summary:
      'We launch, measure and refine. Every campaign teaches us something we use to take your brand further.',
    activities: [
      'Launch and management',
      'Tracking and reporting',
      'Testing and optimisation',
      'Scaling what works',
    ],
  },
];

export interface WhyPoint {
  title: string;
  text: string;
  icon: IconName;
}

/** Why ANJORA? (brief §3, Section 4). */
export const whyPoints: WhyPoint[] = [
  {
    title: 'Strategy-led execution',
    text: 'Every piece of work starts with a clear objective and a plan to reach it.',
    icon: 'strategy',
  },
  {
    title: 'Creative-first thinking',
    text: 'Ideas that stand out, crafted to the standard a serious brand deserves.',
    icon: 'creative',
  },
  {
    title: 'Performance-focused marketing',
    text: 'We track what matters and optimise for real business outcomes, not vanity numbers.',
    icon: 'performance',
  },
  {
    title: 'Integrated solutions',
    text: 'Marketing, advertising, content, design and events under one roof, working as one.',
    icon: 'integrated',
  },
  {
    title: 'Strong visual storytelling',
    text: 'Design and video that make people stop, feel something and remember you.',
    icon: 'storytelling',
  },
  {
    title: 'Transparent communication',
    text: 'Clear plans, honest updates and reporting you can actually understand.',
    icon: 'transparency',
  },
];
