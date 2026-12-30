import { getPricingPlans } from "@/lib/public-data";
import PageHeader from "@/components/ui/PageHeader";
import Pricing from "@/components/sections/Pricing";
import CTA from "@/components/sections/CTA";
import PricingFAQ from "@/components/sections/PricingFAQ";
import Link from "next/link";
import { BASE_PRICE, money } from "@/lib/quote.mjs";

export const revalidate = 600;

export const metadata = {
  title: "Web Development Pricing in Nepal",
  description:
    "Transparent pricing for web development services. From basic websites to enterprise solutions. Find the perfect package for your project.",
  keywords: [
    "web development pricing",
    "website packages",
    "web design cost",
    "nepal web development",
    "affordable website",
  ],
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  let plans = [];
  try { plans = await getPricingPlans(); } catch {}

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        badge="Pricing"
        title="Transparent"
        titleHighlight="Pricing Plans"
        description="Choose the perfect package for your project. All plans include our commitment to quality, timely delivery, and dedicated support."
      />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-slate-900 p-8 text-white">
          <div><h2 className="text-2xl font-semibold">Build your own project</h2><p className="mt-2">Start at {money(BASE_PRICE)} and add the features you need.</p></div>
          <Link href="/quote" className="rounded-full bg-white px-6 py-3 font-semibold text-slate-900">Build your quote</Link>
        </div>
      </div>
      <Pricing plans={plans} />

      <PricingFAQ />

      <CTA />
    </div>
  );
}
