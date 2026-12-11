// A.F.A. AI chat proxy. The DeepSeek key lives only here, as a Firebase secret, never in the website code.
// Only signed-in users can call it, and each user has an hourly and daily limit.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { LIMITS, cleanRequest, systemPrompt } from './prompt.js';

initializeApp();
const DEEPSEEK_API_KEY = defineSecret('DEEPSEEK_API_KEY');

// Counts requests per user per hour and per day (aiUsage/{uid}; the Firestore rules keep browsers out of it)
async function takeQuota(uid) {
  const db = getFirestore();
  const ref = db.collection('aiUsage').doc(uid);
  const now = new Date();
  const hour = now.toISOString().slice(0, 13);
  const day = now.toISOString().slice(0, 10);
  return db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data() || {};
    const hourCount = d.hour === hour ? d.hourCount || 0 : 0;
    const dayCount = d.day === day ? d.dayCount || 0 : 0;
    if (hourCount >= LIMITS.perHour || dayCount >= LIMITS.perDay) return false;
    tx.set(ref, { hour, hourCount: hourCount + 1, day, dayCount: dayCount + 1, updatedAt: FieldValue.serverTimestamp() });
    return true;
  });
}

export const aiChat = onCall({
  region: 'asia-east1',
  secrets: [DEEPSEEK_API_KEY],
  cors: [/^https:\/\/yukilambo\.github\.io$/i, /^http:\/\/localhost(:\d+)?$/],
  timeoutSeconds: 60,
  memory: '256MiB',
  maxInstances: 5,
}, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in to use the AI chat.');

  let body;
  try { body = cleanRequest(request.data); } catch (err) { throw new HttpsError('invalid-argument', err.message); }

  if (!(await takeQuota(request.auth.uid))) {
    throw new HttpsError('resource-exhausted', 'AI chat limit reached for now. Please try again later.');
  }

  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${DEEPSEEK_API_KEY.value()}` },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'system', content: systemPrompt(body.snapshot, body.snapshotJson, body.knowledgeNotes) }, ...body.messages],
      temperature: 0.6,
      max_tokens: LIMITS.maxTokens,
      stream: false,
    }),
    signal: AbortSignal.timeout(45000),
  }).catch(() => null);

  const data = res ? await res.json().catch(() => ({})) : {};
  const reply = String(data?.choices?.[0]?.message?.content || '').replace(/\*\*/g, '').trim();
  if (!res || !res.ok || !reply) {
    console.error('DeepSeek request failed', res?.status, data?.error?.message);
    throw new HttpsError('unavailable', 'The AI service is not answering right now.');
  }
  return { reply, engine: 'DeepSeek AI' };
});
