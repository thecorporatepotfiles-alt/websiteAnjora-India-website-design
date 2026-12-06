/**
 * Enquiry forms — progressive enhancement for <form data-enquiry-form>.
 *
 * Without this script the forms still post to /api/enquiry/ and the server
 * redirects. With it:
 *   · inline validation on blur / input and on submit, with an error summary
 *     that takes focus and links to each field
 *   · fetch submission with a "Sending…" state, inline success panel, and
 *     friendly server-error messages with WhatsApp / email fallbacks
 *   · the time-trap stamp, the source page and ?service=<slug> pre-selection
 *   · Cloudflare Turnstile, loaded lazily (only if a site key is configured)
 *   · the floating WhatsApp button steps aside on small screens while the
 *     form is in use, so it never covers the submit button
 */
import { MIN_FILL_MS, TURNSTILE_FIELD } from '@/lib/forms/options';
import { track } from './track';

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Validatable = Control | HTMLFieldSetElement;

interface FieldError {
  el: Validatable;
  message: string;
}

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  getResponse: (id?: string) => string | undefined;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /https?:\/\/|www\./i;
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

const motionOk = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/* ---- Validation ------------------------------------------------------------ */

function validate(el: Validatable): string | null {
  if (el instanceof HTMLFieldSetElement) {
    if (!('required' in el.dataset)) return null;
    return el.querySelector('input:checked') ? null : el.dataset.msgRequired || 'Please choose an option.';
  }

  if (el instanceof HTMLInputElement && el.type === 'checkbox') {
    return el.required && !el.checked ? el.dataset.msgRequired || 'Please tick this box to continue.' : null;
  }

  const value = el.value.trim();
  if (!value) return el.required ? el.dataset.msgRequired || 'Please fill in this field.' : null;

  const min = Number(el.getAttribute('minlength')) || 0;
  if (min && value.length < min) return el.dataset.msgShort || `Please enter at least ${min} characters.`;

  const max = Number(el.getAttribute('maxlength')) || 0;
  if (max && value.length > max) return `Please keep this under ${max.toLocaleString('en-IN')} characters.`;

  if (el instanceof HTMLInputElement) {
    if (el.type === 'email' && !EMAIL_RE.test(value)) {
      return el.dataset.msgFormat || 'Please enter a valid email address.';
    }
    if (el.type === 'tel') {
      const pattern = el.getAttribute('pattern');
      const shapeOk = !pattern || new RegExp(`^(?:${pattern})$`).test(value);
      if (!shapeOk || value.replace(/\D/g, '').length < 7) {
        return el.dataset.msgFormat || 'Please enter a valid phone number.';
      }
    }
    if ((el.name === 'name' || el.name === 'company') && URL_RE.test(value)) {
      return 'Please enter this without a web address.';
    }
  }
  return null;
}

function describedBy(el: HTMLElement, id: string, add: boolean) {
  const ids = new Set((el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean));
  if (add) ids.add(id);
  else ids.delete(id);
  if (ids.size) el.setAttribute('aria-describedby', [...ids].join(' '));
  else el.removeAttribute('aria-describedby');
}

function setError(el: Validatable, message: string | null) {
  const errorId = el.dataset.errorId;
  const errorEl = errorId ? document.getElementById(errorId) : null;
  const textEl = errorEl?.querySelector('[data-error-text]');

  if (el instanceof HTMLFieldSetElement) {
    if (message) el.dataset.invalid = 'true';
    else delete el.dataset.invalid;
  } else if (message) {
    el.setAttribute('aria-invalid', 'true');
  } else {
    el.removeAttribute('aria-invalid');
  }

  if (!errorEl || !textEl || !errorId) return;
  if (message) {
    textEl.textContent = message;
    errorEl.hidden = false;
  } else {
    errorEl.hidden = true;
    textEl.textContent = '';
  }
  describedBy(el, errorId, Boolean(message));
}

function isInvalid(el: Validatable): boolean {
  return el instanceof HTMLFieldSetElement ? el.dataset.invalid === 'true' : el.getAttribute('aria-invalid') === 'true';
}

/** The element that should receive focus for a field (first input of a group). */
function focusTarget(el: Validatable): HTMLElement {
  if (el instanceof HTMLFieldSetElement) {
    return el.querySelector<HTMLInputElement>('input:checked') ?? el.querySelector<HTMLInputElement>('input') ?? el;
  }
  return el;
}

function scrollAndFocus(target: HTMLElement, block: ScrollLogicalPosition = 'center') {
  target.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block });
  target.focus({ preventScroll: true });
}

/* ---- Turnstile (lazy) --------------------------------------------------------- */

let turnstileScript: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  turnstileScript ??= new Promise<void>((resolve, reject) => {
    if (window.turnstile) return resolve();
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      turnstileScript = null;
      reject(new Error('Turnstile failed to load'));
    };
    document.head.append(script);
  });
  return turnstileScript;
}

function setupTurnstile(form: HTMLFormElement) {
  const el = form.querySelector<HTMLElement>('[data-turnstile]');
  const sitekey = el?.dataset.sitekey;
  if (!el || !sitekey) return null;

  let widgetId: string | undefined;
  let rendering: Promise<void> | null = null;

  const ensure = () => {
    rendering ??= loadTurnstile()
      .then(() => {
        if (!window.turnstile || widgetId !== undefined) return;
        widgetId = window.turnstile.render(el, {
          sitekey,
          theme: 'light',
          size: el.clientWidth && el.clientWidth < 300 ? 'compact' : 'flexible',
          'response-field-name': TURNSTILE_FIELD,
        });
      })
      .catch(() => {
        rendering = null;
      });
    return rendering;
  };

  form.addEventListener('focusin', () => void ensure(), { once: true });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          void ensure();
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
  }

  return {
    ensure,
    token(): string {
      const field = form.querySelector<HTMLInputElement>(`input[name="${TURNSTILE_FIELD}"]`);
      return field?.value || (widgetId !== undefined ? window.turnstile?.getResponse(widgetId) : '') || '';
    },
    reset() {
      if (widgetId !== undefined) window.turnstile?.reset(widgetId);
    },
  };
}

/* ---- Floating WhatsApp button guard ------------------------------------------- */

function setupFabGuard(form: HTMLFormElement) {
  const root = document.documentElement;
  const small = window.matchMedia('(max-width: 63.99em)');
  const row = form.querySelector<HTMLElement>('[data-submit-row]');
  let submitVisible = false;
  let focusWithin = false;
  let owned = false;

  const apply = () => {
    const hide = small.matches && !form.hidden && (submitVisible || focusWithin);
    if (hide) {
      root.dataset.fab = 'hidden';
      owned = true;
    } else if (owned) {
      if (root.dataset.fab === 'hidden') delete root.dataset.fab;
      owned = false;
    }
  };

  if (row && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      submitVisible = Boolean(entry?.isIntersecting);
      apply();
    }).observe(row);
  }
  form.addEventListener('focusin', () => {
    focusWithin = true;
    apply();
  });
  form.addEventListener('focusout', (event) => {
    if (!form.contains(event.relatedTarget as Node | null)) {
      focusWithin = false;
      apply();
    }
  });
  small.addEventListener('change', apply);
  return apply;
}

/* ---- One form ------------------------------------------------------------------ */

function enhance(form: HTMLFormElement) {
  form.dataset.enhanced = '';
  form.noValidate = true;

  const formType = form.dataset.enquiryForm ?? 'contact';
  const root = form.closest<HTMLElement>('[data-enquiry]') ?? form.parentElement!;
  const summary = form.querySelector<HTMLElement>('[data-summary]');
  const summaryList = form.querySelector<HTMLElement>('[data-summary-list]');
  const summaryTitle = form.querySelector<HTMLElement>('[data-summary-title]');
  const alert = form.querySelector<HTMLElement>('[data-alert]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]');
  const success = root.querySelector<HTMLElement>('[data-success]');
  const startedField = form.querySelector<HTMLInputElement>('[data-started-at]');
  const pageField = form.querySelector<HTMLInputElement>('[data-page-field]');
  const fields = Array.from(form.querySelectorAll<Validatable>('[data-error-id]'));

  let startedAt = Date.now();
  let busy = false;
  if (startedField) startedField.value = String(startedAt);

  const turnstile = setupTurnstile(form);
  const fabGuard = setupFabGuard(form);

  /* -- Counters -- */
  const counters = Array.from(form.querySelectorAll<HTMLElement>('[data-counter-for]')).map((counter) => {
    const control = document.getElementById(counter.dataset.counterFor ?? '') as HTMLTextAreaElement | null;
    const update = () => {
      if (!control) return;
      const max = control.maxLength > 0 ? control.maxLength : 0;
      const n = control.value.length;
      counter.textContent = `${n.toLocaleString('en-IN')} / ${max.toLocaleString('en-IN')}`;
      counter.dataset.state = max && n > max * 0.9 ? 'near' : '';
    };
    control?.addEventListener('input', update);
    update();
    return update;
  });

  /* -- ?service=<slug> pre-selection -- */
  const params = new URLSearchParams(location.search);
  params
    .getAll('service')
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean)
    .forEach((slug) => {
      const box = form.querySelector<HTMLInputElement>(`input[name="services"][value="${CSS.escape(slug)}"]`);
      if (box) box.checked = true;
    });

  /* -- Summary & alert -- */
  const hideSummary = () => {
    if (summary) summary.hidden = true;
  };

  const showSummary = (errors: FieldError[]) => {
    if (!summary || !summaryList) return;
    summaryList.replaceChildren(
      ...errors.map(({ el, message }) => {
        const target = focusTarget(el);
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${target.id || el.id}`;
        a.textContent = message;
        a.addEventListener('click', (event) => {
          event.preventDefault();
          scrollAndFocus(target);
        });
        li.append(a);
        return li;
      }),
    );
    if (summaryTitle) {
      summaryTitle.textContent =
        errors.length === 1 ? 'Please check one thing:' : `Please check these ${errors.length} things:`;
    }
    summary.hidden = false;
    summary.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'center' });
    summary.focus({ preventScroll: true });
  };

  const hideAlert = () => alert?.classList.remove('is-active');

  const showAlert = (code: string, focus = true) => {
    if (!alert) return;
    const known = alert.querySelector(`[data-alert-msg="${CSS.escape(code)}"]`) ? code : 'send-failed';
    alert.querySelectorAll<HTMLElement>('[data-alert-msg]').forEach((m) => {
      m.classList.toggle('is-active', m.dataset.alertMsg === known);
    });
    alert.classList.add('is-active');
    if (focus) {
      alert.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'center' });
      alert.focus({ preventScroll: true });
    }
  };

  /* -- Arriving from a no-JS redirect with ?error=<code> -- */
  const urlError = params.get('error');
  if (urlError && /^[a-z-]{2,20}$/.test(urlError)) {
    showAlert(urlError, location.hash.startsWith('#enquiry-error-'));
    params.delete('error');
    const query = params.toString();
    history.replaceState(history.state, '', `${location.pathname}${query ? `?${query}` : ''}`);
  }
  if (pageField) pageField.value = `${location.pathname}${location.search}`.slice(0, 200);

  /* -- Inline validation -- */
  const ownerOf = (target: EventTarget | null): Validatable | undefined => {
    if (!(target instanceof Element)) return undefined;
    const group = target.closest<HTMLFieldSetElement>('fieldset[data-error-id]');
    if (group) return group;
    return fields.find((f) => f === target);
  };

  form.addEventListener('focusout', (event) => {
    const field = ownerOf(event.target);
    if (!field) return;
    // For groups, wait until focus leaves the whole group.
    if (field instanceof HTMLFieldSetElement && field.contains(event.relatedTarget as Node | null)) return;
    const hasValue =
      field instanceof HTMLFieldSetElement
        ? Boolean(field.querySelector('input:checked'))
        : field instanceof HTMLInputElement && field.type === 'checkbox'
          ? field.checked
          : field.value.trim() !== '';
    if (hasValue || isInvalid(field) || 'submitted' in form.dataset) setError(field, validate(field));
  });

  const revalidate = (event: Event) => {
    const field = ownerOf(event.target);
    if (field && isInvalid(field)) setError(field, validate(field));
  };
  form.addEventListener('input', revalidate);
  form.addEventListener('change', revalidate);

  /* -- Busy state -- */
  const setBusy = (on: boolean) => {
    busy = on;
    if (submit) {
      if (on) {
        submit.setAttribute('aria-busy', 'true');
        submit.setAttribute('aria-disabled', 'true');
      } else {
        submit.removeAttribute('aria-busy');
        submit.removeAttribute('aria-disabled');
      }
    }
    form.toggleAttribute('aria-busy', on);
    if (status) status.textContent = on ? 'Sending your enquiry…' : '';
  };

  /* -- Success -- */
  const onSuccess = () => {
    const data = new FormData(form);
    track('generate_lead', {
      form_type: formType,
      services: data.getAll('services').join(',') || undefined,
      budget: (data.get('budget') as string) || undefined,
      timeline: (data.get('timeline') as string) || undefined,
      contact_method: (data.get('contactMethod') as string) || undefined,
    });

    if (!success) {
      // No success panel on the page: fall back to the thank-you page.
      location.assign(`/thank-you/?type=${formType}`);
      return;
    }
    const title = success.querySelector<HTMLElement>('[data-success-title]');
    const firstName = String(data.get('name') ?? '')
      .trim()
      .split(/\s+/)[0]
      ?.slice(0, 24);
    if (title) title.textContent = firstName ? `Thank you, ${firstName}.` : (title.dataset.defaultTitle ?? 'Thank you.');

    form.hidden = true;
    success.hidden = false;
    fabGuard();
    if (title) {
      success.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'center' });
      title.focus({ preventScroll: true });
    }
  };

  success?.querySelector('[data-success-again]')?.addEventListener('click', () => {
    form.reset();
    fields.forEach((f) => setError(f, null));
    hideSummary();
    hideAlert();
    delete form.dataset.submitted;
    counters.forEach((update) => update());
    startedAt = Date.now();
    if (startedField) startedField.value = String(startedAt);
    turnstile?.reset();
    success.hidden = true;
    form.hidden = false;
    fabGuard();
    const first = fields[0];
    if (first) scrollAndFocus(focusTarget(first));
  });

  /* -- Submit -- */
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    form.dataset.submitted = '';
    hideAlert();

    const errors: FieldError[] = [];
    for (const el of fields) {
      const message = validate(el);
      setError(el, message);
      if (message) errors.push({ el, message });
    }
    if (errors.length) {
      showSummary(errors);
      return;
    }
    hideSummary();

    if (turnstile && !turnstile.token()) {
      void turnstile.ensure();
      showAlert('verification');
      return;
    }

    setBusy(true);
    // Never trip the server's time trap for a genuine (fast) visitor.
    const elapsed = Date.now() - startedAt;
    if (elapsed < MIN_FILL_MS) await wait(MIN_FILL_MS - elapsed + 200);

    let response: Response;
    let data: { ok?: boolean; code?: string; fieldErrors?: Record<string, string> } | null = null;
    try {
      response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      });
      data = await response.json().catch(() => null);
    } catch {
      setBusy(false);
      track('form_error', { form_type: formType, error_code: 'network' });
      turnstile?.reset();
      showAlert('network');
      return;
    }
    setBusy(false);

    if (response.ok && data?.ok) {
      onSuccess();
      return;
    }

    const code = data?.code ?? (response.status === 429 ? 'rate-limit' : 'send-failed');
    track('form_error', { form_type: formType, error_code: code, status: response.status });
    turnstile?.reset();

    // Field-level problems found by the server: show them inline.
    const serverErrors: FieldError[] = [];
    for (const [name, message] of Object.entries(data?.fieldErrors ?? {})) {
      const el = fields.find((f) =>
        f instanceof HTMLFieldSetElement ? f.dataset.group === name : (f as Control).name === name,
      );
      if (el) {
        setError(el, message);
        serverErrors.push({ el, message });
      }
    }
    if (serverErrors.length) {
      showSummary(serverErrors);
      return;
    }
    showAlert(code);
  });
}

/** Enhance every enquiry form on the page (safe to call more than once). */
export function initEnquiryForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-enquiry-form]').forEach((form) => {
    if (!('enhanced' in form.dataset)) enhance(form);
  });
}
