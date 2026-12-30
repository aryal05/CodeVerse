import { renderQuote } from "@/lib/render-quote";

export async function downloadQuote(quote) {
  const logo = new Image();
  logo.src = "/logo_company.png";
  await logo.decode();
  const { pdf, name } = await renderQuote(quote, logo);
  pdf.save(name);
}
