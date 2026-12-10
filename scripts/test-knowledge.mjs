// Quick check that the knowledge base loads and common questions find the right entry: npm run knowledge:test
import { KNOWLEDGE, searchKnowledge, knowledgeContext } from '../src/lib/knowledge/index.js';

const CASES = [
  ['What is RSI?', 'rsi'], ['what is a DCF', 'dcf'], ['how does BNPL work', 'bnpl'], ['explain MPF', 'mpf'],
  ['what is the golden cross', 'moving-averages'], ['what is GARCH', 'garch'], ['what is TVC', 'tvc-tax-deduction'],
  ['how much tax will I pay', 'hk-salaries-tax'], ['how much should I save each month', 'budget-50-30-20'],
  ['emergency fund', 'emergency-fund'], ['is bitcoin a good investment', 'crypto-basics'],
  ['how do I add an expense', 'feature-transactions'], ['avalanche or snowball?', 'debt-payoff'],
  ['how accurate are the stock predictions?', ['prediction-overview', 'evidence-summary']],
  ['what is the 3MS reversal', 'book-miller-3ms'], ['what is an order block', 'book-ict-pd-arrays'],
  ['what is a fair value gap', 'book-ict-pd-arrays'], ['what is premium and discount in ICT', 'book-ict-premium-discount'],
  ['does ICT smart money work?', 'evidence-price-action'], ['what is a liquidity sweep', 'book-ict-liquidity'],
  ['what are the four levels of wealth', 'book-khoo-wealth-levels'], ['what are the money baskets', 'book-khoo-baskets'],
  ['think and grow rich six steps', 'book-hill-six-steps'], ['what are round-ups', 'book-wealth-code-features'],
  ['how do I write a financial plan', 'book-planning-process']
];
let fail = 0;
const ids = KNOWLEDGE.map(e => e.id);
if (new Set(ids).size !== ids.length) { console.error('Duplicate ids'); fail++; }
for (const e of KNOWLEDGE) {
  if (!e.id || !e.title || !e.summary || !e.category) { console.error('Incomplete entry', e.id); fail++; }
  if ([e.summary, ...(e.detail || [])].some(t => /undefined|NaN|—%/.test(t))) { console.error('Missing number in', e.id); fail++; }
}
for (const [q, want] of CASES) {
  const top = searchKnowledge(q, { region: 'HK' })[0]?.id;
  const ok = Array.isArray(want) ? want.includes(top) : top === want;
  if (!ok) { console.error(`"${q}" -> ${top}, expected ${want}`); fail++; }
}
if (!knowledgeContext('is RSI reliable?')) { console.error('Empty context'); fail++; }
console.log(fail ? `${fail} problem(s)` : `OK: ${KNOWLEDGE.length} entries, ${CASES.length} search cases`);
process.exit(fail ? 1 : 0);
