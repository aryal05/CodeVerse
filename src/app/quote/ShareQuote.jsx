"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Share2 } from "lucide-react";
import { money } from "@/lib/quote.mjs";
import { whatsAppUrl } from "@/lib/contact";
import { createQuoteFile } from "./downloadQuote";

export default function ShareQuote({ quote, message, onDownload, downloading }) {
  const panel = useRef(null);
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [native, setNative] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setUrl(localUrl);
    return () => URL.revokeObjectURL(localUrl);
  }, [file]);

  async function prepare() {
    setBusy(true);
    setStatus("Preparing your PDF…");
    try {
      const result = await createQuoteFile(quote);
      setFile(result);
      setNative(Boolean(navigator.share && navigator.canShare?.({ files: [result] })));
      setStatus("");
    } catch {
      setStatus("The PDF could not be prepared. Tap again to retry.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    try {
      setBusy(true);
      await navigator.share({ files: [file], title: "CodeVerse Build project quote", text: message });
      setStatus("");
    } catch (error) {
      if (error.name === "AbortError") setStatus("Sharing cancelled. Your quote is ready to share again.");
      else {
        setNative(false);
        setStatus("File sharing is unavailable here.");
      }
    } finally {
      setBusy(false);
    }
  }

  const button = "mt-3 block w-full rounded-xl bg-slate-900 p-3 text-center font-semibold text-white hover:bg-slate-800";
  return <><div ref={panel} className="mt-6 scroll-mt-24">
    {!file ? <button type="button" onClick={prepare} disabled={busy} className={button}><Share2 size={17} className="mr-2 inline" />Share quote on WhatsApp</button>
      : <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="font-semibold">Share your branded PDF</h3>
        {native ? <>
          <p className="mt-2 text-sm">Choose WhatsApp, select CodeVerse Build (+977 9828556757), then review and send.</p>
          <button type="button" disabled={busy} onClick={share} className={button}>Share PDF and quote</button>
        </> : <>
          <p className="mt-2 text-sm">Save the PDF, then open our chat at +977 9828556757. Attach the saved file as a document and send it with your quote.</p>
          {url && <a className={button} href={url} download={file.name}>Save branded PDF</a>}
          <a className={button} href={whatsAppUrl(message)} target="_blank" rel="noopener noreferrer">Open CodeVerse WhatsApp</a>
        </>}
      </div>}
    <span role="status" className="text-sm">{status}</span>
  </div>
    <nav aria-label="Quote actions" className="fixed inset-x-2 z-[75] mx-auto grid max-w-md grid-cols-[1.4fr_1fr_1fr] gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl min-[1025px]:hidden" style={{bottom:"max(8px, env(safe-area-inset-bottom))"}}>
      <a href="#quote-total" className="flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-2 py-2 text-white"><FileText size={20}/><span className="leading-tight"><strong className="block text-sm">Quote</strong><span className="text-xs">{money(quote.total)}</span></span></a>
      <button type="button" disabled={busy} onClick={() => { panel.current?.scrollIntoView({block:"center"}); if (!file) prepare(); else if (native) share(); }} className="flex flex-col items-center justify-center rounded-xl py-1 text-xs font-semibold"><Share2 size={19}/>Share</button>
      <button type="button" disabled={downloading} onClick={onDownload} className="flex flex-col items-center justify-center rounded-xl py-1 text-xs font-semibold"><Download size={19}/>{downloading ? "Preparing…" : "Download"}</button>
    </nav>
  </>;
}
