'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Mail, MessageCircle } from 'lucide-react';
import { BUDGETS, DRAFT_KEY, EMPTY_BRIEF, FIELD_LIMITS, SERVICES, budgetLabel, formatBrief, handoffLinks, restoreDraft, serviceLabel, validateBrief } from '@/lib/contact-brief.mjs';
import styles from './ContactBriefForm.module.css';

const steps = ['About you', 'Your project', 'Review & send'];

export default function ContactBriefForm() {
  const [data, setData] = useState({ ...EMPTY_BRIEF });
  const [step, setStep] = useState(0);
  const [remember, setRemember] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [storageStatus, setStorageStatus] = useState('');
  const [submissionId, setSubmissionId] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const inFlight = useRef(false);
  const heading = useRef(null);
  const form = useRef(null);

  useEffect(() => {
    try {
      const draft = restoreDraft(localStorage.getItem(DRAFT_KEY));
      if (draft) {
        setData(draft.data); setStep(draft.step); setSubmissionId(draft.submissionId); setReceipt(draft.receipt);
        setStorageStatus(draft.budgetUpdated ? 'Your saved brief has been restored. Our packages have changed; please choose a current budget.' : 'Your saved brief has been restored.');
      } else localStorage.removeItem(DRAFT_KEY);
    } catch { setStorageStatus('Draft saving is unavailable in this browser.'); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (!remember || !Object.values(data).some(Boolean)) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step, submissionId, receipt, updatedAt: Date.now() }));
    } catch { setStorageStatus('Draft saving is unavailable in this browser. Your form still works.'); }
  }, [loaded, remember, data, step, submissionId, receipt]);

  function goTo(next) {
    setStep(next); setError('');
    requestAnimationFrame(() => heading.current?.focus());
  }

  function change(event) {
    setData(current => ({ ...current, [event.target.name]: event.target.value }));
    setSubmissionId(''); setReceipt(null); setError('');
  }

  function clear() {
    setData({ ...EMPTY_BRIEF }); setSubmissionId(''); setReceipt(null); setCopyStatus(''); setStorageStatus(''); goTo(0);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* The form also works without storage. */ }
  }

  async function submit(event) {
    event?.preventDefault();
    if (inFlight.current) return;
    if (step < 2) {
      const checked = validateBrief(data);
      const fields = step === 0 ? ['name', 'email', 'phone', 'company'] : ['service', 'budget', 'message'];
      const firstError = fields.find(key => checked.errors[key]);
      if (firstError) { setError(checked.errors[firstError]); form.current?.elements.namedItem(firstError)?.focus(); return; }
      goTo(step + 1); return;
    }
    const checked = validateBrief(data);
    if (!checked.valid) { setError(Object.values(checked.errors)[0]); return; }
    inFlight.current = true; setBusy(true); setError('');
    try {
      const id = submissionId || crypto.randomUUID();
      setSubmissionId(id);
      const response = await fetch('/api/messages', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...checked.data, submissionId: id }), signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'We could not save your enquiry. Please try again.');
      setReceipt({ id: result.id, emailStatus: result.emailStatus });
      requestAnimationFrame(() => heading.current?.focus());
    } catch (err) {
      setError(err.name === 'TimeoutError' ? 'The connection took too long. Your details are still here; retry to check your enquiry.' : err.message || 'Please check your connection and try again.');
    } finally { setBusy(false); inFlight.current = false; }
  }

  const links = handoffLinks(data, receipt?.id);
  const field = (name, label, type = 'text', autoComplete) => (
    <label className={styles.field} htmlFor={`brief-${name}`}>
      <span>{label}{['name', 'email'].includes(name) ? ' *' : <small>Optional</small>}</span>
      <input id={`brief-${name}`} name={name} type={type} autoComplete={autoComplete} value={data[name]} onChange={change} maxLength={FIELD_LIMITS[name]} required={['name', 'email'].includes(name)} />
    </label>
  );

  return (
    <div className={`contact-form-card ${styles.card}`}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>Project brief / {receipt ? 'Complete' : `0${step + 1}`}</span>
        <h2 ref={heading} tabIndex={-1}>{receipt ? 'Your enquiry is saved.' : 'Tell us what you’re building.'}</h2>
        <p>{receipt ? 'Your full brief is with CodeVerse. Keep the conversation going below.' : 'A few useful details help us prepare the right questions before our first conversation.'}</p>
      </div>
      {!receipt && <ol className={styles.steps} aria-label="Project brief progress">{steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}><button type="button" disabled={index > step || busy} onClick={() => goTo(index)}><span>{index < step ? <Check size={14} /> : index + 1}</span>{label}</button></li>)}</ol>}
      {receipt ? (
        <div className={styles.confirmation}>
          <div className={styles.notice} role="status"><Mail size={20} aria-hidden="true" /><p>{receipt.emailStatus === 'sent' ? 'Your brief was submitted to our email service for delivery to codeversebuild@gmail.com.' : receipt.emailStatus === 'saved' ? 'Your enquiry is already saved. You can follow up below with your full brief.' : 'Your enquiry is saved, but email delivery is currently unavailable. You can retry or send the full brief on WhatsApp.'}</p></div>
          <p className={styles.reference}>Reference: {receipt.id}</p>
          <a className={styles.primary} href={links.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> Continue on WhatsApp <ArrowRight size={17} /></a>
          <p className={styles.help}>Opens WhatsApp with your full brief. Tap Send there to share it.</p>
          <div className={styles.secondaryActions}>
            {['failed', 'unavailable'].includes(receipt.emailStatus) && <button type="button" disabled={busy} onClick={() => submit()}>{busy ? 'Retrying…' : 'Retry email'}</button>}
            <a href={links.email}>Open a prepared email</a>
            <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(formatBrief(data, receipt.id)); setCopyStatus('Brief copied.'); } catch { setCopyStatus('Copy is unavailable. You can select the details below.'); } }}><Copy size={14} /> Copy brief</button>
          </div>
          <p className={styles.help} role="status">{copyStatus}</p>
          <details className={styles.details}><summary>View your full brief</summary><pre>{formatBrief(data, receipt.id)}</pre></details>
          <button type="button" className={styles.textButton} disabled={busy} onClick={clear}>Start another enquiry</button>
        </div>
      ) : (
        <form ref={form} onSubmit={submit}>
          <fieldset disabled={busy || !loaded} className={styles.fields}>
            <legend className={styles.srOnly}>{steps[step]}</legend>
            {step === 0 && <div className={styles.grid}>{field('name', 'Full name', 'text', 'name')}{field('email', 'Email address', 'email', 'email')}{field('phone', 'Phone number', 'tel', 'tel')}{field('company', 'Company', 'text', 'organization')}</div>}
            {step === 1 && <>
              <div className={styles.grid}>{[['service', 'Service interested in', SERVICES], ['budget', 'Budget range', BUDGETS]].map(([name, label, options]) => <label key={name} className={styles.field} htmlFor={`brief-${name}`}><span>{label}<small>Optional</small></span><select id={`brief-${name}`} name={name} value={data[name]} onChange={change}><option value="">Not sure yet</option>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}</div>
              <label className={styles.field} htmlFor="brief-message"><span>Project details *</span><textarea id="brief-message" name="message" rows={5} value={data.message} onChange={change} minLength={10} maxLength={FIELD_LIMITS.message} required placeholder="Tell CodeVerse Build about your project…" /><small>{data.message.length} / {FIELD_LIMITS.message}</small></label>
            </>}
            {step === 2 && <div className={styles.review}><div className={styles.reviewHeading}><h3>Your project brief</h3><button type="button" onClick={() => goTo(0)}>Edit details</button></div><dl>{[['Name', data.name], ['Email', data.email], ['Phone', data.phone || 'Not provided'], ['Company', data.company || 'Not provided'], ['Service', serviceLabel(data.service)], ['Budget', budgetLabel(data.budget)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className={styles.reviewHeading}><h3>Project details</h3><button type="button" onClick={() => goTo(1)}>Edit project</button></div><p>{data.message}</p><p className={styles.help}>Send your brief to CodeVerse Build. We’ll save your enquiry and email our team. WhatsApp is available after submission.</p></div>}
          </fieldset>
          <div className={styles.actions}>{step > 0 && <button type="button" className={styles.back} disabled={busy} onClick={() => goTo(step - 1)}>Back</button>}<button className={styles.primary} type="submit" disabled={busy || !loaded}>{busy ? 'Saving & sending…' : step === 2 ? 'Send enquiry' : step === 1 ? 'Review your brief' : 'Continue'}<ArrowRight size={18} aria-hidden="true" /></button></div>
        </form>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.storage}><label><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} />Remember my brief on this device for 7 days</label>{!receipt && <button type="button" disabled={busy} onClick={clear}>Clear draft</button>}</div>
      {storageStatus && <p className={styles.help} role="status">{storageStatus}</p>}
    </div>
  );
}
