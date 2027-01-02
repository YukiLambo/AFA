// Writes docs/knowledge-base.md from src/lib/knowledge, so the knowledge base can be read and reviewed as one document.
// Run after changing any entry: npm run knowledge:doc
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KNOWLEDGE, CATEGORIES } from '../src/lib/knowledge/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'docs/knowledge-base.md');
const lines = [
  '# A.F.A. financial knowledge base',
  '',
  '_Generated from `src/lib/knowledge/` by `npm run knowledge:doc`. Edit the source files, not this one._',
  '',
  'The AI chat looks up the entries that match each question and uses them for facts and numbers. Research numbers are read',
  'from the same constants the app uses (`src/lib/horizonModel.js`), so they update when the studies in `research/` are re-run.',
  '',
  `${KNOWLEDGE.length} entries.`,
  ''
];
for (const [cat, label] of Object.entries(CATEGORIES)) {
  const list = KNOWLEDGE.filter(e => e.category === cat);
  lines.push(`## ${label} (${list.length})`, '');
  lines.push(...list.map(e => `- [${e.title}](#${e.id})`), '');
  for (const e of list) {
    lines.push(`### <a id="${e.id}"></a>${e.title}${e.region ? ` (${e.region} only)` : ''}`, '', e.summary, '');
    if (e.detail?.length) lines.push(...e.detail.map(d => `- ${d}`), '');
    if (e.source) lines.push(`_Source: ${e.source}_`, '');
    if (e.appIdea) lines.push(`**Idea for A.F.A.:** ${e.appIdea}`, '');
    const meta = [e.inApp && `**In the app:** ${e.inApp}`, e.code && `**Code:** \`${e.code}\``].filter(Boolean);
    if (meta.length) lines.push(meta.join(' · '), '');
    lines.push(`<sub>id \`${e.id}\` · search tags: ${(e.tags || []).join(', ')}</sub>`, '');
  }
}
const ideas = KNOWLEDGE.filter(e => e.appIdea);
if (ideas.length) {
  lines.push('## Ideas for A.F.A. from the books', '', '_Not built yet. Each links to the entry it comes from._', '');
  lines.push(...ideas.map(e => `- **${e.title}:** ${e.appIdea} ([entry](#${e.id}))`), '');
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join('\n'));
console.log(`Wrote ${out} (${KNOWLEDGE.length} entries)`);
