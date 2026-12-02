// Shows a confirmation (or an error) after the app's form handler sends the visitor back to the page
// with ?wg_form=sent or ?wg_error=... Without it the form just reloads empty and nobody knows it worked.

const TEXT = {
  en: { sent: 'Thank you. Your message has been sent, and we will reply by email.', error: 'Please fill in all required fields before sending.' },
  nl: { sent: 'Bedankt. Je bericht is verzonden en we antwoorden per e-mail.', error: 'Vul alle verplichte velden in voordat je verzendt.' },
} as const;

/** Show the status once, under the form that was submitted, then strip our params from the address. */
export function showFormStatus(doc: Document = document, win: Window = window): HTMLElement | null {
  const params = new URLSearchParams(win.location.search);
  const sent = params.get('wg_form') === 'sent';
  const failed = !!params.get('wg_error');
  if (!sent && !failed) return null;
  if (doc.querySelector('.wg-form-status')) return null;

  const id = params.get('wg_form_id');
  const form = (id ? doc.querySelector(`form[data-wg-id="${CSS.escape(id)}"]`) : null) ?? doc.querySelector('form');
  if (!form) return null;

  const lang = doc.documentElement.lang.toLowerCase().startsWith('nl') ? 'nl' : 'en';
  const note = doc.createElement('p');
  note.className = `wg-form-status wg-form-status-${failed ? 'error' : 'success'}`;
  note.setAttribute('role', failed ? 'alert' : 'status');
  note.textContent = failed ? TEXT[lang].error : TEXT[lang].sent;
  form.insertAdjacentElement('afterend', note);
  note.scrollIntoView?.({ block: 'center' });

  for (const k of ['wg_form', 'wg_error', 'wg_form_id']) params.delete(k);
  const qs = params.toString();
  win.history.replaceState(null, '', win.location.pathname + (qs ? `?${qs}` : '') + win.location.hash);
  return note;
}
