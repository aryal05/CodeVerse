import { SITE_NAME } from "@/lib/site";
import { money } from "@/lib/quote.mjs";

async function renderQuote({ project, items, total, notes, goal, budget }) {
  const { jsPDF } = await import("jspdf");
  const logo = new Image();
  logo.src = "/logo_company.png";
  await logo.decode();
  const pdf = new jsPDF();
  pdf.setProperties({ title: "Project proposal and acceptance | " + project.name, author: SITE_NAME });
  const margin = 18;
  const width = 174;
  let y = 0;
  function header() {
    pdf.setFillColor(241, 243, 253);
    pdf.rect(0, 0, 210, 37, "F");
    const ratio = Math.min(24 / logo.naturalWidth, 24 / logo.naturalHeight);
    pdf.addImage(logo, "PNG", margin, 7, logo.naturalWidth * ratio, logo.naturalHeight * ratio);
    pdf.setTextColor(24, 30, 54);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.text(SITE_NAME, 48, 17);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("Kathmandu, Nepal  |  +977 9828556757", 48, 25);
    pdf.setFillColor(74, 62, 194);
    pdf.rect(0, 36, 210, 1, "F");
    y = 49;
  }
  function space(height) {
    if (y + height > 279) { pdf.addPage(); header(); }
  }
  function line(text, size = 11, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const rows = pdf.splitTextToSize(text, width);
    for (const row of rows) {
      space(8);
      pdf.setFont("helvetica", bold ? "bold" : "normal");
      pdf.setFontSize(size);
      pdf.text(row, margin, y);
      y += size * 0.42 + 2;
    }
  }
  // Browser text shaping preserves client-entered scripts, including Nepali.
  function clientText(text) {
    if (!text?.trim()) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1120;
    canvas.height = 56;
    const ctx = canvas.getContext("2d");
    ctx.font = "30px sans-serif";
    const lines = [];
    let row = "";
    for (const char of text) {
      if (char === "\n" || ctx.measureText(row + char).width > 1100) {
        lines.push(row); row = "";
      }
      if (char !== "\n") row += char;
    }
    lines.push(row);
    for (const value of lines) {
      space(8);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#182036";
      ctx.fillText(value, 0, 38);
      pdf.addImage(canvas.toDataURL(), "PNG", margin, y - 5, width, 8.7);
      y += 8;
    }
  }
  function section(title) {
    space(20);
    y += 4;
    pdf.setTextColor(65, 54, 166);
    line(title, 12, true);
    pdf.setTextColor(24, 30, 54);
  }
  function priceRow(label, amount) {
    space(9);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(label, margin, y);
    pdf.text(money(amount), margin + width, y, { align: "right" });
    pdf.setDrawColor(224, 227, 237);
    pdf.line(margin, y + 2.5, margin + width, y + 2.5);
    y += 8;
  }
  header();
  line("Project proposal & acceptance", 22, true);
  line(project.name + "   |   " + new Date().toLocaleDateString("en-GB", {dateStyle:"long"}), 11);
  section("Project scope");
  project.included.forEach(item => line("- " + item, 10));
  section("One-time project fees");
  project.fees.forEach(fee => priceRow(fee.name, fee.price));
  items.forEach(item => priceRow(item.name, item.price));
  space(19);
  pdf.setFillColor(37, 40, 78);
  pdf.roundedRect(margin, y - 4, width, 14, 2, 2, "F");
  pdf.setTextColor(255);
  pdf.setFont("helvetica","bold");
  pdf.setFontSize(13);
  pdf.text("Estimated total", margin+4, y+5);
  pdf.text(money(total), margin+width-4, y+5, {align:"right"});
  y += 18;
  pdf.setTextColor(24,30,54);
  if (budget) line("Client budget: " + money(budget), 10);
  if (goal) { section("Client goal"); clientText(goal); }
  if (notes) { section("Project notes"); clientText(notes); }
  space(60);
  section("Scope review & acceptance");
  line("Hosting, domain and provider fees are separate. Both parties can use the fields below to confirm the proposed scope and estimate. Delivery dates and payment terms are agreed separately.", 10);
  y += 10;
  for (const [x, label] of [[margin, "Client"], [110, SITE_NAME]]) {
    pdf.setDrawColor(136,143,162);
    pdf.line(x, y, x+80, y);
    pdf.setFontSize(9);
    pdf.text(label + " signature / date", x, y+5);
  }
  const pages = pdf.getNumberOfPages();
  for (let page=1; page<=pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(213,216,228);
    pdf.line(margin,283,192,283);
    pdf.setTextColor(80,85,106);
    pdf.setFont("helvetica","normal");
    pdf.setFontSize(9);
    pdf.text("CodeVerse Build   |   Kathmandu, Nepal", margin, 289);
    pdf.text(page + " / " + pages,192,289,{align:"right"});
  }
  const name = "CodeVerse-Build-" + project.name.replace(/[^a-z0-9]+/gi, "-") + "-Quote.pdf";
  return { pdf, name };
}

export async function createQuoteFile(quote) {
  const { pdf, name } = await renderQuote(quote);
  return new File([pdf.output("blob")], name, { type: "application/pdf" });
}

export async function downloadQuote(quote) {
  const { pdf, name } = await renderQuote(quote);
  pdf.save(name);
}
