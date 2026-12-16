// Shared names for the contact form and the newly offered services.
export const SERVICE_OPTIONS = [
  { value: 'web', label: 'Web Development' },
  { value: 'pos', label: 'POS Systems' },
  { value: 'management', label: 'Business Management Systems' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'design', label: 'UI/UX Design' },
  { value: 'other', label: 'Other / Custom Software' },
];

// Admin records with the same slug take precedence, including inactive ones.
// These keep the new offerings available before an admin record is created.
export const ADDITIONAL_SERVICES = [
  {
    id: 'pos-systems',
    slug: 'pos-systems',
    title: SERVICE_OPTIONS.find(option => option.value === 'pos').label,
    icon: 'store',
    active: true,
    featured: false,
    description: 'Connect your sales, stock, and daily reports in a point-of-sale system built around the way your business works.',
    features: ['Checkout and billing', 'Product and inventory management', 'Sales reports and dashboards', 'Staff access and permissions'],
    technologies: [],
  },
  {
    id: 'business-management',
    slug: 'business-management',
    title: SERVICE_OPTIONS.find(option => option.value === 'management').label,
    icon: 'layout-dashboard',
    active: true,
    featured: false,
    description: 'Bring your team, customers, and everyday operations together with a management system tailored to your workflows.',
    features: ['Business dashboards and reporting', 'Customer and records management', 'Task and workflow tracking', 'Role-based access and permissions'],
    technologies: [],
  },
];

export function additionalService(slug) {
  return ADDITIONAL_SERVICES.find(service => service.slug === slug) || null;
}

export function withAdditionalServices(records = []) {
  const slugs = new Set(records.map(service => service.slug));
  return [
    ...records.filter(service => service.active !== false),
    ...ADDITIONAL_SERVICES.filter(service => !slugs.has(service.slug)),
  ];
}
