"use client";

import { useLayoutEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Plus, MapPin, Map as MapIcon, ArrowUp } from "lucide-react";
import { EXPERIENCE, type Locale, type PeruCityId } from "@/data/cv";
import { paths, projectForJob } from "@/data/work";
import { SectionHeading } from "./SectionHeading";

const Peru3DMap = dynamic(
  () => import("@/components/three/Peru3DMap").then((mod) => mod.Peru3DMap),
  {
    ssr: false,
    loading: () => <div className="map-loading" aria-hidden="true" />,
  }
);

type Selection = {id:string;expanded:boolean};
const notes:Record<string,[string,string]>={
  pucp:["Atiendo incidencias, preparo equipos y gestiono el préstamo de dispositivos en la biblioteca.","I handle support requests, set up computers and manage device loans in the library."],
  onpe:["Procesé actas electorales y participé en simulacros del sistema de cómputo.","I processed electoral records and took part in election system rehearsals."],
  "red-salud":["Consulté el inventario en SQL para identificar cada equipo y su área responsable.","I queried the inventory in SQL to identify each device and its department."],
  "muni-santa":["Atendí incidencias de TI y desarrollé una mesa de ayuda para las oficinas municipales.","I handled IT issues and developed a help desk for municipal offices."],
};

export function ExperienceExplorer({locale,job,select,openProject}:{
  locale:Locale;job:Selection;select:(value:Selection)=>void;openProject:(id:string)=>void;
}){
  const es=locale==="es";
  const reduce=useReducedMotion();
  const section=useRef<HTMLElement>(null);
  const loadMap=useInView(section,{once:true,margin:"650px 0px"});
  const timeline=useRef<HTMLOListElement>(null);
  const map=useRef<HTMLDivElement>(null);
  const active=EXPERIENCE.find(item=>item.id===job.id)??EXPERIENCE[0];
  const related=projectForJob(active.id);
  const selectJob=(id:string)=>select({id,expanded:true});

  // Each summary can wrap differently with language, font size or orientation.
  useLayoutEffect(()=>{
    const list=timeline.current!;
    const rows=Array.from(list.children) as HTMLElement[];
    const sync=()=>{
      if(!list.offsetWidth)return;
      const row=rows.find(r=>r.dataset.current==="true");
      list.style.setProperty("--stop",(row?.offsetTop??0)+"px");
      list.style.setProperty("--rail",rows.at(-1)!.offsetTop+"px");
    };
    sync();
    const resize=new ResizeObserver(sync);
    rows.forEach(row=>resize.observe(row));
    return ()=>resize.disconnect();
  },[job.id]);
  function selectCity(city:PeruCityId){
    const matches=EXPERIENCE.filter(item=>item.cityId===city);
    const next=(matches.findIndex(item=>item.id===job.id)+1)%matches.length;
    if(matches[next])selectJob(matches[next].id);
  }
  function show(target:HTMLElement|null){
    target?.scrollIntoView({block:"start",behavior:reduce?"instant":"smooth"});
    target?.focus({preventScroll:true});
  }
  return <section ref={section} id="experience" className="experience-section">
    <div className="content-width">
      <div className="career-head">
        <SectionHeading index="02" label={es?"Experiencia":"Experience"}>{es?"Mi recorrido":"My work history"}</SectionHeading>
        <button className="jump-map" type="button" onClick={()=>show(map.current)}><MapIcon size={17}/>{es?"Ver mapa":"View map"}</button>
      </div>
      <div className="career-layout section-content">
        <div className="timeline-frame">
          <ol className="timeline" ref={timeline}>
            {EXPERIENCE.map(item=>{
              const current=item.id===active.id;
              const open=current&&job.expanded;
              const project=projectForJob(item.id);
              return <li key={item.id} data-current={current} data-selected={open}>
                <h3><button type="button" className="job-toggle" aria-controls={"job-"+item.id} aria-expanded={open}
                  onClick={()=>select({id:item.id,expanded:!open})}>
                  <span className="period">{item.shortPeriod[locale]} · {item.location.split(",")[0]}</span>
                  <span className="organisation">{item.shortOrg}</span>
                  <Plus size={17} className="chevron" aria-hidden/>
                </button></h3>
                <div className="job-details" id={"job-"+item.id} inert={!open} aria-hidden={!open}>
                  <div>
                    <p className="job-title">{item.role[locale]}</p>
                    <p>{notes[item.id][es?0:1]}</p>
                    <div className="job-more">
                      {project&&<button type="button" className="case-link" onClick={()=>openProject(project)}>
                        {paths[project].label[locale]} <ArrowUpRight size={15} aria-hidden/>
                      </button>}
                      <details key={String(open)}>
                        <summary>{es?"Funciones":"Duties"} <Plus size={14} aria-hidden/></summary>
                        <div>
                          <strong>{item.organization}</strong>
                          <p>{item.location}</p>
                          <ul>{item.highlights[locale].map(text=><li key={text}>{text}</li>)}</ul>
                          <p className="job-tools">{item.tools.join(" · ")}</p>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              </li>;
            })}
          </ol>
        </div>
        <div className="career-map" tabIndex={-1} ref={map}>
          {loadMap ? <Peru3DMap locale={locale} activeJob={active} onSelectCity={selectCity} onTourStop={selectJob}/>:
            <div className="map-loading" aria-hidden/>}
          <div className="map-foot">
            <p aria-live="polite"><MapPin size={14}/>{active.location}</p>
            {related&&<button className="case-link" type="button" onClick={()=>openProject(related)}>{paths[related].label[locale]} <ArrowUpRight size={15}/></button>}
            <button type="button" className="map-return" onClick={()=>show(timeline.current?.querySelector<HTMLButtonElement>('[data-current="true"] button')??null)}>
              {es?"Ver puesto":"View role"}<ArrowUp size={15}/>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
}
