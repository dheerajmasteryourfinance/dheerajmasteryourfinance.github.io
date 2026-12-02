// Strings for the motion pieces (floating cards, sticky early-access bar).
import type { Locale } from './index.ts';

export const MOTION: Record<Locale, { chips: [string, string, string]; sticky: string; stickyCta: string }> = {
  en: {
    chips: ['New form entry', 'Email sent', 'Site published'],
    sticky: 'Webgnr is opening to a few businesses at a time',
    stickyCta: 'Request early access',
  },
  nl: {
    chips: ['Formulier ontvangen', 'E-mail verzonden', 'Site gepubliceerd'],
    sticky: 'Webgnr opent voor een paar bedrijven tegelijk',
    stickyCta: 'Vraag vroege toegang aan',
  },
};
