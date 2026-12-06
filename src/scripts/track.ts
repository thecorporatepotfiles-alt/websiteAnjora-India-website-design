/**
 * Analytics event bus. Components call `track()` without knowing whether GA4
 * or the Meta Pixel are configured or consented to. The analytics component
 * listens for `anjora:track` events and forwards them to the providers that
 * are loaded; when none are, events are simply dropped.
 *
 * Links and buttons can also declare events with `data-track="event_name"`
 * (and optional `data-track-label="…"`), handled by the analytics component.
 */

export type TrackEventName =
  | 'generate_lead' // successful contact / enquiry submission
  | 'form_error' // server-side submission failure
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'cta_click'
  | (string & {});

export interface TrackDetail {
  event: TrackEventName;
  params: Record<string, string | number | boolean | undefined>;
}

export function track(event: TrackEventName, params: TrackDetail['params'] = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<TrackDetail>('anjora:track', { detail: { event, params } }));
}
