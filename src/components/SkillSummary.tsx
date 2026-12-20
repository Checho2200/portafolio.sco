import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { paths, type SymbolName } from "@/data/work";
import { MetalSymbol } from "./MetalSymbol";
import type { Locale } from "@/data/cv";
import styles from "./Intro.module.css";

const examples = [
  ["mesa-ayuda-ia","incidencias-red-salud"],
  ["spamariel","ecommerce-ml"],
  ["incidencias-red-salud"],
  ["mesa-ayuda-ia"]
];
const skills = [
  {
    icon: "code",
    title: { es: "Backend", en: "Backend" },
    tools: { es: "C# · ASP.NET Core · Python · Django", en: "C# · ASP.NET Core · Python · Django" },
    detail: {
      es: "En Santa usé ASP.NET Core Identity para gestionar usuarios y permisos. En Trujillo conecté Django con SQL Server para consultar el historial de cada equipo. También me formé en Django REST Framework.",
      en: "In Santa I used ASP.NET Core Identity to manage users and permissions. In Trujillo I connected Django to SQL Server to retrieve device histories. I also studied Django REST Framework.",
    },
  },
  {
    icon: "screen",
    title: { es: "Frontend", en: "Frontend" },
    tools: { es: "React · Next.js · Vue.js", en: "React · Next.js · Vue.js" },
    detail: {
      es: "En SPAMariel desarrollé formularios y rutas protegidas con React. Para mi tesis conecté el proceso de compra en Next.js con una API en FastAPI. También estudié Vue.js junto con Django REST Framework.",
      en: "I built forms and protected routes for SPAMariel in React. For my thesis I connected a Next.js checkout to FastAPI. I also studied Vue.js alongside Django REST Framework.",
    },
  },
  {
    icon: "chart",
    title: { es: "Análisis de datos", en: "Data analysis" },
    tools: { es: "SQL · Excel · Power BI", en: "SQL · Excel · Power BI" },
    detail: {
      es: "En la Red de Salud consulté con SQL los códigos patrimoniales, las fechas de asignación y las áreas responsables de los equipos. Uso Excel para analizar datos y Power BI para crear paneles interactivos.",
      en: "At the health network I used SQL to look up asset IDs, assignment dates and departments responsible for equipment. I use Excel to analyze data and Power BI to build interactive dashboards.",
    },
  },
  {
    icon: "database",
    title: { es: "Soporte TI", en: "IT support" },
    tools: { es: "Incidencias · Equipos · Redes", en: "Tickets · Hardware · Networks" },
    detail: {
      es: "Atiendo problemas de hardware, software y conectividad. En la PUCP preparo equipos, instalo aplicaciones y registro préstamos de dispositivos móviles. Derivo los casos que requieren soporte especializado.",
      en: "I handle hardware, software and connectivity issues. At PUCP I set up workstations, install applications and record mobile device loans. I escalate cases that need specialist support.",
    },
  },
];

export function SkillSummary({ locale, openProject }: { locale: Locale; openProject:(id:string)=>void }) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div data-reveal="" className={styles.skills} data-skills="">
      <h2>{locale === "es" ? "Herramientas y proyectos" : "Tools and projects"}</h2>
      {skills.map(({icon, title, tools, detail}, index) => {
        const open = selected === index;
        const id = "skill-detail-" + index;
        return (
          <div className={styles.item} key={id}>
            <button type="button" className="skill-term" aria-expanded={open} aria-controls={id}
              onClick={event => {
                event.currentTarget.focus({preventScroll:true});
                setSelected(open ? null : index);
              }}
              onKeyDown={event => {
                if (event.key === "Escape") setSelected(null);
              }}
            >
              <MetalSymbol icon={icon as SymbolName} />
              <strong>{title[locale]}</strong>
              <span>{tools[locale]}</span>
              <Plus size={18} aria-hidden="true" />
            </button>
            <div className="skill-expand" id={id} inert={!open} aria-hidden={!open}>
              <div>
                <p>{detail[locale]}</p>
                <div className="skill-examples">
                  {examples[index].map(project=><button key={project} type="button" className="case-link"
                    onClick={()=>openProject(project)}>
                    {paths[project].label[locale]} <ArrowUpRight size={15} aria-hidden />
                  </button>)}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
