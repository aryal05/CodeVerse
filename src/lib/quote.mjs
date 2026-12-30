// One-time project and implementation fees in Nepalese rupees.
export const BASE_PRICE = 30000;
export const money = value => `NPR ${value.toLocaleString("en-US")}`;

function feature(id, name, price, group, detail) {
  return { id, name, price, group, detail };
}
const booking = feature("booking", "Appointment booking", 8000, "Customer tools", "Let visitors reserve an available time.");
const payments = feature("payments", "Online payment integration", 12000, "Customer tools", "Connect one gateway to your checkout.");
const accounts = feature("accounts", "Customer accounts", 7000, "Customer tools", "Give returning customers their own sign-in.");
const content = feature("content", "Content management", 9000, "Operations", "Publish changes from your own admin area.");
const mail = feature("notifications", "Email notifications", 4000, "Operations", "Send confirmations when a customer takes action.");
const reports = feature("reports", "Reporting dashboard", 10000, "Operations", "Review activity and export reports.");
const dark = feature("dark", "Dark appearance", 5000, "Appearance", "Add a switchable low-light theme.");
const assistant = feature("assistant", "AI enquiry assistant", 20000, "Customer tools", "Answer visitor questions using your published content.");
const language = feature("language", "Multilingual content setup", 10000, "Languages", "Add language navigation for translated content.");
const extraPages = [
  ["plans", "Pricing page"], ["team", "Team directory"], ["partners", "Partner showcase"],
  ["awards", "Accreditations page"], ["downloads", "Download library"], ["events", "Events page"],
  ["jobs", "Careers page"],
].map(([id, name]) => feature(id, name, id === "jobs" ? 1500 : 1000, "Additional pages"));

const profiles = [
  [/web.development|website|web.design/i, ["Home and company profile", "Services or portfolio", "Contact and FAQ pages"], [booking, payments, accounts, ...extraPages, content, mail, reports, dark, language, assistant]],
  [/pos|point.of.sale/i, ["Billing and receipts", "Product inventory", "Staff access"], [reports, mail, payments]],
  [/management/i, ["Records dashboard", "Task tracking", "Team permissions"], [reports, mail, accounts]],
  [/commerce|online.store/i, ["Product catalogue", "Shopping cart", "Order enquiries"], [payments, accounts, mail, reports, dark]],
  [/design|ui.ux/i, ["Core screen layouts", "Responsive design files", "Developer handoff"], [feature("prototype", "Interactive prototype", 5000, "Design deliverables", "Link the screens into a testable user journey."), dark]],
  [/mobile|app development/i, ["Core application screens", "Navigation", "Device testing"], [accounts, payments, mail, dark]],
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
