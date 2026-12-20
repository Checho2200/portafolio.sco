import { useState } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { CredentialViewer } from "./CredentialViewer";
import type { Locale, ProjectItem } from "@/data/cv";

export function ProjectGallery({ project, locale, images,index,setIndex }: {
  project: ProjectItem; locale: Locale; images?: string[];
  index:number;setIndex:(index:number)=>void;
}) {
  const es = locale === "es";
  const [origin,setOrigin]=useState({x:0,y:0});
  const shots = images?.length ? images : [project.imagePath];
  const count = shots.length;
  const label = images?.length
    ? es ? (count===1 ? "Captura" : "Galería") : (count===1 ? "Screenshot" : "Gallery")
    : es ? "Ilustración" : "Illustration";
  const title=project.title[locale];
  const change = (dir:1|-1) => setIndex((index+dir+count)%count);
  return <>
    <Image src={shots[index]} alt={title} fill unoptimized
      className="object-contain" sizes="(max-width: 1024px) 100vw, 680px" />
    <Dialog.Root>
      <Dialog.Trigger className="open-shot" aria-label={es?"Ampliar imagen":"Enlarge image"}
        onClick={event=>{
          const rect=event.currentTarget.parentElement!.getBoundingClientRect();
          setOrigin({x:rect.left+rect.width/2-innerWidth/2,y:rect.top+rect.height/2-innerHeight/2});
        }}>
        <span className="enlarge-image"><Expand size={15} aria-hidden /> {label} {count>1 && "· "+count}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="base-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Viewport className="gallery-screen fixed inset-0 z-50 grid place-items-center">
          <Dialog.Popup className="gallery-popup credential-popup"
            style={{"--origin-x":origin.x+"px","--origin-y":origin.y+"px"} as React.CSSProperties}
            onKeyDown={e=>{
            if (count>1 && (e.key==="ArrowRight" || e.key==="ArrowLeft")) {
              e.preventDefault();
              change(e.key==="ArrowRight" ? 1 : -1);
            }
          }}>
            <div className="gallery-title">
              <Dialog.Title>{title}</Dialog.Title>
              <Dialog.Close aria-label={es?"Cerrar galería":"Close gallery"}><X size={21} /></Dialog.Close>
            </div>
            <Dialog.Description>{label} · {es ? "Doble toque para ampliar" : "Double-tap to zoom"}</Dialog.Description>
            <CredentialViewer key={shots[index]} file={{kind:"image",url:shots[index]}}
              locale={locale} title={title} onSwipe={count>1 ? change : undefined} />
            {count>1 && <div className="gallery-paging">
              <button type="button" aria-label={es?"Captura anterior":"Previous screenshot"} onClick={()=>change(-1)}><ArrowLeft size={19} /></button>
              <span aria-live="polite">{index+1} / {count}</span>
              <button type="button" aria-label={es?"Siguiente captura":"Next screenshot"} onClick={()=>change(1)}><ArrowRight size={19} /></button>
            </div>}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  </>;
}
