export const CONTACT_EMAIL = 'codeversebuild@gmail.com';
import { SERVICE_OPTIONS } from './service-catalog.mjs';

export const CONTACT_WHATSAPP = '9779828556757';
export const DRAFT_KEY = 'codeverse:project-brief:v1';
export const DRAFT_TTL = 7 * 24 * 60 * 60 * 1000;
export const EMPTY_BRIEF = { name: '', email: '', phone: '', company: '', service: '', budget: '', message: '' };
export const SERVICES = SERVICE_OPTIONS;
export const BUDGETS = [
  { value: 'basic-30k', label: 'Basic - NPR 30K' },
  { value: 'full-advanced-50k-75k', label: 'Full Advanced - NPR 50K to 75K' },
  { value: 'custom-enterprise-80k-150k', label: 'Custom Enterprise - NPR 80K to 150K+' },
];
// Preserve the amounts on historical enquiries and email retries.
const LEGACY_BUDGETS = [
  { value: 'base-50k', label: 'Base Package - NPR 50K' },
  { value: 'advanced-75k-95k', label: 'Advanced - NPR 75K to 95K' },
  { value: 'custom-95k-150k', label: 'Custom - NPR 95K to 150K' },
];
export const FIELD_LIMITS = { name: 100, email: 254, phone: 50, company: 160, service: 40, budget: 40, message: 4000 };
export const serviceLabel = value => SERVICES.find(item => item.value === value)?.label || 'Not specified';
export const budgetLabel = value => [...BUDGETS, ...LEGACY_BUDGETS].find(item => item.value === value)?.label || 'Not specified';
export function normalizeBrief(input = {}) {
  return Object.fromEntries(Object.keys(EMPTY_BRIEF).map(key => [key, typeof input?.[key] === 'string' ? input[key].trim() : '']));
}
export function validateBrief(input) {
  const data = normalizeBrief(input);
  const errors = {};
  for (const [key, limit] of Object.entries(FIELD_LIMITS)) if (data[key].length > limit) errors[key] = `Please use ${limit} characters or fewer.`;
  if (!data.name) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || /[\r\n]/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (data.message.length < 10) errors.message = 'Tell us a little more about your project (at least 10 characters).';
  if (data.service && !SERVICES.some(item => item.value === data.service)) errors.service = 'Choose one of the listed services.';
  if (data.budget && ![...BUDGETS, ...LEGACY_BUDGETS].some(item => item.value === data.budget)) errors.budget = 'Choose one of the listed budgets.';
  for (const key of ['name', 'phone', 'company']) if (/[\r\n]/.test(data[key])) errors[key] = 'Please keep this detail on one line.';
  return { data, errors, valid: Object.keys(errors).length === 0 };
}
export function formatBrief(input, reference = '') {
  const d = normalizeBrief(input);
  return [ 'New project enquiry — CodeVerse Build', reference && `Reference: ${reference}`, '', `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${d.phone || 'Not provided'}`, `Company: ${d.company || 'Not provided'}`, `Service: ${serviceLabel(d.service)}`, `Budget: ${budgetLabel(d.budget)}`, '', 'Project details:', d.message ].filter(line => line !== false).join('\n');
}
export function handoffLinks(data, reference = '') {
  const text = formatBrief(data, reference);
  return { whatsapp: `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(text)}`, email: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Project enquiry — ${normalizeBrief(data).name}`)}&body=${encodeURIComponent(text)}` };
}
export function restoreDraft(raw, now = Date.now()) {
  try {
    const draft = JSON.parse(raw);
    if (!draft || typeof draft.updatedAt !== 'number' || draft.updatedAt > now || now - draft.updatedAt > DRAFT_TTL) return null;
    const data = normalizeBrief(draft.data);
    for (const [key, limit] of Object.entries(FIELD_LIMITS)) data[key] = data[key].slice(0, limit);
    const submissionId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(draft.submissionId || '') ? draft.submissionId : '';
    const receipt = draft.receipt?.id === submissionId && ['sent','unavailable','failed','saved'].includes(draft.receipt?.emailStatus) ? { id: submissionId, emailStatus: draft.receipt.emailStatus } : null;
    if (!receipt && data.budget && !BUDGETS.some(item => item.value === data.budget)) {
      data.budget = '';
      return { data, step: draft.step === 0 ? 0 : 1, submissionId: '', receipt: null, budgetUpdated: true };
    }
    return { data, step: [0,1,2].includes(draft.step) ? draft.step : 0, submissionId, receipt };
  } catch { return null; }
}
