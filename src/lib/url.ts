/** Prefix an internal path with the configured base path. */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^https?:\/\//.test(path)) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export const STAGES = {
  plan: { label: 'Plan & save', blurb: 'Choose coverage and set money aside' },
  before: { label: 'Before care', blurb: 'Know costs and options ahead of time' },
  during: { label: 'At the appointment', blurb: 'Speak up about cost with confidence' },
  after: { label: 'After care & bills', blurb: 'Check, lower, or get help with bills' },
} as const;
