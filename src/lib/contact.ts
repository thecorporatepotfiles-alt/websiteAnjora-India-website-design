import { site } from '@/config/site';

/** WhatsApp click-to-chat URL with an optional pre-filled message. */
export function whatsappUrl(message: string = site.contact.whatsappGreeting): string {
  const params = new URLSearchParams({ text: message });
  return `https://wa.me/${site.contact.whatsappNumber}?${params.toString()}`;
}

/** WhatsApp message tailored to a service page. */
export function whatsappServiceMessage(serviceTitle: string): string {
  return `Hello ANJORA INDIA! I'd like to know more about ${serviceTitle}.`;
}

/** tel: link for click-to-call. */
export function telUrl(): string {
  return `tel:${site.contact.phoneE164}`;
}

/** mailto: link with an optional subject. */
export function mailtoUrl(subject?: string): string {
  if (!subject) return `mailto:${site.contact.email}`;
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`;
}

/** Social profiles — used by the footer, contact page and structured data. */
export const socialProfiles = site.social;
