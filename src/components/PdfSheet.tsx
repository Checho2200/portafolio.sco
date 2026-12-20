import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Locale } from "@/data/cv";

export function PdfSheet({url,page,title,locale,onPages}: {
  url:string;page:number;title:string;locale:Locale;onPages:(total:number)=>void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [failed,setFailed] = useState(false);
  const [rendered,setRendered] = useState(0);

  useEffect(()=>{
    let active=true;
    let clean: (()=>void) | undefined;
    async function load() {
      const pdf=await import("pdfjs-dist/legacy/build/pdf.mjs");
      if(!active) return;
      pdf.GlobalWorkerOptions.workerSrc=new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs",import.meta.url).toString();
      const task=pdf.getDocument({url,isEvalSupported:false});
      clean=()=>{void task.destroy();};
      const result=await task.promise;
      if(!active) return;
      setDoc(result);
      onPages(result.numPages);
    }
    load().catch(()=>{ if(active) setFailed(true); });
    return ()=>{active=false;clean?.();};
  },[url,onPages]);

  useEffect(()=>{
    if(!doc) return;
    let active=true;
    let cancel:(()=>void)|undefined;
    doc.getPage(page).then(async sheet=>{
      if(!active || !canvas.current) return;
      const base=sheet.getViewport({scale:1});
      const viewport=sheet.getViewport({scale:2200/Math.max(base.width,base.height)});
      const target=canvas.current;
      target.width=Math.ceil(viewport.width);
      target.height=Math.ceil(viewport.height);
      const task=sheet.render({canvas:target,viewport});
      cancel=()=>task.cancel();
      await task.promise;
      if(active) setRendered(page);
    }).catch(()=>{ if(active) setFailed(true); });
    return ()=>{ active=false;cancel?.(); };
  },[doc,page]);
  return <>
    {rendered!==page && <span role="status">{failed ?
      locale==="es"?"Abre el archivo original para consultar el PDF.":"Open the original file to view the PDF."
      : locale==="es"?"Preparando PDF…":"Preparing PDF…"}</span>}
    <canvas ref={canvas} aria-label={title} role="img" style={{opacity:rendered===page ? 1 : 0}} />
  </>;
}
