// A.F.A. financial knowledge base.
// One searchable list of entries: stock analysis methods, what the app's research found, personal-finance concepts
// and app features. The AI chat looks up the entries that match each question and adds them to its instructions,
// so answers rest on the same definitions and evidence the app uses. The built-in engine uses them when the AI
// service is unavailable. docs/knowledge-base.md is generated from these files (npm run knowledge:doc).
import { STOCK_METHODS } from './stockMethods.js';
import { EVIDENCE_ENTRIES } from './evidence.js';
import { FINANCE_CONCEPTS } from './personalFinance.js';
import { APP_FEATURES } from './appFeatures.js';
import { BOOK_ENTRIES } from './books.js';

export const CATEGORIES = {
  method: 'Stock analysis and prediction methods',
  evidence: 'What A.F.A.\'s research found',
  finance: 'Personal finance',
  feature: 'App features',
  book: 'What we learned from the books'
};

export const KNOWLEDGE = [...STOCK_METHODS, ...EVIDENCE_ENTRIES, ...FINANCE_CONCEPTS, ...APP_FEATURES, ...BOOK_ENTRIES];

const BY_ID = Object.fromEntries(KNOWLEDGE.map(e => [e.id, e]));
export const getEntry = (id) => BY_ID[id] || null;

// ---------- search ----------
const STOP = new Set(('a an and are as at be but by can could do does for from had has have how i if in into is it its me my of on or ' +
  'our should so than that the their them then there these they this to us was we what when where which who why will with would you your ' +
  'tell explain about please much many any some more get got want need know mean means work works good bad').split(' '));

const norm = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9%/.+\- ]+/g, ' ');
// Light stemming so "budgets", "budgeting" and "budget" meet
const stem = (w) => w.replace(/(ings|ing|ies|es|s|ed)$/, (m) => (m === 'ies' ? 'y' : '')).replace(/[.\-]+$/, '');
const tokens = (s) => norm(s).split(/\s+/).map(w => w.replace(/^[.\-/]+|[.\-/]+$/g, '')).filter(w => w && !STOP.has(w)).map(stem).filter(w => w.length > 1 || /\d/.test(w));

// Build a small index once: phrases (tags and title) score most, then words in the title, tags, summary, detail
const INDEX = KNOWLEDGE.map(e => {
  const phrases = [e.title, ...(e.tags || [])].map(p => ` ${norm(p).trim()} `).filter(p => p.trim().length > 1);
  const field = (s) => new Set(tokens(s));
  return {
    e, phrases,
    title: field(e.title), tags: field((e.tags || []).join(' ')),
    summary: field(e.summary), detail: field((e.detail || []).join(' '))
  };
});

/**
 * Entries that best match a question, most relevant first.
 * @param {string} query user question (or several joined)
 * @param {{ limit?: number, region?: string|null, categories?: string[] }} opts
 *   region: the user's home region; entries marked for another region are ranked lower, not removed
 */
export function searchKnowledge(query, { limit = 4, region = null, categories = null } = {}) {
  const q = ` ${norm(query).replace(/\s+/g, ' ').trim()} `;
  const words = [...new Set(tokens(query))];
  if (!words.length && q.trim().length < 2) return [];
  const scored = [];
  for (const it of INDEX) {
    if (categories && !categories.includes(it.e.category)) continue;
    let score = 0;
    // whole tag or title phrase present in the question
    for (const p of it.phrases) if (p.trim().length > 2 && q.includes(p)) score += 4 + Math.min(4, p.trim().split(' ').length);
    for (const w of words) {
      if (it.tags.has(w)) score += 3;
      if (it.title.has(w)) score += 2;
      if (it.summary.has(w)) score += 1;
      if (it.detail.has(w)) score += 0.5;
    }
    if (!score) continue;
    if (it.e.region && region && it.e.region !== region) score *= 0.6;
    scored.push({ entry: it.e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).filter(s => s.score >= 3).map(s => ({ ...s.entry, score: Math.round(s.score * 10) / 10 }));
}

// Plain-text block for the AI's instructions. Kept short so it fits alongside the user's snapshot.
export function knowledgeContext(query, { limit = 4, region = null, maxChars = 3500 } = {}) {
  const hits = searchKnowledge(query, { limit, region });
  if (!hits.length) return '';
  let out = '';
  for (const e of hits) {
    const block = [
      `[${e.title}]${e.region ? ` (${e.region} only)` : ''}`,
      e.summary,
      ...(e.detail || []).map(d => `- ${d}`),
      e.source ? `Source: ${e.source}` : '',
      e.inApp ? `Where in the app: ${e.inApp}` : ''
    ].filter(Boolean).join('\n');
    if (out.length + block.length > maxChars) break;
    out += (out ? '\n\n' : '') + block;
  }
  return out;
}

// A short answer for the built-in engine: the best entry, if the question is clearly about it
export function knowledgeAnswer(query, { region = null } = {}) {
  const [best] = searchKnowledge(query, { limit: 1, region });
  if (!best || best.score < 6) return null;
  const points = (best.detail || []).slice(0, 3).map(d => `• ${d}`).join('\n');
  return { entry: best, text: `${best.summary}${points ? `\n\n${points}` : ''}${best.source ? `\n\nSource: ${best.source}.` : ''}${best.inApp ? `\n\nYou'll find it in: ${best.inApp}.` : ''}` };
}
