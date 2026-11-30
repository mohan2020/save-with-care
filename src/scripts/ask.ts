/**
 * Save with Care — private, in-browser question answering.
 *
 * 1. Retrieval: a MiniSearch index over every guide section, FAQ, glossary term, tool and script
 *    (built at compile time into /search-index.json). Runs entirely on the user's device.
 * 2. Optional generation: if the browser exposes a built-in on-device language model
 *    (the W3C-incubated Prompt API, `LanguageModel`, e.g. Gemini Nano in desktop Chrome),
 *    the user can opt in to a short summary grounded ONLY in the retrieved passages.
 *    No question text is ever sent to a server.
 */
import MiniSearch, { type SearchResult } from 'minisearch';

type Doc = {
  id: string;
  type: 'guide' | 'faq' | 'term' | 'tool' | 'script';
  title: string;
  section: string;
  text: string;
  url: string;
  keywords: string;
};
type Hit = SearchResult & Doc;

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const href = (u: string) => (/^https?:/.test(u) ? u : BASE + u);

const STOP = new Set(
  'a an and are as at be but by can could do does for from get got how i i\'m if in into is it its me my of on or our so than that the their them then there these they this to was we what when where which who why will with would you your am im ive about any been have has had just want need please tell know there\'s'.split(' '),
);

// Everyday words → the terms our guides use.
const SYNONYMS: [RegExp, string][] = [
  [/\b(can'?t|cannot|unable to|struggling to) (pay|afford)|too expensive|broke|no money/i, 'financial assistance charity care payment plan afford'],
  [/\bcharity\b/i, 'financial assistance'],
  [/\b(wrong|mistake|error|overcharg\w*|double.?bill\w*|incorrect)\b/i, 'check bill itemized EOB dispute'],
  [/\b(rx|meds?|medications?|pills?|drugs?)\b/i, 'prescription medicine'],
  [/\b(cheap\w*|lower|save money|reduce|cut)\b/i, 'lower cost discount'],
  [/\b(doc|doctor|physician|nurse|clinician|provider)s?\b/i, 'provider doctor'],
  [/\bout.of.network|balance bill\w*|surprise\b/i, 'no surprises act surprise bill'],
  [/\buninsured|no insurance|self.?pay|cash\b/i, 'good faith estimate uninsured self-pay'],
  [/\bobamacare|aca|marketplace|exchange|healthcare\.gov\b/i, 'marketplace open enrollment premium tax credit'],
  [/\bsubsid\w*\b/i, 'premium tax credit'],
  [/\bcollect\w*|credit (score|report)|debt\b/i, 'collections credit report medical debt'],
  [/\bdenied|denial|reject\w*\b/i, 'appeal denied claim'],
  [/\bsign up|enroll\w*|deadline\b/i, 'open enrollment'],
  [/\bprice|cost|how much\b/i, 'price cost estimate'],
  [/\bmri|ct scan|x-?ray|imaging|lab|blood test|colonoscopy\b/i, 'compare prices test imaging'],
  [/\bsay|words|script|ask (my|the)\b/i, 'what to say script'],
  [/\bchronic|diabetes|blood pressure|heart|copd|asthma\b/i, 'chronic condition plan next year'],
];

let ms: MiniSearch<Doc> | null = null;
let loading: Promise<void> | null = null;

function load(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    const res = await fetch(`${BASE}/search-index.json`);
    const docs: Doc[] = await res.json();
    ms = new MiniSearch<Doc>({
      fields: ['title', 'section', 'text', 'keywords'],
      storeFields: ['id', 'type', 'title', 'section', 'text', 'url'],
      processTerm: (t) => {
        const w = t.toLowerCase().replace(/[’']/g, '');
        return STOP.has(w) || w.length < 2 ? null : w;
      },
      searchOptions: {
        boost: { title: 3, keywords: 2, section: 1.5, text: 1 },
        fuzzy: (term) => (term.length > 4 ? 0.2 : false),
        prefix: (term) => term.length > 3,
        combineWith: 'OR',
      },
    });
    ms.addAll(docs);
  })();
  return loading;
}

function expand(q: string): string {
  let extra = '';
  for (const [re, add] of SYNONYMS) if (re.test(q)) extra += ' ' + add;
  return q + extra;
}

function search(q: string): Hit[] {
  if (!ms) return [];
  const raw = ms.search(expand(q), {
    boostDocument: (_id, _term, stored) => (stored?.type === 'faq' ? 1.5 : stored?.type === 'guide' ? 1.1 : 0.9),
  }) as Hit[];
  return raw;
}

/* ---------- rendering helpers ---------- */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function excerpt(text: string, terms: string[], len = 230): string {
  const lower = text.toLowerCase();
  let pos = -1;
  for (const t of terms) {
    const i = lower.indexOf(t.toLowerCase());
    if (i !== -1 && (pos === -1 || i < pos)) pos = i;
  }
  let start = Math.max(0, pos - 60);
  if (start > 0) start = text.indexOf(' ', start) + 1;
  let out = text.slice(start, start + len);
  if (start + len < text.length) out = out.replace(/\s+\S*$/, '') + '…';
  if (start > 0) out = '…' + out;
  let html = esc(out);
  const uniq = [...new Set(terms.filter((t) => t.length > 2))].sort((a, b) => b.length - a.length);
  if (uniq.length) {
    const re = new RegExp(`\\b(${uniq.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    html = html.replace(re, '<mark>$1</mark>');
  }
  return html;
}

const typeLabel: Record<Doc['type'], string> = { guide: 'Guide', faq: 'Quick answer', term: 'Glossary', tool: 'Free tool', script: 'What to say' };

/* ---------- on-device AI (optional) ---------- */
// The Prompt API is experimental; type it loosely.
type LM = {
  availability: (o?: unknown) => Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>;
  create: (o?: unknown) => Promise<LMSession>;
};
type LMSession = { promptStreaming: (p: string) => AsyncIterable<string>; clone: () => Promise<LMSession>; destroy: () => void };

const LM_OPTS = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
};
const SYSTEM = `You are the Save with Care assistant. You help people in the United States understand and manage the cost of their health care.
Rules:
- Answer ONLY using the numbered sources you are given. If they do not answer the question, say "I'm not sure — the guides below may help" and stop.
- Write in plain, warm language at about an 8th-grade reading level. Use 2–5 short sentences or a few bullet points.
- Cite sources in square brackets like [1] or [2] right after the facts they support.
- Do not diagnose or give medical advice. Do not ask for personal information.
- When a decision depends on someone's specific plan, tell them to check with their health plan or benefits office.`;

let aiOn = false;
let baseSession: LMSession | null = null;

function getLM(): LM | null {
  const g = globalThis as unknown as { LanguageModel?: LM };
  return g.LanguageModel ?? null;
}

async function setupAI(statusEl: HTMLElement) {
  const LM = getLM();
  if (!LM) return; // Browser has no built-in model: retrieval-only mode, nothing to show.
  let avail: string;
  try { avail = await LM.availability(LM_OPTS); } catch { return; }
  if (avail === 'unavailable') return;
  statusEl.hidden = false;
  const label = avail === 'available'
    ? 'Your browser has a private, on-device AI model.'
    : 'Your browser can download a private, on-device AI model (one time, done by your browser).';
  statusEl.innerHTML = `<label style="display:inline-flex;gap:.5rem;align-items:center;cursor:pointer">
    <input type="checkbox" id="ai-toggle" style="width:1.1rem;height:1.1rem;accent-color:var(--brand)">
    <span><strong>Add on-device AI summaries.</strong> ${label} Nothing leaves your computer.</span></label>
    <span id="ai-progress"></span>`;
  const toggle = statusEl.querySelector<HTMLInputElement>('#ai-toggle')!;
  const prog = statusEl.querySelector<HTMLElement>('#ai-progress')!;
  toggle.addEventListener('change', async () => {
    aiOn = toggle.checked;
    if (aiOn && !baseSession) {
      try {
        prog.textContent = ' Getting the model ready…';
        baseSession = await LM.create({
          ...LM_OPTS,
          initialPrompts: [{ role: 'system', content: SYSTEM }],
          monitor(m: EventTarget) {
            m.addEventListener('downloadprogress', (e) => {
              const loaded = (e as unknown as { loaded: number }).loaded;
              prog.textContent = ` Downloading model… ${Math.round(loaded * 100)}%`;
            });
          },
        });
        prog.textContent = ' Ready.';
      } catch (err) {
        prog.textContent = ' Sorry — the on-device model could not start on this device.';
        toggle.checked = false; aiOn = false;
        console.warn(err);
      }
    }
  });
}

async function summarize(q: string, hits: Hit[], el: HTMLElement) {
  if (!baseSession) return;
  const sources = hits.slice(0, 5);
  const ctx = sources
    .map((h, i) => `[${i + 1}] ${h.title} — ${h.section}: ${h.text.slice(0, 700)}`)
    .join('\n\n');
  el.hidden = false;
  const out = el.querySelector<HTMLElement>('.ai-out')!;
  out.textContent = 'Thinking…';
  let session: LMSession | null = null;
  try {
    session = await baseSession.clone();
    let text = '';
    for await (const chunk of session.promptStreaming(`Question: ${q}\n\nSources:\n${ctx}`)) {
      // Older Chrome builds stream the full text so far; newer ones stream deltas.
      text = chunk.startsWith(text) && text ? chunk : text + chunk;
      out.innerHTML = esc(text)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\[(\d)\]/g, (m, n) => {
          const s = sources[Number(n) - 1];
          return s ? `<a href="${esc(href(s.url))}" title="${esc(s.title)}">[${n}]</a>` : m;
        });
    }
  } catch (err) {
    out.textContent = 'The on-device AI could not answer this one. The matching guides are below.';
    console.warn(err);
  } finally {
    session?.destroy();
  }
}

/* ---------- main ---------- */
export function initAsk() {
  const form = document.getElementById('ask-form') as HTMLFormElement;
  const input = document.getElementById('ask-input') as HTMLInputElement;
  const thread = document.getElementById('thread')!;
  const status = document.getElementById('ai-status')!;
  void load();
  void setupAI(status);

  async function ask(q: string) {
    q = q.trim();
    if (!q) return;
    await load();
    const hits = search(q);
    const url = new URL(location.href);
    url.searchParams.set('q', q);
    history.replaceState(null, '', url);

    const item = document.createElement('div');
    item.className = 'qa';
    const top = hits[0];
    const strong = top && top.score > 6;

    // Quick answer = best FAQ if it ranks near the top.
    const faq = hits.slice(0, 6).find((h) => h.type === 'faq' && h.score > top.score * 0.45);
    // Passages: one per page, skip the FAQ we've already shown.
    const seen = new Set<string>();
    const passages = hits.filter((h) => {
      if (h === faq) return false;
      const key = h.url.split('#')[0] + (h.type === 'guide' ? '' : h.id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 5);

    let html = `<p style="margin:0 0 .8rem;font-weight:700;font-size:1.15rem">“${esc(q)}”</p>`;
    html += `<div class="ai-panel" hidden><p class="tag" style="margin-bottom:.6rem">On-device AI summary</p><div class="ai-out"></div>
      <p class="small muted" style="margin:.8rem 0 0">Generated privately on your device from the sources below. AI can make mistakes — check the guide.</p></div>`;

    if (!hits.length || !strong) {
      html += `<div class="answer"><h3>We couldn’t find a clear answer to that one.</h3>
        <p class="excerpt">Try different words — for example, “bill”, “HSA”, “prescription”, or “deductible” — or browse <a href="${href('/guides/')}">all guides</a>.
        You can also email the team at <a href="mailto:Healthwell@umich.edu">Healthwell@umich.edu</a>.</p></div>`;
    }
    if (faq) {
      html += `<div class="answer"><span class="tag accent">Quick answer</span><h3>${esc(faq.title)}</h3>
        <p class="excerpt" style="margin-bottom:.7rem">${esc(faq.text)}</p>
        <a class="btn btn-ghost btn-sm" href="${esc(href(faq.url))}">Read the full guide →</a></div>`;
    }
    if (passages.length && hits.length) {
      html += `<h2 style="font-family:var(--font);font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;color:var(--ink-3);margin:1.4rem 0 .6rem">${faq ? 'More from our guides' : 'Best matches from our guides'}</h2><ul class="result-list">`;
      for (const p of passages) {
        html += `<li><a href="${esc(href(p.url))}"><span class="k">${typeLabel[p.type]}${p.section && p.section !== typeLabel[p.type] ? ' · ' + esc(p.section) : ''}</span>
          <span class="t" style="display:block">${esc(p.title)}</span>
          <span class="s">${excerpt(p.text, p.terms)}</span></a></li>`;
      }
      html += '</ul>';
    }
    item.innerHTML = html;
    thread.prepend(item);
    input.value = '';
    input.placeholder = 'Ask a follow-up question…';
    item.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (aiOn && hits.length && strong) {
      void summarize(q, [faq, ...passages].filter(Boolean) as Hit[], item.querySelector('.ai-panel') as HTMLElement);
    }
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); void ask(input.value); });
  document.querySelectorAll<HTMLButtonElement>('#starters [data-q]').forEach((b) =>
    b.addEventListener('click', () => void ask(b.dataset.q!)),
  );
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) void ask(initial);
  else input.focus();
}
