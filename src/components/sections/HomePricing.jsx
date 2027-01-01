"use client";

import SnowPanel from "./SnowPanel";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { buildQuote, money } from "@/lib/quote.mjs";

const modules = ["payments", "sales-reports", "leads"];
const examples = [
  { title: "Website", specialty: "", extras: ["booking", "payments"] },
  { title: "Travel agency", specialty: "travel-agency", extras: modules },
  { title: "Hotel", specialty: "hotel", extras: modules },
];

export default function HomePricing({ standalone = false }) {
  const Heading = standalone ? "h1" : "h2";
  const [example, setExample] = useState(examples[0]);
  const [choices, setChoices] = useState({});
  const { specialty, extras } = example;
  const selected = choices[specialty] ?? [];
  const both = Boolean(specialty);
  const { project, total } = buildQuote(
    both ? "Business Management Systems" : "Web Development", selected, "", specialty, both
  );
  const params = new URLSearchParams({ service: both ? "business-management" : "web-development" });
  if (both) {
    params.set("specialty", specialty);
    params.set("website", "1");
  }
  if (selected.length) params.set("addons", selected.join(","));

  return (
    <section id="pricing" className="bg-slate-50 px-5 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-700">Transparent pricing</p>
        <Heading className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">{standalone ? "What will your project cost?" : "See what each feature costs"}</Heading>
        <p className="mt-4 text-slate-600">Choose a website or explore a hotel or travel package with management, staff accounts and billing. Online payments are optional.</p>
        <div className="my-6 flex gap-1 rounded-2xl border bg-white p-1 sm:w-fit" role="group" aria-label="Pricing example">
          {examples.map(option => (
            <button key={option.title} type="button" aria-pressed={example === option} onClick={() => setExample(option)}
              className="min-h-11 grow rounded-xl px-1 text-sm font-semibold text-slate-600 aria-pressed:bg-indigo-700 aria-pressed:text-white sm:px-6">
              {option.title}
            </button>
          ))}
        </div>
        <div className="grid overflow-hidden rounded-3xl border bg-white md:grid-cols-2">
          <div className="p-5 md:p-8">
            <h3 className="text-xl font-semibold">{both ? "Website + management system" : "Business website"}</h3>
            {project.fees.map(fee => (
              <div key={fee.id} className="mt-4 flex justify-between gap-2 text-sm font-semibold">
                <span>{fee.name}</span>
                <span className="whitespace-nowrap">{money(fee.price)}</span>
              </div>
            ))}
            <ul className="mt-5 space-y-2 border-t pt-5 text-sm text-slate-600">
              {project.included.map(item => <li className="flex gap-2" key={item}>
                <Check size={17} aria-hidden="true" className="shrink-0 text-indigo-600" />{item}
              </li>)}
            </ul>
            <h4 className="mt-5 border-t pt-4 text-sm font-semibold">Not included in this estimate</h4>
            <p className="mt-2 text-sm text-slate-600">{project.excluded.join(". ")}.</p>
          </div>
          <SnowPanel>
            <fieldset>
              <legend className="mb-2 font-semibold">Optional add-ons</legend>
              {project.extras.filter(item => extras.includes(item.id)).map(item => (
                <label key={item.id} className="flex min-h-12 cursor-pointer items-center gap-2 py-2 text-sm">
                  <input type="checkbox" checked={selected.includes(item.id)} className="h-4 w-4 shrink-0 accent-indigo-700"
                    onChange={event => setChoices({ ...choices, [specialty]: event.target.checked
                      ? [...selected, item.id] : selected.filter(id => id !== item.id) })} />
                  {item.name}
                  <span className="ml-auto whitespace-nowrap tabular-nums">{money(item.price)}</span>
                </label>
              ))}
            </fieldset>
            <div className="mt-4 border-t border-slate-300 pt-5" aria-live="polite">
              <span className="text-sm text-slate-600">Estimated total</span>
              <strong key={total} className="mt-1 block text-3xl tabular-nums">{money(total)}</strong>
            </div>
            <Link href={"/quote?" + params} prefetch={false} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-indigo-700 p-3 font-semibold text-white shadow-md transition-colors hover:bg-indigo-800">
              Get my quote <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </SnowPanel>
        </div>
        {standalone && <Link href="/quote" className="mt-6 inline-flex items-center gap-2 font-semibold text-indigo-700">Explore all five project types <ArrowUpRight size={18} /></Link>}
      </div>
    </section>
  );
}
