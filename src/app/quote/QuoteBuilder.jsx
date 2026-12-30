"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Download, Sparkles } from "lucide-react";
import { BASE_PRICE, buildQuote, money } from "@/lib/quote.mjs";
import { whatsAppUrl } from "@/lib/contact";
import { recommend } from "@/lib/quote-advisor.mjs";
import { downloadQuote } from "./downloadQuote";
import ShareQuote from "./ShareQuote";

export default function QuoteBuilder({ services, initial, initialSelected = [], initialBudget = "", initialGoal = "" }) {
  const [service, setService] = useState(initial);
  const [choices, setChoices] = useState(() => ({ [initial]: initialSelected }));
  const [notes, setNotes] = useState("");
  const [limit, setLimit] = useState(initialBudget);
  const [goal, setGoal] = useState(initialGoal);
  const [downloadState, setDownloadState] = useState("");
  const label = services.find(option => option.value === service)?.label;
  const key = service;
  const selected = choices[key] || [];
  const { project, items, total, message } = buildQuote(label, selected, notes);
  const groups = [...new Set(project.extras.map(item => item.group))];
  const budget = Number(limit);
  const suggestion = recommend(project, budget, goal);
  const quoteMessage = [message, budget > 0 && `Client budget: ${money(budget)}`, goal.trim() && `Project goal: ${goal.trim()}`].filter(Boolean).join("\n");
  async function savePdf() {
    setDownloadState("Preparing PDF…");
    try {
      await downloadQuote({ project, items, total, notes, goal, budget });
      setDownloadState("");
    } catch {
      setDownloadState("Could not prepare the PDF. Please try again.");
    }
  }

  function toggle(id) {
    setChoices(previous => {
      const list = previous[key] || [];
      return { ...previous, [key]: list.includes(id) ? list.filter(item => item !== id) : [...list, id] };
    });
  }

  return (
    <section className="bg-slate-50 px-5 pb-24 pt-32 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Build your project quote</h1>
        <p className="mt-4 text-lg text-slate-600">Projects start at {money(BASE_PRICE)}. Choose a service and the extras you need.</p>
        <div className="mt-8 rounded-3xl border bg-white p-6 md:p-8">
          <fieldset>
            <legend className="mb-4 text-xl font-semibold">Choose your project type</legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.map(option => (
                <label key={option.value} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 focus-within:ring-2 focus-within:ring-indigo-600 ${service === option.value ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-indigo-400"}`}>
                  <input type="radio" name="service" value={option.value} checked={service === option.value} onChange={() => setService(option.value)} className="mt-1 shrink-0 accent-indigo-700" />
                  <span><strong className="block">{option.label}</strong>{option.description && <span className="mt-1 block text-sm text-slate-600">{option.description}</span>}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <section className="mt-6 rounded-3xl border border-indigo-200 bg-indigo-50 p-6 md:p-8">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Sparkles size={21} aria-hidden="true" /> Budget advisor</h2>
          <p className="mt-2 text-sm text-slate-600">Tell me what you want to achieve. I’ll suggest a combination for {label} within your budget.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_2fr]">
            <label className="text-sm font-semibold">Maximum budget (NPR)<input type="number" min="1" step="1" value={limit} onChange={e => setLimit(e.target.value)} placeholder="e.g. 50000" className="mt-1 block w-full rounded-xl border bg-white p-3" /></label>
            <label className="text-sm font-semibold">What matters most?<input value={goal} onChange={e => setGoal(e.target.value)} maxLength={300} placeholder="e.g. Take bookings and accept online payments" className="mt-1 block w-full rounded-xl border bg-white p-3" /></label>
          </div>
          {limit && <div aria-live="polite" className="mt-4 rounded-xl bg-white p-4 text-sm">
            {suggestion ? <>
              <strong>Recommended · {money(suggestion.total)}</strong>
              <p className="mt-2">Included: {project.included.join(", ")}.</p>
              <p className="my-2">{suggestion.items.length ? suggestion.items.map(item => `${item.name} (${money(item.price)})`).join(" · ") : goal.trim() && !suggestion.matched ? "I couldn’t match that goal to a priced extra. You can describe it in your project notes." : "The base project fits. No additional features are recommended at this budget."}</p>
              <p>{money(suggestion.remaining)} left in your budget.</p>
              <button type="button" onClick={() => setChoices(previous => ({...previous, [key]: suggestion.items.map(item => item.id)}))} className="mt-3 rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white">Use this combination</button>
            </> : <p>{budget < project.base ? `This service starts at ${money(project.base)}. Increase your budget by ${money(project.base - budget)} to cover the base project.` : "Enter a budget in whole rupees."}</p>}
          </div>}
        </section>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="rounded-3xl border bg-white p-6 md:p-8">
            <h2 className="text-xl font-semibold">Included in {project.name}</h2>
            <ul className="my-4 space-y-2">{project.included.map(entry => <li key={entry} className="flex items-center gap-3 text-sm"><Check size={16} className="shrink-0 text-emerald-700" />{entry}</li>)}</ul>
            <h2 className="mt-8 text-xl font-semibold">Optional add-ons</h2>
            {groups.map((group, index) => <details key={key + group} open={index === 0} className="mt-3 rounded-xl border px-4">
              <summary className="cursor-pointer py-4 font-semibold">{group} <span className="text-sm font-normal text-slate-500">({project.extras.filter(item => item.group === group).length})</span></summary>
              {project.extras.filter(item => item.group === group).map(item => (
                <label key={item.id} className="flex cursor-pointer items-start gap-3 border-b py-4">
                  <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} className="mt-1 h-5 w-5 shrink-0 accent-indigo-700" />
                  <span><strong className="block">{item.name}</strong><span className="text-sm text-slate-600">{item.detail}</span><span className="mt-1 block text-sm font-semibold text-indigo-700">+ {money(item.price)}</span></span>
                </label>
              ))}
            </details>)}
            <label htmlFor="notes" className="mt-6 block font-semibold">Project notes (optional)</label>
            <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} maxLength={700} rows={3} placeholder="Anything else we should know?" className="mt-2 w-full rounded-xl border p-3" />
          </div>
          <aside id="quote-total" className="scroll-mt-28 rounded-3xl bg-slate-900 p-7 text-white lg:sticky lg:top-28">
            <h2 className="text-2xl font-semibold">Your estimate</h2>
            <p className="mt-2 text-slate-300">{project.name}</p>
            <dl className="mt-6 space-y-3 text-sm">
              {[{ id: "base", name: "Base project", price: project.base }, ...items].map(item => (
                <div key={item.id} className="flex justify-between gap-4"><dt>{item.name}</dt><dd className="whitespace-nowrap">{money(item.price)}</dd></div>
              ))}
            </dl>
            <div className="mt-6 border-t border-slate-600 pt-5" aria-live="polite" aria-atomic="true">
              <span>Estimated total</span><strong className="mt-1 block text-3xl">{money(total)}</strong>
            </div>
            <p className="mt-4 text-sm text-slate-300">One-time project estimate. Hosting, domain and provider fees are separate. We’ll confirm the scope with you.</p>
            {budget > 0 && total > budget && <p className="mt-3 text-sm text-amber-200">Your selection is {money(total-budget)} over budget.</p>}
            <ShareQuote key={quoteMessage} quote={{ project, items, total, notes, goal, budget }} message={quoteMessage} onDownload={savePdf} downloading={downloadState === "Preparing PDF…"} />
            {label ? <a href={whatsAppUrl(quoteMessage)} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-500 p-3 font-semibold">Share text only <ArrowUpRight size={18} /></a>
              : <button disabled className="mt-6 w-full rounded-xl bg-slate-700 p-3 text-slate-300">Continue to WhatsApp</button>}
            <p className="mt-3 text-sm text-slate-300">Review the itemized quote in WhatsApp and tap Send to share it with CodeVerse.</p>
            <button type="button" onClick={savePdf} disabled={downloadState === "Preparing PDF…"} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-500 p-3 font-semibold"><Download size={18} /> Download quote PDF</button>
            <span role="status" className="text-sm">{downloadState}</span>
          </aside>
        </div>
      </div>
    </section>
  );
}
