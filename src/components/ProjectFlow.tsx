import type { Locale } from "@/data/cv";
import { paths } from "@/data/work";
import { MetalSymbol } from "./MetalSymbol";

export function ProjectFlow({id,locale,current,setCurrent}:{
  id:string;locale:Locale;current:number;setCurrent:(value:number)=>void;
}){
  const stages=paths[id].stages;
  return <div className="flow" role="group" aria-label={locale==="es"?"Cómo funciona":"How it works"}>
    <div className="flow-track">
      <div className="flow-wire" aria-hidden>
        <i style={{transform:"scaleX("+current/2+")"}}/>
        <b style={{left:current*50+"%"}}/>
      </div>
      {stages.map(({icon,...text},index)=>
        <button type="button" key={icon} aria-pressed={current===index} onClick={()=>setCurrent(index)}>
          <MetalSymbol icon={icon}/><span>{text[locale][0]}</span>
        </button>
      )}
    </div>
    <div className="flow-detail" aria-live="polite">
      <p key={current}>{stages[current][locale][1]}</p>
    </div>
  </div>
}
