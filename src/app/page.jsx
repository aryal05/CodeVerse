import OfficeMap from "@/components/sections/OfficeMap";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Services from "@/components/sections/Services";
import ProjectShowcase from "@/components/sections/ProjectShowcase";
import HomePricing from "@/components/sections/HomePricing";
import Process from "@/components/sections/Process";
import Testimonials from "@/components/sections/Testimonials";
import CTA from "@/components/sections/CTA";
import { getHomepageData } from "@/lib/public-data";

// Homepage content is managed from the admin database and must not be served
// from a stale prerendered snapshot after a project is created or edited.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  let data = { projects: [], services: [], testimonials: [] };
  try { data = await getHomepageData(); } catch {}
  const { projects, services, testimonials } = data;

  return (
    <>
      <Hero projects={projects} />
      <ProjectShowcase projects={projects} />
      <Services services={services} />
      <About />
      <Process />
      <Testimonials testimonials={testimonials} />
      <HomePricing />
      <CTA />
      <OfficeMap />
    </>
  );
}
