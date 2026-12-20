"use client";

import * as React from "react";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectPreview } from "./ProjectPreview";
import { cases } from "@/data/cases";
import NumberFlow from "@number-flow/react";
import { TextMorph } from "torph/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Image as ImageIcon,
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Maximize2, Workflow, X,
} from "lucide-react";
import { EXPERIENCE, PROJECTS, type Locale, type ProjectItem } from "@/data/cv";
import type { HighlightedSnippetsMap } from "@/lib/highlight";
import { Dialog } from "@base-ui/react/dialog";
import { paths } from "@/data/work";
import { ProjectFlow } from "./ProjectFlow";
import { TitleLines } from "./SectionHeading";
import { GitHubIcon } from "@/components/ui/brand-icons";

import { ProjectTabs, type TabOption } from "@/components/ProjectTabs";
import { cn } from "@/lib/cn";

type ProjectFilter = "all" | ProjectItem["category"];
type StageViewMode = "flow" | "visual" | "code" | "simulator";


function filterProjects(filter: ProjectFilter) {
  return PROJECTS.filter(({ category, stack }) => {
    switch (filter) {
      case "all": return true;
      case "ml": return category === "ml" || stack.includes("OpenAI API");
      case "python": return stack.includes("Python");
      case "fullstack": return stack.some((item) => /^React\b/.test(item));
      default: return category === filter;
    }
  });
}

const initialOrder={amount:1250,accountAgeDays:45,shippingDiffers:false};
type Order=typeof initialOrder;
function InlineFraudSimulator({locale,order,update}:{locale:Locale;order:Order;update:(order:Order)=>void}) {
  const {amount,accountAgeDays,shippingDiffers}=order;

  const amountWeight = Math.min(amount / 5500, 1) * 0.42;
  const ageWeight = (1 - Math.min(accountAgeDays, 180) / 180) * 0.34;
  const shippingWeight = shippingDiffers ? 0.24 : 0.04;
  const rawScore = Math.min(0.98, Math.max(0.04, amountWeight + ageWeight + shippingWeight));
  const flagged = rawScore >= 0.72;

  return (
    <div className="flex min-h-[19rem] flex-col justify-evenly gap-5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)]/80 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            {locale === "es" ? "Simulador de riesgo" : "Risk simulator"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
            {locale === "es"
              ? "Prueba cómo cambia el riesgo con cada dato. Esta demo usa una fórmula ilustrativa con un umbral de 0,72."
              : "Adjust the order details to see how risk changes. This demo uses an illustrative formula with a 0.72 threshold."}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5">
          {flagged ? (
            <ShieldAlert className="h-4 w-4 text-amber-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          )}
          <span className="font-mono text-base font-bold tabular-nums text-[var(--fg)]">
            <NumberFlow
              value={rawScore}
              format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
            />
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex justify-between text-[var(--fg-muted)]">
            <span>{locale === "es" ? "Monto del pedido" : "Order amount"}</span>
            <span className="font-mono tabular-nums text-[var(--fg)]">S/ {amount}</span>
          </span>
          <input
            type="range"
            min={100}
            max={6500}
            step={50}
            value={amount}
            onChange={e=>update({...order,amount:Number(e.target.value)})}
            className="accent-[var(--accent)] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs">
          <span className="flex justify-between text-[var(--fg-muted)]">
            <span>{locale === "es" ? "Antigüedad cuenta" : "Account age"}</span>
            <span className="font-mono tabular-nums text-[var(--fg)]">{accountAgeDays} d</span>
          </span>
          <input
            type="range"
            min={1}
            max={365}
            step={1}
            value={accountAgeDays}
            onChange={e=>update({...order,accountAgeDays:Number(e.target.value)})}
            className="accent-[var(--accent)] cursor-pointer"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
        <button
          type="button"
          aria-pressed={shippingDiffers}
          onClick={()=>update({...order,shippingDiffers:!shippingDiffers})}
          className="pressable inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--fg)]"
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              shippingDiffers ? "bg-amber-400" : "bg-emerald-400"
            )}
          />
          <span>
            {locale === "es"
              ? shippingDiffers
                ? "Envío distinto: Sí"
                : "Envío distinto: No"
              : shippingDiffers
                ? "Diff shipping: Yes"
                : "Diff shipping: No"}
          </span>
        </button>

        <span
          className={cn(
            "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
            flagged
              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          )}
        >
          <TextMorph>
            {flagged
              ? locale === "es"
                ? "Alerta antifraude"
                : "Fraud review"
              : locale === "es"
                ? "Pedido aprobado"
                : "Approved"}
          </TextMorph>
        </span>
      </div>
    </div>
  );
}

export function ProjectsShowcase({
  locale,
  images,
  highlightedSnippets,
  selectedProjectId,
  onSelectProjectId,
  openJob,
}: {
  locale: Locale;
  highlightedSnippets: HighlightedSnippetsMap;
  images: Record<string, string[]>;
  selectedProjectId: string;
  onSelectProjectId: (id: string) => void;
  openJob: (id:string)=>void;
}) {
  const es=locale==="es";
  const [expanded,setExpanded]=React.useState(false);
  React.useEffect(()=>{
    if(!expanded)return;
    const close=()=>setExpanded(false);
    window.addEventListener("hashchange",close);
    return ()=>window.removeEventListener("hashchange",close);
  },[expanded]);
  const [filter,setFilter]=React.useState<ProjectFilter>("all");
  const [direction,setDirection]=React.useState(1);
  const [mode,setMode]=React.useState<StageViewMode>("flow");
  const [step,setStep]=React.useState(1);
  const [shot,setShot]=React.useState(0);
  const [order,updateOrder]=React.useState(initialOrder);
  const [copied,setCopied]=React.useState("");
  const scrollArea=React.useRef<HTMLDivElement>(null);
  const swiping=React.useRef<{x:number;y:number}|null>(null);
  const modePress=React.useRef<{x:number;y:number}|null>(null);
  const pendingTap=React.useRef<number|undefined>(undefined);
  React.useEffect(()=>()=>window.clearTimeout(pendingTap.current),[]);
  const visible=filterProjects(filter);
  const index=Math.max(0,visible.findIndex(p=>p.id===selectedProjectId));
  const project=visible[index];
  const count=visible.length;
  const path=paths[project.id];
  const story=cases[project.id][locale];
  const isThesis=project.id==="ecommerce-ml";
  const next=visible[(index+1)%count];
  const tabs:TabOption<ProjectFilter>[]=[
    {id:"all",label:es?"Todos":"All"},{id:"ml",label:es?"IA & ML":"AI & ML"},
    {id:"dotnet",label:"C# / .NET"},{id:"python",label:"Python"},{id:"fullstack",label:"React"}
  ];
  const modes=[
    {id:"flow",label:es?"Flujo":"Flow",icon:Workflow},
    {id:"visual",label:es?"Vista":"Preview",icon:ImageIcon},
    {id:"code",label:es?"Código":"Code",icon:Code2},
    {id:"simulator",label:"Demo",icon:SlidersHorizontal}
  ] as const;

  function chooseMode(nextMode:StageViewMode,button:HTMLButtonElement){
    const stage=button.closest<HTMLElement>(".project-visual");
    if(!stage||mode===nextMode)return;
    setMode(nextMode);
    // Keep the mode switch in reach after a change to a taller panel.
    requestAnimationFrame(()=>{
      if(!stage.isConnected||!stage.offsetWidth)return;
      const bar=document.querySelector("#navigation")?.getBoundingClientRect();
      const limit=!expanded&&bar&&bar.top>innerHeight/2?bar.top-12:innerHeight-16;
      const box=stage.getBoundingClientRect();
      const top=expanded?78:document.querySelector("header")!.getBoundingClientRect().bottom+10;
      const delta=box.bottom>limit?box.bottom-limit:box.top<top?Math.max(box.top-top,box.bottom-limit):0;
      if(delta)(expanded?scrollArea.current:window)?.scrollBy({
        top:delta,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"
      });
    });
  }

  function select(id:string,dir:number){
    setDirection(dir);
    onSelectProjectId(id);
    setMode("flow");
    setStep(1);
    setShot(0);
    if(expanded)scrollArea.current?.scrollTo({top:0,behavior:"instant"});
    else window.scrollTo({top:0,behavior:"instant"});
  }
  function turn(dir:number){
    if(count>1)select(visible[(index+dir+count)%count].id,dir);
  }
  function apply(value:ProjectFilter){
    setFilter(value);
    select(filterProjects(value)[0].id,1);
  }
  async function copyCode(){
    try{
      await navigator.clipboard.writeText(project.codeSnippet.code);
      setCopied(project.id);
      window.setTimeout(()=>setCopied(id=>id===project.id?"":id),1800);
    }catch{
      toast.error(es?"No se pudo copiar el código":"Could not copy the code");
    }
  }
  function goToOrigin(){
    setExpanded(false);
    if(path.job)openJob(path.job);
    else location.hash="certifications";
  }
  function startSwipe(event:React.TouchEvent){
    const touch=event.touches[0];
    swiping.current=null;
    if(event.touches.length!==1||touch.clientX<30||touch.clientX>innerWidth-30||
      (event.target as Element).closest("input,pre,summary,.project-gesture,.demo-view,.project-details,[role=dialog] .document-frame"))return;
    swiping.current={x:touch.clientX,y:touch.clientY};
  }
  function endSwipe(event:React.TouchEvent){
    const start=swiping.current;
    swiping.current=null;
    if(!start||event.touches.length||!window.getSelection()?.isCollapsed)return;
    const t=event.changedTouches[0],diff=t.clientX-start.x;
    if(Math.abs(diff)>52&&Math.abs(diff)>2*Math.abs(t.clientY-start.y))turn(diff<0?1:-1);
  }
  const header=(full:boolean)=><div className="section-heading project-heading">
    <p><span>03</span>{es?"Proyectos":"Projects"}</p>
    <div className="project-count">
      <span aria-live="polite">0{index+1} / 0{count}</span>
      <span aria-hidden>·</span>{project.year}
    </div>
    {full?<Dialog.Close className="stage-expand" aria-label={es?"Salir de pantalla completa":"Exit full screen"}><X size={19}/></Dialog.Close>:
      <Dialog.Trigger className="stage-expand" aria-label={es?"Proyecto a pantalla completa":"Full screen project"}><Maximize2 size={17}/></Dialog.Trigger>}
  </div>;
  function renderCase(full:boolean){
    return <article key={project.id} className="project-story" data-project={project.id} data-direction={direction}
      onTouchStart={startSwipe} onTouchCancel={()=>{swiping.current=null;}} onTouchEnd={endSwipe}>
      <div className="project-intro">
        {full?<Dialog.Title className="project-title">{project.title[locale]}</Dialog.Title>:
          <h2 className="project-title" aria-live="polite"><TitleLines text={project.title[locale]}/></h2>}
        {path.job||isThesis?<button className="case-link project-context" type="button" onClick={goToOrigin}>
          {path.job?EXPERIENCE.find(j=>j.id===path.job)?.shortOrg:project.context[locale]} <ArrowUpRight size={15} aria-hidden/>
        </button>:<p className="project-context">{project.context[locale]}</p>}
        <p className="project-summary">{project.summary[locale]}</p>
      </div>
      <div className="project-visual">
        <div className="stage-mode flow-view" hidden={mode!=="flow"}>
          <ProjectFlow id={project.id} locale={locale} current={step} setCurrent={setStep}/>
        </div>
        <div className="stage-mode visual-view" hidden={mode!=="visual"}>
          <ProjectPreview change={count>1?turn:undefined}>
            <ProjectGallery project={project} locale={locale} images={images[project.id]} index={shot} setIndex={setShot}/>
          </ProjectPreview>
        </div>
        <div className="stage-mode code-view" hidden={mode!=="code"}>
          <div className="code-caption">
            <span>{project.codeSnippet.filename}</span>
            <button type="button" className="case-link" onClick={copyCode}>
              {copied===project.id?<Check size={15}/>:<Copy size={15}/>}
              {copied===project.id?(es?"Copiado":"Copied"):(es?"Copiar":"Copy")}
            </button>
          </div>
          {highlightedSnippets[project.id]?<div className="shiki-wrapper" dangerouslySetInnerHTML={{__html:highlightedSnippets[project.id]}}/>:
          <pre><code>{project.codeSnippet.code}</code></pre>}
        </div>
        {isThesis&&<div className="stage-mode demo-view" hidden={mode!=="simulator"}>
          <InlineFraudSimulator locale={locale} order={order} update={updateOrder}/>
        </div>}
        <div className="project-modes" role="group" aria-label={es?"Explorar proyecto":"Explore project"}>
          {modes.map(({id,label,icon:Icon})=>id==="simulator"&&!isThesis?null:
            <button type="button" key={id} className="pressable" aria-pressed={id===mode}
              onPointerDown={e=>{
                window.clearTimeout(pendingTap.current);
                modePress.current=e.pointerType==="touch"&&e.isPrimary?{x:e.clientX,y:e.clientY}:null;
              }}
              onPointerCancel={()=>{modePress.current=null;}}
              onPointerUp={e=>{
                const press=modePress.current,button=e.currentTarget;
                modePress.current=null;
                if(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)>=9)return;
                // After a quick flick Chrome sometimes omits click. Avoid moving the target until click has had a chance to fire.
                pendingTap.current=window.setTimeout(()=>{
                  if(button.isConnected&&button.offsetWidth)chooseMode(id,button);
                },100);
              }}
              onClick={e=>{window.clearTimeout(pendingTap.current);chooseMode(id,e.currentTarget);}}>
              <Icon size={15} aria-hidden/>{label}
            </button>)}
        </div>
      </div>
      {count>1&&<div className="case-turn">
        <button type="button" aria-label={es?"Proyecto anterior":"Previous project"} onClick={()=>turn(-1)}><ArrowLeft size={19}/></button>
        <button type="button" aria-label={es?"Siguiente proyecto":"Next project"} onClick={()=>turn(1)}>
          <small>{es?"Siguiente proyecto":"Next project"}</small>
          <strong>{paths[next.id].label[locale]}</strong><ArrowRight size={20}/>
        </button>
      </div>}
      <div className="project-copy">
        <details className="project-details case-study">
          <summary>{es?"Ver caso de estudio":"Explore case study"}<ChevronDown size={16} aria-hidden/></summary>
          <dl>{(es?["El reto","Mi aporte","Resultado"]:["Challenge","My role","Outcome"]).map((label,i)=>
            <div key={label}><dt>{label}</dt><dd>{story[i]}</dd></div>)}
            <div><dt>{es?"En el código":"In the code"}</dt><dd>{project.codeSnippet.caption[locale]}.</dd></div>
          </dl>
        </details>
        <details className="project-details">
          <summary>{es?"Arquitectura y tecnologías":"Architecture and stack"}<ChevronDown size={16} aria-hidden/></summary>
          <p>{project.architectureNote[locale]}</p>
          <dl className="tech-notes">{project.metrics.map(metric=><div key={metric.value}><dt>{metric.label[locale]}</dt><dd>{metric.value}</dd></div>)}</dl>
          <p>{project.stack.join(" · ")}</p>
        </details>
        {project.repoUrl&&<a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="case-link source-repo">
          <GitHubIcon className="size-4"/>{es?"Explorar en GitHub":"Explore on GitHub"}<ArrowUpRight size={15} aria-hidden/>
        </a>}
      </div>
    </article>
  }

  return <section id="projects" className="projects-section">
    <div className="content-width">
      <Dialog.Root open={expanded} onOpenChange={setExpanded}>
        <div className="project-page">
          {header(false)}
          {renderCase(false)}
        </div>
        <Dialog.Portal>
          <Dialog.Backdrop className="case-backdrop"/>
          <Dialog.Popup ref={scrollArea} className="case-reader" onKeyDown={e=>{
            if((e.target as Element).closest("input,pre,.document-frame")||e.defaultPrevented)return;
            if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();turn(e.key==="ArrowRight"?1:-1);}
          }}>
            <div className="project-page">
              {header(true)}
              {renderCase(true)}
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <div className="project-switcher">
        <h3>{es?"Archivo de proyectos":"Project archive"}</h3>
        <ProjectTabs tabs={tabs} value={filter} onChange={apply} ariaLabel={es?"Filtrar proyectos por tecnología":"Filter projects by technology"}/>
        <div className="project-options">
          {visible.map((item,i)=><button key={item.id} className="project-option" type="button" aria-pressed={item.id===project.id}
            onClick={()=>select(item.id,i<index?-1:1)}>
            <span className="project-number">0{i+1}</span>{item.title[locale]}
          </button>)}
        </div>
      </div>
    </div>
  </section>;
}
