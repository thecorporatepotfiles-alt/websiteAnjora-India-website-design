/** Service categories — shows ANJORA is more than a social media agency. */
export const serviceCategories = {
  growth: { label: 'Social & Performance', short: 'Social & Performance' },
  content: { label: 'Content & Production', short: 'Content & Production' },
  brand: { label: 'Brand & Creative', short: 'Brand & Creative' },
} as const;

export type ServiceCategory = keyof typeof serviceCategories;
