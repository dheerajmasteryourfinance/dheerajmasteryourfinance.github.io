// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { showFormStatus } from '../../src/scripts/form-status.ts';

function setup(search, lang = 'en') {
  document.documentElement.lang = lang;
  document.body.innerHTML = '<form data-wg-id="wg-1"><button>Send</button></form><form data-wg-id="wg-2"></form>';
  window.history.replaceState(null, '', `/early-access/${search}`);
}

describe('showFormStatus', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('does nothing without our params', () => {
    setup('');
    expect(showFormStatus()).toBeNull();
    expect(document.querySelector('.wg-form-status')).toBeNull();
  });

  it('shows the thank-you under the submitted form and cleans the address', () => {
    setup('?wg_form=sent&wg_form_id=wg-2');
    const note = showFormStatus();
    expect(note.previousElementSibling.getAttribute('data-wg-id')).toBe('wg-2');
    expect(note.getAttribute('role')).toBe('status');
    expect(note.textContent).toMatch(/Thank you/);
    expect(window.location.search).toBe('');
  });

  it('speaks Dutch on a Dutch page and shows errors as an alert', () => {
    setup('?wg_error=missing_fields&wg_form_id=wg-1', 'nl');
    const note = showFormStatus();
    expect(note.getAttribute('role')).toBe('alert');
    expect(note.textContent).toMatch(/verplichte velden/);
  });

  it('shows the message only once', () => {
    setup('?wg_form=sent');
    showFormStatus();
    window.history.replaceState(null, '', '/early-access/?wg_form=sent');
    expect(showFormStatus()).toBeNull();
    expect(document.querySelectorAll('.wg-form-status')).toHaveLength(1);
  });
});
