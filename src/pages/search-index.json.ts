import { getCollection } from 'astro:content';
import GithubSlugger from 'github-slugger';
import { toPlain } from '../lib/md';
import { faqs } from '../data/faqs';
import { glossary } from '../data/glossary';
import { tools } from '../data/tools';
import { scripts } from '../data/scripts';

export type Doc = {
  id: string;
  type: 'guide' | 'faq' | 'term' | 'tool' | 'script';
  title: string;
  section: string;
  text: string;
  url: string;
  keywords: string;
};

/** Build-time search index: every guide section, FAQ, term, tool and script becomes a small passage. */
export async function GET() {
  const docs: Doc[] = [];
  const guides = await getCollection('guides');

  for (const g of guides) {
    const base = `/guides/${g.id}/`;
    const kw = g.data.keywords.join(' ') + ' ' + g.data.job;
    docs.push({
      id: `${g.id}#quick`, type: 'guide', title: g.data.title, section: 'Quick answer',
      text: toPlain(g.data.summary + ' ' + g.data.quickAnswer.join(' ')), url: base, keywords: kw,
    });
    const slugger = new GithubSlugger();
    const parts = (g.body ?? '').split(/^(?=##\s)/m);
    for (const part of parts) {
      const m = part.match(/^##\s+(.+)\n/);
      if (!m) continue;
      const heading = m[1].trim();
      const anchor = slugger.slug(heading);
      // Split long sections at ### so passages stay focused.
      const subs = part.slice(m[0].length).split(/^(?=###\s)/m);
      subs.forEach((sub, i) => {
        const sm = sub.match(/^###\s+(.+)\n/);
        const subHeading = sm ? sm[1].trim() : '';
        const subAnchor = sm ? slugger.slug(subHeading) : anchor;
        const text = toPlain(sm ? sub.slice(sm[0].length) : sub);
        if (text.length < 20) return;
        docs.push({
          id: `${g.id}#${subAnchor}-${i}`, type: 'guide', title: g.data.title,
          section: subHeading ? `${heading} — ${subHeading}` : heading,
          text, url: `${base}#${subAnchor}`, keywords: kw,
        });
      });
    }
  }

  faqs.forEach((f, i) => docs.push({
    id: `faq-${i}`, type: 'faq', title: f.q, section: 'Quick answer', text: f.a, url: f.link, keywords: (f.alt ?? []).join(' '),
  }));
  glossary.forEach((t, i) => docs.push({
    id: `term-${i}`, type: 'term', title: t.term, section: '', text: t.def,
    url: `/glossary/#${new GithubSlugger().slug(t.term)}`, keywords: 'definition meaning what is',
  }));
  tools.forEach((t, i) => docs.push({
    id: `tool-${i}`, type: 'tool', title: t.name, section: t.category, text: t.what, url: t.url || '/tools/', keywords: 'tool website app ' + t.by,
  }));
  scripts.forEach((s) => docs.push({
    id: `script-${s.id}`, type: 'script', title: `What to say: ${s.when}`, section: s.group, text: s.say,
    url: `/tools/what-to-say/#${s.id}`, keywords: 'script what to say words ask',
  }));

  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json' } });
}
