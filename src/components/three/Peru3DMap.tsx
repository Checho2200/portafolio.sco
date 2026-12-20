"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowUpRight, Bus, Maximize2, Minus, Plus, RotateCcw, X, Play, Pause, ChevronLeft, ChevronRight } from "lucide-react";
import { EXPERIENCE, PERU_CITIES, type ExperienceItem, type Locale, type PeruCityId } from "@/data/cv";
import { useReducedMotion } from "motion/react";
import { home, mountMap, routes } from "./map-view";
import styles from "./Peru3DMap.module.css";

const relief = "/map/peru-relieve.webp";
const elevations = "/map/peru-altitudes.bin";
const tour = [...EXPERIENCE].reverse();

function cityName(id: PeruCityId) {
  return id === "chimbote" ? "Chimbote" : PERU_CITIES.find((city) => city.id === id)?.city;
}

export function Peru3DMap({
  locale,
  activeJob,
  onSelectCity,
  onTourStop,
}: {
  locale: Locale;
  activeJob: ExperienceItem;
  onSelectCity: (cityId: PeruCityId) => void;
  onTourStop: (id: string) => void;
}) {
  const es = locale === "es";
  const activeCityId = activeJob.cityId;
  const [ready, setReady] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [overhead, setOverhead] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selection, setRoute] = useState<{index:number; job:string} | null>(null);
  const route = selection?.job === activeJob.id ? selection.index : null;
  if (selection && selection.job !== activeJob.id) setRoute(null);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const view = useRef({...home});
  const controller = useRef<ReturnType<typeof mountMap> | null>(null);
  const previousCity = useRef<PeruCityId>(EXPERIENCE[0].cityId);
  const reduce = useReducedMotion();
  const [playing,setPlaying] = useState(false);
  const stop = tour.findIndex(job=>job.id===activeJob.id);

  function visit(index:number) {
    const job=tour[(index+tour.length)%tour.length];
    const from=previousCity.current;
    previousCity.current=job.cityId;
    setRoute(null);
    controller.current?.center(from===job.cityId ? [job.cityId] : [from,job.cityId]);
    controller.current?.travel(from,job.cityId);
    onTourStop(job.id);
  }

  const advance=useEffectEvent(()=>{
    if(stop===tour.length-1) setPlaying(false);
    else visit(stop+1);
  });
  useEffect(()=>{
    if(!playing || !stage.current) return;
    const pause=()=>setPlaying(false);
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) pause();
    });
    observer.observe(stage.current);
    document.addEventListener("visibilitychange",pause);
    const timer=window.setTimeout(()=>advance(),3500);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",pause);
      clearTimeout(timer);
    };
  },[playing,stop,expanded]);

  useEffect(() => {
    if (!stage.current) return;
    const instance = mountMap({
      stage:stage.current, relief, elevations, expanded, view:view.current,
      onReady:setReady, onZoom:setZoomed,
      onReset:()=>{setOverhead(false);setRoute(null);},
    });
    controller.current = instance;
    return () => {
      controller.current = null;
      instance.dispose();
    };
  },[expanded]);

  useEffect(() => {
    if (!stage.current || previousCity.current===activeCityId) return;
    // On a phone the map follows the timeline. Do not finish the camera flight off screen.
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting || entry.intersectionRatio<.42)return;
      if(previousCity.current===activeCityId){observer.disconnect();return;}
      observer.disconnect();
      const from=previousCity.current;
      previousCity.current=activeCityId;
      controller.current?.center([activeCityId]);
      controller.current?.travel(from,activeCityId);
    },{threshold:[0,.42]});
    observer.observe(stage.current);
    return ()=>observer.disconnect();
  },[activeCityId,expanded]);

  function reset() {
    setPlaying(false);
    setOverhead(false);
    setRoute(null);
    controller.current?.reset();
  }
  function choose(id: PeruCityId) {
    setPlaying(false);
    setRoute(null);
    controller.current?.travel(previousCity.current,id);
    previousCity.current=id;
    controller.current?.center([id]);
    onSelectCity(id);
  }
  function toggleExpanded() {
    if (expanded) dialog.current?.close();
    else {
      dialog.current?.showModal();
      setExpanded(true);
      requestAnimationFrame(()=>expand.current?.focus({preventScroll:true}));
    }
  }
  function selectRoute(index:number) {
    setPlaying(false);
    if (route===index) reset();
    else {
      setRoute({index, job:activeJob.id});
      controller.current?.center(routes[index].cities);
      const [a,b]=routes[index].cities;
      controller.current?.travel(a,b);
    }
  }
  const hint = zoomed
    ? es ? "Arrastra para desplazar" : "Drag to pan"
    : es ? "Arrastra para girar" : "Drag to rotate";
  const title = es ? "Trayectoria en Perú" : "Work locations in Peru";
  const panel = (
    <div className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <h3>{title}</h3>
          <p>{ready ? hint : es ? "Vista del relieve" : "Terrain overview"}</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className="pressable"
            aria-label={es ? "Vista cenital" : "Top-down view"}
            title={es ? "Alternar perspectiva" : "Switch perspective"}
            aria-pressed={overhead}
            onClick={() => { setOverhead(!overhead);controller.current?.overhead(!overhead); }}>
            {overhead ? "3D" : "2D"}
          </button>
          <button type="button" className="pressable" ref={expand} onClick={toggleExpanded}
            aria-label={expanded ? es ? "Cerrar mapa" : "Close map" : es ? "Ampliar mapa" : "Expand map"}>
            {expanded ? <X size={21} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </div>

      <div className={styles.viewport} onPointerDownCapture={()=>setPlaying(false)} onKeyDownCapture={()=>setPlaying(false)}>
        <div className={styles.stage} ref={stage} data-ready={ready} role="group"
          aria-label={es ? "Mapa de Perú. Usa las flechas para mover, más y menos para el zoom e Inicio para centrar."
            : "Peru map. Use arrows to move, plus and minus to zoom, Home to reset."}
          tabIndex={0}>
          <div className={styles.flat} data-terrain="" style={{backgroundImage:`url("${relief}")`}} aria-hidden="true" />
          <canvas aria-hidden="true" />
          <svg className={styles.routeOverlay} aria-hidden="true">
            {[0,1].map(i=><polyline key={i} stroke="#1c2849" strokeWidth="5" fill="none" />)}
            {[0,1].map(i=><polyline key={i} stroke={route===null || route===i || route===2 ? "#ffd268" : "#7b859f"}
              strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
            {PERU_CITIES.map(({id})=> (
              <g key={id} data-pin={id} className={styles.pin} data-active={id===activeCityId}>
                <line stroke="currentColor" strokeWidth="1.3" />
                <circle r="8" fill="currentColor" fillOpacity=".38"/>
                <circle r="5" fill="currentColor" stroke="#0c1830" strokeWidth="2"/>
                <circle r="8" fill="transparent" onClick={()=>choose(id)} />
              </g>
            ))}
            <g data-traveler="" opacity="0" pointerEvents="none">
              <circle r="12" fill="#ffbd46" opacity=".25"/>
              <circle r="7" fill="#ffcf60" opacity=".65"/>
              <circle r="4" fill="#fff" stroke="#8c480a" strokeWidth="1.3"/>
            </g>
          </svg>
          <div className={styles.flatMarkers}>
            {PERU_CITIES.map(({id})=>(
              <button key={id} data-city={id} type="button" aria-pressed={id===activeCityId} onClick={()=>choose(id)}>
                <span>{cityName(id)}</span>
              </button>
            ))}
          </div>
          <div className={styles.orientation} aria-hidden="true">
            <span data-north="">N</span>
          </div>
          <span className={styles.zoom} data-zoom="" aria-hidden="true" />
        </div>
        <div className={styles.controls}>
          <button type="button" className="pressable" onClick={()=>controller.current?.zoomBy(1.45)}
            aria-label={es?"Acercar":"Zoom in"}><Plus size={19} /></button>
          <button type="button" className="pressable" onClick={()=>controller.current?.zoomBy(1/1.45)}
            aria-label={es?"Alejar":"Zoom out"}><Minus size={19} /></button>
          <button type="button" className="pressable" onClick={reset}
            aria-label={es?"Centrar mapa":"Reset map"}><RotateCcw size={17} /></button>
        </div>
        <div className={styles.guide}>
          <span>{es ? "Doble clic para acercar" : "Double-click to zoom"}</span>
          <span>{es ? "Junta o separa dos dedos" : "Pinch to zoom"}</span>
        </div>
      </div>
      <div className={styles.tour}>
        {!reduce && <button type="button" onClick={()=>{
          if(!playing && stop===tour.length-1) visit(0);
          setPlaying(!playing);
        }} aria-label={playing ? es?"Pausar recorrido":"Pause tour" : es?"Reproducir recorrido":"Play tour"}>
          {playing?<Pause size={17}/>:<Play size={17}/>}
        </button>}
        <div aria-live="polite"><strong>{activeJob.shortOrg}</strong>
          <small>{stop+1} / {tour.length} · {activeJob.shortPeriod[locale]}</small>
        </div>
        <button type="button" onClick={()=>{setPlaying(false);visit(stop-1);}}
          aria-label={es?"Empleo anterior":"Previous job"}><ChevronLeft size={18}/></button>
        <button type="button" onClick={()=>{setPlaying(false);visit(stop+1);}}
          aria-label={es?"Empleo siguiente":"Next job"}><ChevronRight size={18}/></button>
      </div>
      <div className={styles.travel}>
        <p><Bus size={17} aria-hidden="true" />{es ? "Tiempo estimado en bus" : "Estimated bus travel times"}</p>
        <ul>
          {routes.map(({ cities, duration, source }, index) => (
            <li key={source} data-chosen={route===index}>
              <button className={styles.route} type="button" aria-pressed={index===route} onClick={()=>selectRoute(index)}>
                <span>{cityName(cities[0])} <span aria-hidden="true">↔</span> {cityName(cities[1])}</span>
                <span>{duration}</span>
              </button>
              <a href={source} target="_blank" rel="noreferrer"
                aria-label={`${es ? "Fuente" : "Source"} · ${cityName(cities[0])} – ${cityName(cities[1])}`}>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        {expanded && (
          <div className={styles.locations}>
            <div className={styles.cityPicker}>
            {PERU_CITIES.map(({id})=>(
              <button key={id} type="button" aria-pressed={id===activeCityId} onClick={()=>choose(id)}>
                {cityName(id)}
              </button>
            ))}
            </div>
            <div className={styles.job} aria-live="polite">
              <strong>{activeJob.shortOrg}</strong>
              <span>{activeJob.shortPeriod[locale]}</span>
              <p>{activeJob.role[locale]}</p>
            </div>
          </div>
        )}
        <p className={styles.credits}>
          <a
            href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
            target="_blank"
            rel="noreferrer"
          >
            Mapzen · USGS / NOAA
          </a>
          <span>·</span>
          <a
            href="https://www.naturalearthdata.com/downloads/10m-cultural-vectors/"
            target="_blank"
            rel="noreferrer"
          >
            Natural Earth
          </a>
        </p>
      </div>
    </div>
  );
  return (
    <>
      <figure className={styles.map} aria-label={title}>
        {expanded ? <div className="map-loading" aria-hidden="true" /> : panel}
      </figure>
      <dialog data-map-modal="" className={styles.dialog} ref={dialog} aria-label={title}
        onClose={()=>{
          setExpanded(false);
          requestAnimationFrame(()=>expand.current?.focus({preventScroll:true}));
        }}>
        {expanded && panel}
      </dialog>
    </>
  );
}
