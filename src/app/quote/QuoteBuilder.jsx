"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Download, X } from "lucide-react";
import { WEBSITE_PRICE, WEBSITE_MANAGEMENT_PRICE, managementBaseFor, buildQuote, money, specialtiesFor } from "@/lib/quote.mjs";
import { whatsAppUrl } from "@/lib/contact";
import { downloadQuote } from "./downloadQuote";
import ShareQuote from "./ShareQuote";
import styles from "./Estimate.module.css";

export default function QuoteBuilder({ services, initial, initialSelected = [], initialSpecialty = "", initialWebsite = false }) {
  const [service, setService] = useState(initial);
  const [includeSite, setIncludeSite] = useState(initialWebsite);
  const [specialties, setSpecialties] = useState({ [initial]: initialSpecialty });
  const [choices, setChoices] = useState(() => ({ [initial + ":" + initialSpecialty]: initialSelected }));
  const [notes, setNotes] = useState("");
  const [downloadState, setDownloadState] = useState("");
  const label = services.find(option => option.value === service)?.label;
  const variants = specialtiesFor(label);
  const web = services.find(option => option.value === "web-development");
  const system = services.find(option => option.value === "business-management");
  const isSystem = service === system?.value;
  const specialty = specialties[service] || "";
  const managementBase = managementBaseFor(specialty);
  const key = service + ":" + specialty;
  const selected = choices[key] || [];
  const { project, items, total, message } = buildQuote(label, selected, notes, specialty, includeSite && isSystem);
  const pdfParams = new URLSearchParams({ service });
  if (specialty) pdfParams.set("specialty", specialty);
  if (includeSite && isSystem) pdfParams.set("website", "1");
  if (items.length) pdfParams.set("addons", items.map(item => item.id).join(","));
  const groups = [...new Set(project.extras.map(item => item.group))];
  async function savePdf() {
    setDownloadState("Preparing PDF…");
    try {
      await downloadQuote({ project, items, total, notes });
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
      <div className="mx-auto max-w-6xl">
        <div className={styles.intro}>
          <span>Instant project estimate</span>
          <h1>Plan your build. <em>See the price.</em></h1>
          <p>Choose a project, adjust the features and download an itemized PDF. Share it on WhatsApp when you’re ready.</p>
        </div>
        <div className="mt-8 rounded-3xl border bg-white p-4 sm:p-6 md:p-8">
          <fieldset>
            <legend className="mb-4 text-xl font-semibold">01 · Choose a project</legend>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-5 [&>label:last-child:nth-child(odd)]:col-span-2 md:[&>label:last-child:nth-child(odd)]:col-span-1">
              {services.map(option => (
                <label key={option.value} className={`flex cursor-pointer items-center gap-2 rounded-2xl border p-2 sm:p-3 text-sm focus-within:ring-2 focus-within:ring-indigo-600 ${service === option.value ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-indigo-400"}`}>
                  <input type="radio" name="service" value={option.value} checked={service === option.value} onChange={() => setService(option.value)} className="mt-1 shrink-0 accent-indigo-700" />
                  <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {variants.length > 0 && <fieldset className="mt-5">
            <legend className="mb-3 text-sm font-semibold">Industry or specialty</legend>
            <div className="flex flex-wrap gap-2">
              {[{ id: "", name: "General" }, ...variants].map(option =>
                <label key={option.id} className={styles.chip}>
                  <input type="radio" name="specialty" className="sr-only" value={option.id} checked={specialty === option.id}
                    onChange={() => setSpecialties({ ...specialties, [service]: option.id })} />
                  {option.name}
                </label>
              )}
            </div>
          </fieldset>}
          {web && system && (isSystem || service === web.value) && <fieldset className="mt-5 border-t pt-4">
            <legend className="px-1 font-semibold">Project scope</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { name: "Website only", target: web, both: false, price: WEBSITE_PRICE },
                { name: "Management system only", target: system, both: false, price: managementBase },
                { name: "Website + management system", target: system, both: true, price: WEBSITE_MANAGEMENT_PRICE },
              ].map(({ name, target, both, price }) => <label key={name} className="flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm has-[:checked]:border-indigo-600">
                <input type="radio" name="scope" checked={target.value === service && (isSystem ? includeSite === both : true)} onChange={() => {
                  if (target.value !== service) setSpecialties(previous => ({ ...previous, [target.value]: specialtiesFor(target.label).some(item => item.id === specialty) ? specialty : "" }));
                  setService(target.value);
                  setIncludeSite(both);
                }} className="mt-1 accent-indigo-700" />
                <span><strong className="block">{name}</strong>{money(price)}</span>
              </label>)}
            </div>
          </fieldset>}
        </div>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="rounded-3xl border bg-white p-4 sm:p-6 md:p-8">
            <h2 className="text-xl font-semibold">02 · Included in your base price</h2>
            <ul className="my-4 space-y-2 rounded-2xl bg-slate-50 p-4">{project.included.map(entry => <li key={entry} className="flex items-center gap-3 text-sm"><Check size={16} className="shrink-0 text-emerald-700" />{entry}</li>)}</ul>
            <h3 className="font-semibold">Not included in this estimate</h3>
            <ul className="mt-2 space-y-2 text-sm text-slate-600">{project.excluded.map(entry => (
              <li key={entry} className="flex items-start gap-3"><X size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{entry}</li>
            ))}</ul>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">03 · Optional add-ons</h2>
              {items.length > 0 && <button type="button" className="text-sm font-semibold text-indigo-700"
                onClick={() => setChoices(previous => ({...previous, [key]: []}))}>Clear extras ({items.length})</button>}
            </div>
            {groups.map((group, index) => <details key={key + group} open={index === 0} className={styles.group}>
              <summary className="cursor-pointer py-4 font-semibold">{group} <span className="text-sm font-normal text-slate-500">{items.filter(item => item.group === group).length} / {project.extras.filter(item => item.group === group).length} selected</span></summary>
              {project.extras.filter(item => item.group === group).map(item => (
                <label key={item.id} className={styles.extra}>
                  <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} className="mt-1 h-5 w-5 shrink-0 accent-indigo-700" />
                  <span><strong className="block">{item.name}</strong><span className="text-sm text-slate-600">{item.detail}</span><span className="mt-1 block text-sm font-semibold text-indigo-700">+ {money(item.price)}</span></span>
                </label>
              ))}
            </details>)}
            <label htmlFor="notes" className="mt-6 block font-semibold">Project notes (optional)</label>
            <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} maxLength={700} rows={3} placeholder="Anything else we should know?" className="mt-2 w-full rounded-xl border p-3" />
          </div>
          <aside id="quote-total" className={`${styles.card} scroll-mt-28 lg:sticky lg:top-28`}>
            <header className={styles.header}><h2>Your estimate</h2><p>{project.name}</p></header>
            <dl className="mt-6 space-y-3 text-sm">
              {[...project.fees, ...items].map(item => (
                <div key={item.id} className="flex justify-between gap-4"><dt className="flex items-center gap-2">{items.includes(item) && <button type="button" aria-label={"Remove " + item.name} onClick={() => toggle(item.id)} className="rounded-full bg-slate-100 p-1.5 hover:bg-indigo-100"><X size={14} /></button>}{item.name}</dt><dd className="whitespace-nowrap">{money(item.price)}</dd></div>
              ))}
            </dl>
            <div className={styles.total} aria-live="polite" aria-atomic="true">
              <span>Estimated total</span><strong key={total} className="mt-1 block text-3xl">{money(total)}</strong>
            </div>
            <p className="mt-3 text-sm text-slate-600">One-time project estimate. Hosting, domain and provider fees are separate. We’ll confirm the scope with you.</p>
            <ShareQuote total={total} pdfPath={`/quote/pdf?${pdfParams}`} message={message} onDownload={savePdf} downloading={downloadState === "Preparing PDF…"} />
            <div className={styles.actions}>
              <a href={whatsAppUrl(message)} target="_blank" rel="noopener noreferrer">Share text only <ArrowUpRight size={15} /></a>
              <button type="button" onClick={savePdf} disabled={downloadState === "Preparing PDF…"}><Download size={15} /> Download PDF</button>
            </div>
            <span role="status" className="text-sm">{downloadState}</span>
          </aside>
        </div>
      </div>
    </section>
  );
}
