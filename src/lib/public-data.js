import { unstable_cache } from "next/cache";
import {
  getOptionalDb,
  isUuid,
  mapProject,
  mapService,
  safeImageUrl,
} from "@/lib/api-helpers";
import { PUBLIC_CACHE_TAGS } from "@/lib/cache-tags";
import { additionalService, withAdditionalServices } from "@/lib/service-catalog.mjs";

const PROJECT_DETAIL_COLUMNS = `
  id,title,slug,description,full_description,category,image,gallery,
  technologies,client,duration,link,github,featured,status,"order",
  meta_title,meta_description,created_at,updated_at
`;

async function loadHomepageProjects(db, signal) {
  const primary = await db
    .from("projects")
    .select("id,title,slug,category,client,description,link,image,technologies,created_at")
    .order("order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(20)
    .abortSignal(signal);

  if (!primary.error) return primary;

  // A connectivity failure is not a schema mismatch. Do not repeat a slow
  // request when the database cannot be reached.
  if (signal.aborted || !primary.error.code || primary.error.code === "FETCH_ERROR") return primary;

  // Keep the homepage compatible with older project tables that may not have
  // every optional column yet (or may not have an order column).
  return db
    .from("projects")
    .select("id,title,slug,category,client,description,link,image,created_at")
    .order("created_at", { ascending: false })
    .limit(20)
    .abortSignal(signal);
}

async function loadHomepageData() {
  const empty = { projects: [], services: [], testimonials: [], pricing: [] };
  const db = getOptionalDb();
  if (!db) return empty;

  // Keep an unavailable database from holding the entire homepage in its
  // loading state. The admin can still manage the data once connectivity returns.
  const signal = AbortSignal.timeout(10_000);

  const [projectsRes, servicesRes, testimonialsRes, pricingRes] = await Promise.all([
    loadHomepageProjects(db, signal),
    db.from("services")
      .select("id,title,slug,short_description,description,icon")
      .eq("active", true)
      .eq("featured", true)
      .order("order", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(3)
      .abortSignal(signal),
    db.from("testimonials")
      .select("id,name,role,company,content,rating")
      .eq("active", true)
      .order("order", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(3)
      .abortSignal(signal),
    db.from("pricing_plans")
      .select("*")
      .eq("is_active", true)
      .order("order", { ascending: true })
      .limit(3)
      .abortSignal(signal),
  ]);

  // Keep the homepage useful when an optional content table is unavailable.
  // A services/testimonials/pricing issue must not hide valid project records.
  if (projectsRes.error) console.warn("Homepage projects are unavailable:", projectsRes.error.message || projectsRes.error);

  return {
    projects: (projectsRes.data || []).map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      image: safeImageUrl(row.image),
      category: row.category,
      client: row.client,
      description: row.description,
      link: row.link,
      createdAt: row.created_at,
      technologies: Array.isArray(row.technologies) ? row.technologies : [],
    })),
    services: (servicesRes.data || []).map(mapService),
    testimonials: testimonialsRes.data || [],
    pricing: (pricingRes.data || []).map(normalizePricingPlan),
  };
}

async function loadServices() {
  const db = getOptionalDb();
  if (!db) return withAdditionalServices();
  const { data, error } = await db.from("services")
    .select('id,title,slug,short_description,description,icon,image,technologies,features,featured,active,"order",created_at')
    .order("order", { ascending: true });
  if (error) throw error;
  return withAdditionalServices((data || []).map((row) => ({
    ...mapService(row),
    image: safeImageUrl(row.image),
  })));
}

async function loadService(slug) {
  const db = getOptionalDb();
  if (!db) return additionalService(slug);
  const { data, error } = await db.from("services").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data ? (data.active === false ? null : { ...mapService(data), image: safeImageUrl(data.image) }) : additionalService(slug);
}

async function loadProjects() {
  const db = getOptionalDb();
  if (!db) return [];
  const { data, error } = await db.from("projects")
    .select('id,title,slug,description,category,technologies,client,link,image,created_at,featured,status,"order"')
    .order("order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    ...row,
    _id: row.id,
    createdAt: row.created_at,
    image: safeImageUrl(row.image),
  }));
}

async function loadProject(id) {
  const db = getOptionalDb();
  if (!db) return null;
  const query = isUuid(id)
    ? db.from("projects").select(PROJECT_DETAIL_COLUMNS).eq("id", id)
    : db.from("projects").select(PROJECT_DETAIL_COLUMNS).eq("slug", id);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const project = mapProject(data);
  const version = data.updated_at ? Date.parse(data.updated_at) : 1;
  const imageEndpoint = (slot) =>
    `/api/project-images/${encodeURIComponent(data.id)}/${slot}?v=${version}`;

  // Keep multi-megabyte legacy data URIs out of cached RSC payloads while
  // preserving the images through a cacheable binary endpoint.
  if (String(project.image || "").startsWith("data:")) {
    project.image = imageEndpoint("cover");
  }
  project.gallery = project.gallery.map((image, index) =>
    String(image || "").startsWith("data:")
      ? imageEndpoint(String(index))
      : image,
  );

  return project;
}

function normalizePricingPlan(plan) {
  return {
    ...plan,
    features: plan.features || [],
    highlighted_features: plan.highlighted_features || [],
    not_included: plan.not_included || [],
  };
}

async function loadPricingPlans() {
  const db = getOptionalDb();
  if (!db) return [];
  const { data, error } = await db.from("pricing_plans")
    .select("*")
    .eq("is_active", true)
    .order("order", { ascending: true });
  if (error) throw error;
  return (data || []).map(normalizePricingPlan);
}

// Homepage project content is managed from the admin panel. Read it directly
// so a newly created or edited project is visible without waiting for a stale
// five-minute RSC cache to expire.
export const getHomepageData = loadHomepageData;

export const getServices = unstable_cache(loadServices, ["services-list-v3"], {
  revalidate: 600,
  tags: [PUBLIC_CACHE_TAGS.services],
});

export const getService = unstable_cache(loadService, ["service-detail-v3"], {
  revalidate: 600,
  tags: [PUBLIC_CACHE_TAGS.services],
});

// Projects are managed from the admin panel and must be visible on the public
// portfolio immediately after an insert/update. Keep this query uncached so a
// deployment never serves a stale project list after the database changes.
export const getProjects = loadProjects;

export const getProject = unstable_cache(loadProject, ["project-detail-v2"], {
  revalidate: 600,
  tags: [PUBLIC_CACHE_TAGS.projects],
});

export const getPricingPlans = unstable_cache(loadPricingPlans, ["pricing-list-v2"], {
  revalidate: 600,
  tags: [PUBLIC_CACHE_TAGS.pricing],
});
