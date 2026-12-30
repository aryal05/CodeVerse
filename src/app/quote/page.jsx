import Link from "next/link";
import { getServices } from "@/lib/public-data";
import QuoteBuilder from "./QuoteBuilder";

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
  const { service } = await searchParams;
  const initial = services.find(option => option.value === service)?.value || services[0].value;
  return <QuoteBuilder key={initial} services={services} initial={initial} />;
}
