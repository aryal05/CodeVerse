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

// Admin mutations invalidate "/" immediately. Refresh direct database edits
// in the background without blocking every visitor on three database queries.
export const revalidate = 60;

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
