import { Download, FileText, Share2 } from "lucide-react";
import { money } from "@/lib/quote.mjs";
import { whatsAppUrl } from "@/lib/contact";
import { absoluteUrl } from "@/lib/site";

export default function ShareQuote({ total, message, pdfPath, onDownload, downloading }) {
  const chat = whatsAppUrl(message + "\nBranded quote PDF: " + absoluteUrl(pdfPath));
  return <>
    <a href={chat} target="_blank" rel="noopener noreferrer" className="mt-6 block w-full rounded-xl bg-slate-900 p-3 text-center font-semibold text-white hover:bg-slate-800"><Share2 size={17} className="mr-2 inline" />Share PDF and quote on WhatsApp</a>
    <nav aria-label="Quote actions" className="fixed left-2 right-[72px] z-[75] mx-auto grid max-w-md grid-cols-[1.4fr_1fr_1fr] gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl min-[1025px]:hidden" style={{bottom:"max(8px, env(safe-area-inset-bottom))"}}>
      <a href="#quote-total" className="flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-2 py-2 text-white"><FileText size={20} className="max-[400px]:hidden"/><span className="leading-tight"><strong className="block text-sm">Quote</strong><span className="text-xs">{money(total)}</span></span></a>
      <a href={chat} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center rounded-xl py-1 text-xs font-semibold"><Share2 size={19}/>Share</a>
      <button type="button" disabled={downloading} onClick={onDownload} className="flex flex-col items-center justify-center rounded-xl py-1 text-xs font-semibold"><Download size={19}/>{downloading ? "Preparing…" : "Download"}</button>
    </nav>
  </>;
}
