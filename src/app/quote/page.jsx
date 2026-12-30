import Link from "next/link";
import { getServices } from "@/lib/public-data";
import QuoteBuilder from "./QuoteBuilder";
import { projectFor } from "@/lib/quote.mjs";

export const metadata = { title: "Build your project quote", alternates: { canonical: "/quote" } };

export default async function QuotePage({ searchParams }) {
  const records = await getServices().catch(() => []);
  const services = records.map(service => ({
    value: service.slug,
    label: service.title,
    description: service.short_description,
  }));
  if (!services.length) {
    return <section className="mx-auto max-w-3xl px-6 py-36"><h1 className="text-3xl font-semibold">Build your project quote</h1><p className="my-4">The service list is temporarily unavailable.</p><Link className="underline" href="/contact">Discuss your project with us</Link></section>;
  }
  const { service, addons } = await searchParams;
  const initial = services.find(option => option.value === service) || services[0];
  const requested = new Set(typeof addons === "string" ? addons.split(",") : []);
  const selected = projectFor(initial.label).extras.filter(item => requested.has(item.id)).map(item => item.id);
  return <QuoteBuilder key={[initial.value, ...selected].join(":")} services={services} initial={initial.value} initialSelected={selected} />;
}
