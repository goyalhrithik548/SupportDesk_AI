import { findBestArticle } from './retrievalService.js';

const categoryWords = {
  billing: ['invoice', 'billing', 'charge', 'charged', 'payment', 'refund', 'subscription', 'price', 'receipt'],
  account: ['account', 'password', 'login', 'sign in', 'email', 'profile', 'verification', 'locked'],
  technical: ['error', 'bug', 'crash', 'broken', 'loading', 'slow', 'website', 'app', 'technical', 'upload']
};
const urgentWords = ['urgent', 'asap', 'down', 'blocked', 'cannot access', 'outage', 'security', 'lost'];

function ruleClassification(text) {
  const lower = text.toLowerCase();
  const scores = Object.fromEntries(Object.entries(categoryWords).map(([category, terms]) => [category, terms.reduce((sum, term) => sum + (lower.includes(term) ? 1 : 0), 0)]));
  const [category, matches] = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  const selectedCategory = matches ? category : 'other';
  const urgent = urgentWords.some((word) => lower.includes(word));
  const priority = urgent ? 'high' : (text.length > 500 ? 'medium' : 'low');
  const confidence = matches >= 2 ? 0.86 : matches === 1 ? 0.68 : 0.48;
  return { category: selectedCategory, priority, confidence };
}

async function llmClassification(text) {
  const key = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  if (!key) return null;
  const groq = Boolean(process.env.GROQ_API_KEY);
  const url = groq ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://api.openai.com/v1/chat/completions';
  const model = groq ? (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile') : (process.env.OPENAI_MODEL || 'gpt-4o-mini');
  const response = await fetch(url, {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, temperature: 0.1, response_format: { type: 'json_object' }, messages: [
      { role: 'system', content: 'Classify the support ticket. Return JSON with category (technical|billing|account|other), priority (low|medium|high), confidence (0..1), suggestedAnswer (short, grounded in supplied article text only; empty if no article fits).' },
      { role: 'user', content: text }
    ] })
  });
  if (!response.ok) throw new Error(`LLM request failed with status ${response.status}`);
  const body = await response.json();
  const parsed = JSON.parse(body.choices[0].message.content);
  if (!['technical', 'billing', 'account', 'other'].includes(parsed.category) || !['low', 'medium', 'high'].includes(parsed.priority)) throw new Error('LLM returned invalid classification.');
  return { category: parsed.category, priority: parsed.priority, confidence: Math.max(0, Math.min(1, Number(parsed.confidence) || 0)) };
}

export async function triageTicket(subject, description) {
  const text = `${subject}\n${description}`;
  let classification = ruleClassification(text);
  if (process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY) {
    try { classification = await llmClassification(text) || classification; }
    catch (error) { console.warn(`LLM triage unavailable; using local fallback. ${error.message}`); }
  }
  const match = await findBestArticle(text);
  const aiSuggestion = match
    ? `Suggested article: ${match.article.title}\n\n${match.article.content}`
    : 'A support teammate will review your request and follow up. Please include any relevant error messages or steps to reproduce.';
  return {
    ...classification, aiSuggestion,
    status: classification.confidence < 0.6 ? 'needs-review' : 'open',
    articleId: match?.article._id || null
  };
}
