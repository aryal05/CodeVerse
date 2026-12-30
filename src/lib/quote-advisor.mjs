// Example client requests for the local, catalog-grounded text recommender.
const examples = {
  booking: "book booking bookings appointments reservations schedule appointments reserve slots salon clinic calendar",
  payments: "pay payments payment gateway checkout esewa khalti cards transactions accept money online",
  accounts: "accounts login sign in register profiles returning customers membership",
  notifications: "email confirmations notifications notify receipts send reminders updates",
  content: "edit publish update articles blog content cms admin",
  reports: "reports reporting analytics sales performance dashboard exports insights",
  dark: "dark night appearance low light theme",
  language: "multilingual translation languages nepali english translate",
  assistant: "chatbot bot ai assistant chat automated answers enquiries",
  plans: "plans pricing rates price list packages",
  team: "team staff directory employees bios",
  partners: "partners clients sponsors logos",
  awards: "awards accreditation certificates achievements",
  downloads: "download brochure forms files library",
  events: "events calendar upcoming events",
  jobs: "jobs careers hiring vacancies recruitment",
  prototype: "interactive clickable prototype usability testing walkthrough",
};

const ignore = new Set("a an i we to and or the for of with my our want need customers site website please".split(" "));
function terms(text) {
  return new Set((text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(word => !ignore.has(word)));
}

// IDF weights distinguish specific intentions from words shared across features.
function relevance(extras, goal) {
  const query = terms(goal);
  const docs = extras.map(item => terms([item.name, item.detail || "", examples[item.id] || ""].join(" ")));
  return docs.map(doc => [...query].reduce((score, token) => {
    if (!doc.has(token)) return score;
    const frequency = docs.filter(other => other.has(token)).length;
    return score + 1 + Math.log((docs.length + 1) / (frequency + 1));
  }, 0));
}

export function recommend(project, budget, goal = "") {
  if (!Number.isSafeInteger(budget) || budget < project.base) return null;
  const scores = relevance(project.extras, goal);
  // Keep the best matching bundle at each attainable spend. A tie favors the cheaper bundle.
  const states = new Map([[0, { score: 0, items: [] }]]);
  project.extras.forEach((item, index) => {
    const score = goal.trim() ? scores[index] : 1 / (index + 1) ** 2;
    if (!score) return;
    for (const [cost, previous] of [...states]) {
      const next = cost + item.price;
      if (next + project.base > budget) continue;
      const value = previous.score + score;
      if (value > (states.get(next)?.score ?? -1)) {
        states.set(next, { score: value, items: [...previous.items, item] });
      }
    }
  });
  const [cost, best] = [...states].sort(([a,x],[b,y]) => y.score-x.score || a-b)[0];
  return { items: best.items, total: project.base + cost, remaining: budget-project.base-cost,
    matched: scores.some(Boolean) };
}
