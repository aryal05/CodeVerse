// One-time project and implementation fees in Nepalese rupees.
export const BASE_PRICE = 30000;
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

const profiles = [
  [/web.development|website|web.design/i, ["Home, company and service pages", "Contact form and FAQ", "Mobile-friendly layouts and basic SEO"], [booking, payments, accounts, language, assistant]],
  [/pos|point.of.sale/i, ["Billing and receipts", "Product inventory", "Staff access"], [branches, reports, payments]],
  [/management/i, ["Records dashboard", "Task tracking", "Team permissions"], [approvals, mail, reports]],
  [/commerce|online.store/i, ["Product catalogue", "Shopping cart", "Order enquiries"], [payments, shipping, mail, reports]],
  [/design|ui.ux/i, ["Core screen layouts", "Responsive design files", "Developer handoff"], [prototype, designSystem]],
  [/mobile|app development/i, ["Core application screens", "Navigation", "Device testing"], [accounts, payments, mail]],
];
export function projectFor(service) {
  const match = profiles.find(([pattern]) => pattern.test(service));
  return { name: service, base: BASE_PRICE, included: match?.[1] || ["Requirements review", "Core workflow design", "Testing and handover"], extras: match?.[2] || [booking, payments, accounts, mail, reports] };
}
export function buildQuote(service, ids, notes = "") {
  const project = projectFor(service);
  const items = project.extras.filter(item => ids.includes(item.id));
  const total = items.reduce((sum, item) => sum + item.price, project.base);
  const message = [
    "Hello CodeVerse! I'd like to discuss this project quote.",
    `Service: ${service}`,
    `Included: ${project.included.join(", ")}`, `Base project: ${money(project.base)}`,
    ...items.map(item => `${item.name}: ${money(item.price)}`),
    `Estimated total: ${money(total)}`, notes.trim() && `Project notes: ${notes.trim()}`,
  ].filter(Boolean).join("\n");
  return { project, items, total, message };
}
