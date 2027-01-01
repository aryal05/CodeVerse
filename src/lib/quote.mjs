// One-time project and implementation fees in Nepalese rupees.
const BASE_PRICE = 30000;
export const WEBSITE_PRICE = 40000;
export const WEBSITE_MANAGEMENT_PRICE = 60000;
export function managementBaseFor(specialty) {
  return specialty === "travel-agency" ? 35000 : 45000;
}
export const money = value => `NPR ${value.toLocaleString("en-US")}`;

function feature(id, name, price, group, detail) {
  return { id, name, price, group, detail };
}
const booking = feature("booking", "Appointment booking", 8000, "Customer tools", "Let visitors reserve an available time.");
const payments = feature("payments", "Online payment integration", 12000, "Customer tools", "Connect one gateway to your checkout.");
const accounts = feature("accounts", "Customer accounts", 7000, "Customer tools", "Give returning customers their own sign-in.");
const mail = feature("notifications", "Automated email workflows", 4000, "Automation", "Trigger reminders and follow-ups from order or workflow events.");
const reports = feature("reports", "Custom reporting and exports", 10000, "Operations", "Build tailored performance reports with downloadable data.");
const language = feature("language", "Multilingual publishing", 10000, "Publishing", "Manage translated pages with language-specific navigation.");
const assistant = feature("assistant", "AI enquiry assistant", 20000, "Customer tools", "Answer visitor questions using your published content.");
const branches = feature("branches", "Multi-branch stock transfers", 15000, "Operations", "Track stock by location and reconcile transfers between branches.");
const approvals = feature("approvals", "Multi-stage approvals", 12000, "Automation", "Route requests to the right reviewers with an approval history.");
const shipping = feature("shipping", "Courier integration", 10000, "Fulfilment", "Connect one courier for shipment creation and tracking.");
const prototype = feature("prototype", "Interactive prototype", 5000, "Design deliverables", "Link key screens into a testable user journey.");
const designSystem = feature("design-system", "Reusable component library", 12000, "Design deliverables", "Document component variants, interaction states and design tokens.");

const contentAdmin = "Admin panel for website content updates only";
const websitePattern = /web.development|website|web.design/i;
const profiles = [
  [websitePattern, ["Home, company and service pages", "Contact form and FAQ", "Mobile-friendly layouts and basic SEO"], [booking, payments, accounts, language, assistant]],
  [/pos|point.of.sale/i, ["Billing and receipts", "Product inventory", "Staff access"], [branches, reports, payments]],
  [/management/i, ["Records dashboard", "Task tracking", "Team permissions"], [approvals, mail, reports]],
  [/commerce|online.store/i, ["Product catalogue", "Shopping cart", "Order enquiries"], [payments, shipping, mail, reports]],
  [/design|ui.ux/i, ["Core screen layouts", "Responsive design files", "Developer handoff"], [prototype, designSystem]],
  [/mobile|app development/i, ["Core application screens", "Navigation", "Device testing"], [accounts, payments, mail]],
];
const webSpecialties = [
  { id: "hotel", name: "Hotel", included: ["Room and rate listings", "Amenities and photo gallery", "Stay enquiry form and responsive pages"], extras: [{ ...booking, name: "Online room reservations", detail: "Let guests reserve an available room for their stay." }, payments, language, mail] },
  { id: "travel-agency", name: "Travel agency", included: ["Tour package listings and destinations", "Package enquiry form", "Responsive pages and basic SEO"], extras: [{ ...booking, name: "Tour reservations", detail: "Accept bookings for a selected package and travel date." }, payments, language, mail] },
  { id: "trekking", name: "Trekking", included: ["Trek listings with difficulty and duration", "Day-by-day itineraries", "Trip enquiries and mobile-friendly pages"], extras: [{ ...booking, name: "Group departure booking", detail: "Reserve places on a scheduled trek." }, payments, language, mail] },
  { id: "vehicle-rental", name: "Vehicle rental", included: ["Fleet listings with rates and specifications", "Pickup and return enquiry form", "Responsive vehicle detail pages"], extras: [{ ...booking, name: "Fleet availability and reservations", detail: "Reserve a vehicle for a date range and block overlapping bookings." }, payments, mail, reports] },
];
const softwareSpecialties = [
  { id: "crm", name: "CRM", included: ["Customer and contact records", "Activity history", "Team access"], extras: [mail, approvals] },
  { id: "custom-software", name: "Custom software", included: ["Requirements review for one core workflow", "Record entry and status tracking", "Testing and team handover"], extras: [approvals, reports, mail, accounts] },
];
const managementModules = [
  feature("invoicing", "Invoicing and billing", 8000, "Management modules", "Create itemized invoices, record payments and track balances."),
  feature("sales-reports", "Sales reporting", 10000, "Management modules", "Track sales by period, compare performance and export summaries."),
  feature("leads", "Lead tracking", 7000, "Management modules", "Assign enquiries, schedule follow-ups and move deals through a pipeline."),
];
const industryRecords = {
  hotel: "Room and guest records",
  "travel-agency": "Trip and traveller records",
  trekking: "Departure, guide and group records",
  "vehicle-rental": "Fleet and renter records",
};
const industrySystems = webSpecialties.map(({ id, name }) => ({
  id, name, included: [industryRecords[id], "Staff dashboard and activity counts", "Role-based team access"], extras: [mail, approvals],
}));
export function specialtiesFor(service) {
  if (websitePattern.test(service)) return webSpecialties;
  if (/management/i.test(service)) return [...industrySystems, ...softwareSpecialties];
  return [];
}
export function projectFor(service, specialty = "", withWebsite = false) {
  const option = specialtiesFor(service).find(item => item.id === specialty);
  const match = profiles.find(([pattern]) => pattern.test(service));
  const management = /management/i.test(service);
  const name = option ? service + " / " + option.name : service;
  const included = option?.included || match?.[1] || ["Requirements review", "Core workflow design", "Testing and handover"];
  const extras = option?.extras || match?.[2] || [booking, payments, accounts, mail, reports];
  if (websitePattern.test(service)) {
    return {
      name, base: WEBSITE_PRICE,
      fees: [{ id: "base", name: "Website with content admin panel", price: WEBSITE_PRICE }],
      included: [...included, contentAdmin],
      extras: extras.map(item => item.id === "payments" ? { ...item, price: 15000 } : item),
    };
  }
  const fees = [{ id: "base", name: management ? "Management system setup" : "Base project", price: management ? managementBaseFor(specialty) : BASE_PRICE }];
  const project = { name, included, fees, base: fees[0].price, extras: management ? [...managementModules, ...extras.filter(item => item.id !== "reports")] : extras };
  if (management && withWebsite) {
    const website = projectFor("Web Development", specialty);
    project.fees = [
      ...website.fees,
      { id: "management", name: "Full management system (package rate)", price: WEBSITE_MANAGEMENT_PRICE - website.base },
    ];
    project.name += " + website";
    project.base = WEBSITE_MANAGEMENT_PRICE;
    project.included = [
      ...website.included.map(item => item === contentAdmin ? "Website content editing in the management dashboard" : item),
      ...included.filter(item => !["Team permissions", "Role-based team access", "Team access"].includes(item)),
      "Multiple staff users with role-based access",
      "Invoicing and billing",
    ];
    project.extras = [
      ...website.extras.filter(item => item.id !== "reports" && !project.extras.some(existing => existing.id === item.id)),
      ...project.extras.filter(item => item.id !== "invoicing"),
    ];
  }
  return project;
}
export function buildQuote(service, ids, notes = "", specialty = "", withWebsite = false) {
  const project = projectFor(service, specialty, withWebsite);
  const items = project.extras.filter(item => ids.includes(item.id));
  const exclusions = [];
  if (websitePattern.test(service)) exclusions.push("Management dashboard, staff accounts and invoicing");
  if (/management/i.test(service) && !withWebsite) exclusions.push("Public website");
  const unselected = project.extras.filter(item => !ids.includes(item.id));
  if (unselected.length) exclusions.push(unselected.map(item => item.name).join(", "));
  exclusions.push("Hosting, domain registration and third-party provider fees");
  project.excluded = exclusions;
  const total = items.reduce((sum, item) => sum + item.price, project.base);
  const message = [
    "Hello CodeVerse! I'd like to discuss this project quote.",
    `Service: ${project.name}`,
    `Included: ${project.included.join(", ")}`, ...project.fees.map(fee => `${fee.name}: ${money(fee.price)}`),
    ...items.map(item => `${item.name}: ${money(item.price)}`),
    `Not included: ${project.excluded.join(". ")}.`,
    `Estimated total: ${money(total)}`, notes.trim() && `Project notes: ${notes.trim()}`,
  ].filter(Boolean).join("\n");
  return { project, items, total, message };
}
