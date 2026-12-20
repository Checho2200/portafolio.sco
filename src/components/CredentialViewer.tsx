import { useRef, useState, useEffect, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { CredentialFile } from "@/lib/credential-files";
import type { Locale } from "@/data/cv";
import { PdfSheet } from "./PdfSheet";

type Point = {x:number;y:number};
const distance=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.y-a.y);
const middle=(a:Point,b:Point)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const zero={x:0,y:0};
const fit={...zero,k:1};

export function CredentialViewer({file,locale,title,onSwipe}:{file:CredentialFile;locale:Locale;title:string;onSwipe?:(dir:1|-1)=>void}) {
  const es=locale==="es";
  const [page,setPage]=useState(1);
  const [total,setTotal]=useState(1);
  const [percent,setPercent]=useState(100);
  const frame=useRef<HTMLDivElement>(null);
  const content=useRef<HTMLDivElement>(null);
  const view=useRef(fit);
  const pointers=useRef(new Map<number,Point>());
  const lastTap=useRef<{point:Point;time:number}|null>(null);
  const canTap=useRef(false);
  const swipeStart=useRef<Point | null>(null);

  function reset() {
    view.current=fit;
    if(content.current) content.current.style.transform="none";
    setPercent(100);
  }
  useEffect(()=>{
    const observer=new ResizeObserver(reset);
    observer.observe(frame.current!);
    return ()=>observer.disconnect();
  },[]);

  function adjust(zoom:number,from=zero,to=zero) {
    const box=frame.current, target=content.current;
    if(!box || !target) return;
    const prev=view.current;
    const k=Math.max(1,Math.min(5,zoom));
    const bound=(value:number,size:number)=>Math.sign(value)*Math.min(Math.abs(value),size*(k-1)/2);
    const x=bound(to.x+(prev.x-from.x)*k/prev.k,box.clientWidth);
    const y=bound(to.y+(prev.y-from.y)*k/prev.k,box.clientHeight);
    view.current={k,x,y};
    target.style.transform=`translate3d(${x}px,${y}px,0) scale(${k})`;
    setPercent(Math.round(k*100));
  }
  function local(e:PointerEvent) {
    const r=e.currentTarget.getBoundingClientRect();
    return {x:e.clientX-r.x-r.width/2,y:e.clientY-r.y-r.height/2};
  }
  function down(e:PointerEvent<HTMLDivElement>) {
    if(e.button!==0 || pointers.current.size>=2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId,local(e));
    canTap.current=pointers.current.size===1;
    swipeStart.current=canTap.current && view.current.k===1 ? local(e) : null;
    if(!canTap.current) lastTap.current=null;
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const points=pointers.current;
    const old=points.get(e.pointerId);
    if(!old) return;
    const point=local(e);
    const other=Array.from(points).find(([id])=>id!==e.pointerId)?.[1];
    points.set(e.pointerId,point);
    if(other) {
      adjust(view.current.k*distance(point,other)/Math.max(1,distance(old,other)),middle(old,other),middle(point,other));
    } else {
      if(distance(point,old)>2) canTap.current=false;
      if(view.current.k>1) adjust(view.current.k,old,point);
    }
  }
  function finish(e:PointerEvent<HTMLDivElement>) {
    const point=pointers.current.get(e.pointerId);
    pointers.current.delete(e.pointerId);
    const start=swipeStart.current;
    swipeStart.current=null;
    if(point && start && e.type==="pointerup" && onSwipe) {
      const dx=point.x-start.x;
      if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(point.y-start.y)){
        onSwipe(dx<0 ? 1 : -1);
        return;
      }
    }
    if(!point || !canTap.current || e.type!=="pointerup") return;
    const tap=lastTap.current;
    if(tap && e.timeStamp-tap.time<340 && distance(tap.point,point)<30){
      adjust(view.current.k>1 ? 1 : 2.3,point,point);
      lastTap.current=null;
    } else lastTap.current={point,time:e.timeStamp};
  }
  return <>
    <div className="document-toolbar">
      {total>1 && <div>
        <button disabled={page===1} type="button" aria-label={es?"Página anterior":"Previous page"} onClick={()=>{reset();setPage(page-1);}}><ChevronLeft size={18}/></button>
        <span>{page} / {total}</span>
        <button disabled={page===total} type="button" aria-label={es?"Página siguiente":"Next page"} onClick={()=>{reset();setPage(page+1);}}><ChevronRight size={18}/></button>
      </div>}
      <div>
        <button type="button" aria-label={es?"Alejar documento":"Zoom out"} disabled={percent===100} onClick={()=>adjust(view.current.k/1.5)}><Minus size={18}/></button>
        <span>{percent}%</span>
        <button type="button" aria-label={es?"Acercar documento":"Zoom in"} disabled={percent===500} onClick={()=>adjust(view.current.k*1.5)}><Plus size={18}/></button>
        <button type="button" aria-label={es?"Restablecer zoom":"Reset zoom"} onClick={reset}><RotateCcw size={17}/></button>
      </div>
    </div>
    <div className="document-frame" ref={frame} data-scale={percent}
      onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      <div ref={content} className="document-content">
        {file.kind==="pdf" ? <PdfSheet url={file.url} locale={locale} page={page} title={title} onPages={setTotal}/> :
          <Image src={file.url} alt={title} fill sizes="(max-width:768px) 94vw,860px" unoptimized className="object-contain" />}
      </div>
    </div>
  </>;
}
