import { readFile } from "node:fs/promises";
import path from "node:path";
import { getServices } from "@/lib/public-data";
import { buildQuote } from "@/lib/quote.mjs";
import { renderQuote } from "@/lib/render-quote";

export const runtime = "nodejs";

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const services = await getServices();
  const service = services.find(record => record.slug === params.get("service"));
  if (!service) return new Response("Unknown quote service", { status: 404 });
  const ids = (params.get("addons") || "").split(",");
  const both = service.slug === "business-management" && params.get("website") === "1";
  const quote = buildQuote(service.title, ids, "", params.get("specialty") || "", both);
  const logo = await readFile(path.join(process.cwd(), "public", "logo_company.png"));
  const { pdf, name } = await renderQuote(quote, logo);
  return new Response(pdf.output("arraybuffer"), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="' + name + '"',
      "X-Robots-Tag": "noindex",
    },
  });
}
