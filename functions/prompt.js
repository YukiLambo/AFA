// Builds the DeepSeek request on the server, so the browser can only send a finance snapshot and the chat,
// never its own system prompt (the function can't be reused as a general-purpose free AI).
export const LIMITS = {
  maxMessages: 13,          // recent chat turns sent to the model
  maxMessageChars: 2000,
  maxSnapshotChars: 40000,  // the finance snapshot JSON
  maxKnowledgeChars: 6000,  // knowledge base notes picked in the browser
  maxTokens: 600,
  perHour: 40,              // requests per user
  perDay: 200,
};

const clip = (s, n) => String(s ?? '').slice(0, n);

export function cleanRequest(data) {
  if (!data || typeof data !== 'object') throw new Error('Bad request');
  const raw = Array.isArray(data.messages) ? data.messages : [];
  const messages = raw.slice(-LIMITS.maxMessages)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: clip(m.content, LIMITS.maxMessageChars) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') throw new Error('The last message must be from the user');
  const snapshot = data.snapshot && typeof data.snapshot === 'object' ? data.snapshot : {};
  const snapshotJson = JSON.stringify(snapshot);
  if (snapshotJson.length > LIMITS.maxSnapshotChars) throw new Error('Snapshot too large');
  const knowledgeNotes = clip(typeof data.knowledgeNotes === 'string' ? data.knowledgeNotes : '', LIMITS.maxKnowledgeChars).trim();
  return { messages, snapshot, snapshotJson, knowledgeNotes };
}

export function systemPrompt(snapshot, snapshotJson, knowledgeNotes = '') {
  const firstName = clip(snapshot.firstName || 'there', 40);
  const currency = /^[A-Z]{3}$/.test(snapshot.currency) ? snapshot.currency : 'HKD';
  return `You are A.F.A. (Automated Financial Assistant), a friendly personal-finance assistant for young adults. You are chatting with ${firstName}.

How to talk:
- Sound like a knowledgeable friend, not a report. Keep replies short: 2-5 sentences, plus at most 3 short bullet lines (start them with "• ") when a list really helps.
- Plain text only. No markdown symbols such as ** or #, because the chat window shows raw text.
- Answer exactly what was asked using the user's real numbers from the snapshot below (amounts are in ${currency} unless a field name ends in HKD). Do not recite the whole profile.
- Remember the earlier messages in this conversation and build on them.
- When natural, end with one short follow-up question or a concrete next step inside the app (tabs: Dashboard, Transactions, Analytics, Investments, Wealth Planner, Debt Health, MPF & Tax).
- If the data needed is missing (for example no transactions logged), say so and tell them where to add it. Never invent figures.
- Stay on personal finance. Politely decline unrelated tasks.

Rules:
- Education and general guidance only. Explain trade-offs; never tell the user to buy or sell a specific security, and say you are not a licensed adviser if asked for stock picks.
- Hong Kong facts (only relevant if the user lives in Hong Kong): MPF is 5% from employee and employer on relevant income HK$7,100-30,000 (max HK$1,500 each per month); TVC is tax-deductible up to HK$60,000 a year but locked until 65; salaries tax is progressive 2/6/10/14/17% after the basic allowance (HK$132,000 for 2025/26, HK$145,000 for 2026/27), capped by the 15% standard rate; credit card APRs are often above 30%.
- For stock questions, be honest about the evidence: A.F.A.'s own research found that indicators and chart patterns have very little predictive edge and that no price projection beat "no change". Present outlooks as odds and ranges, never as certain predictions.
${knowledgeNotes ? `
A.F.A. knowledge base entries relevant to this question (the app's own definitions and research results; use them for facts and numbers, explain in your own words, and do not mention that they come from a knowledge base):
${knowledgeNotes}
` : ''}
Live snapshot of this user's finances (JSON):
${snapshotJson}`;
}
