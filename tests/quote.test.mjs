import test from "node:test";
import assert from "node:assert/strict";
import { buildQuote, specialtiesFor } from "../src/lib/quote.mjs";

const website = "Web Development";
const management = "Business Management Systems";

test("website includes content editing only for every industry", () => {
  for (const { id } of [{ id: "" }, ...specialtiesFor(website)]) {
    const { project, total, message } = buildQuote(website, [], "", id);
    assert.equal(total, 40000);
    assert.match(project.included.join(), /content updates only/);
    assert.match(project.excluded.join(), /staff accounts and invoicing/);
    assert.match(message, /Estimated total: NPR 40,000/);
  }
});

test("combined pricing includes staff and billing even on older invoicing links", () => {
  for (const { id } of [{ id: "" }, ...specialtiesFor(management)]) {
    const base = buildQuote(management, ["invoicing"], "", id, true);
    assert.equal(base.total, 60000);
    assert.equal(base.items.length, 0);
    assert.match(base.project.included.join(), /Multiple staff users/);
    assert.match(base.project.included.join(), /Invoicing and billing/);
    assert.match(base.project.excluded.join(), /Online payment integration/);
    const paid = buildQuote(management, ["payments", "payments", "invoicing"], "", id, true);
    assert.equal(paid.total, 75000);
    assert.deepEqual(paid.items.map(item => item.price), [15000]);
    assert.doesNotMatch(paid.project.excluded.join(), /Online payment integration/);
    assert.match(paid.message, /Estimated total: NPR 75,000/);
    assert.equal(paid.project.fees.reduce((sum, fee) => sum + fee.price, 0), 60000);
  }
});

test("standalone management and unrelated project rates stay unchanged", () => {
  assert.equal(buildQuote(management, [], "", "travel-agency").total, 35000);
  assert.equal(buildQuote(management, ["invoicing"], "", "hotel").total, 53000);
  assert.equal(buildQuote("POS Systems", ["payments"]).total, 42000);
});
