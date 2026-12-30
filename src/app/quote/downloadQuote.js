import { SITE_NAME } from "@/lib/site";
import { money } from "@/lib/quote.mjs";

async function renderQuote({ project, items, total }) {
  const { jsPDF } = await import("jspdf");
  const logo = new Image();
  logo.src = "/logo_company.png";
  await logo.decode();
  const pdf = new jsPDF();
  pdf.setProperties({ title: "Feature and pricing quote | " + project.name, author: SITE_NAME });
  const margin = 18;
  const width = 174;
  let y = 0;
  function header() {
    pdf.setFillColor(241, 243, 253);
    pdf.rect(0, 0, 210, 39, "F");
    const ratio = Math.min(24 / logo.naturalWidth, 24 / logo.naturalHeight);
    pdf.addImage(logo, "PNG", margin, 7, logo.naturalWidth * ratio, logo.naturalHeight * ratio);
    pdf.setTextColor(24, 30, 54);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.text(SITE_NAME, 48, 17);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("New Baneshwor, Kathmandu", 48, 25);
    const contactX = margin + width;
    pdf.textWithLink("codeversebuild@gmail.com", contactX, 13, { align: "right", url: "mailto:codeversebuild@gmail.com" });
    pdf.textWithLink("Phone  +977 976-245-4572", contactX, 20, { align: "right", url: "tel:+9779762454572" });
    pdf.textWithLink("WhatsApp  +977 982-855-6757", contactX, 27, { align: "right", url: "https://wa.me/9779828556757" });
    pdf.setFillColor(74, 62, 194);
    pdf.rect(0, 38, 210, 0.7, "F");
    y = 53;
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
  function section(title) {
    space(20);
    y += 4;
    pdf.setTextColor(65, 54, 166);
    line(title, 12, true);
    pdf.setTextColor(24, 30, 54);
  }
  const right = margin + width - 4;
  const categoryX = margin + 110;
  function tableHeading() {
    pdf.setFillColor(239, 242, 247);
    pdf.rect(margin, y, width, 10, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.setTextColor(58, 68, 86);
    pdf.text("Feature or service", margin + 4, y + 6.5);
    pdf.text("Category", categoryX, y + 6.5);
    pdf.text("Amount", right, y + 6.5, { align: "right" });
    y += 10;
  }
  function priceRow(item, category, last) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    const lines = pdf.splitTextToSize(item.name, 99);
    const height = Math.max(11, 6 + lines.length * 4.5);
    if (y + height + (last ? 20 : 0) > 279) {
      pdf.addPage();
      header();
      tableHeading();
    }
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(24, 30, 54);
    pdf.text(lines, margin + 4, y + 7);
    pdf.text(category, categoryX, y + 7);
    pdf.text(money(item.price), right, y + 7, { align: "right" });
    y += height;
    pdf.setDrawColor(224, 227, 237);
    pdf.line(margin, y, margin + width, y);
  }
  header();
  line("Feature and pricing quote", 22, true);
  line(project.name, 12);
  section("Included features");
  project.included.forEach(item => line("- " + item, 10));
  space(40);
  section("One-time pricing");
  tableHeading();
  const rows = [
    ...project.fees.map(item => ({ item, category: "Base scope" })),
    ...items.map(item => ({ item, category: "Add-on" })),
  ];
  rows.forEach(({ item, category }, index) => priceRow(item, category, index === rows.length - 1));
  y += 5;
  pdf.setFillColor(37, 40, 78);
  pdf.roundedRect(margin, y - 4, width, 14, 2, 2, "F");
  pdf.setTextColor(255);
  pdf.setFont("helvetica","bold");
  pdf.setFontSize(13);
  pdf.text("Estimated total", margin+4, y+5);
  pdf.text(money(total), margin+width-4, y+5, {align:"right"});
  const pages = pdf.getNumberOfPages();
  for (let page=1; page<=pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(213,216,228);
    pdf.line(margin,283,192,283);
    pdf.setTextColor(80,85,106);
    pdf.setFont("helvetica","normal");
    pdf.setFontSize(9);
    pdf.text("CodeVerse Build   |   Feature and pricing quote", margin, 289);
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
