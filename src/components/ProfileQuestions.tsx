import { useState } from "react";
import { ArrowUpRight, ChevronDown, MessageCircle, SendHorizontal } from "lucide-react";
import { PROFILE, type Locale } from "@/data/cv";

const topics = [
  { match:/telefono|celular|whatsapp|contact|correo|email|escrib|mail/,
    es:"Puedes escribirme por correo o usar el formulario de esta página.",
    en:"You can email me or use the form on this page.", url:"mailto:"+PROFILE.email, label:[PROFILE.email,PROFILE.email] },
  { match:/curricul|resume|\bcv\b|hoja de vida/,
    es:"Mi CV reúne mi experiencia, proyectos y formación.",en:"My résumé covers my experience, projects and education.",
    url:PROFILE.cvPath,label:["Descargar CV","Download résumé"] },
  { match:/python|django|fastapi|tesis|fraude|fraud|thesis/,
    es:"En la Red de Salud de Trujillo conecté Django con SQL Server. En mi tesis usé FastAPI para integrar un modelo de detección de fraude en una tienda web.",
    en:"I connected Django to SQL Server in Trujillo. For my thesis, I integrated a fraud detection model into an online store with FastAPI.",
    url:"#projects",label:["Ver proyectos","View projects"] },
  { match:/c#|c sharp|\.net|aspnet|santa|help desk|mesa de ayuda/,
    es:"En la Municipalidad de Santa desarrollé una mesa de ayuda con ASP.NET Core. Integré un asistente para sugerir un primer diagnóstico de cada incidencia.",
    en:"At the Municipality of Santa I built an ASP.NET Core help desk with an assistant to suggest an initial troubleshooting step.",
    url:"#projects",label:["Ver proyectos","View projects"] },
  { match:/disponib|available|buscar|buscas|oportunidad|ubicacion|reubica|viajar|relocat|where do you live|donde vives/,
    es:"Vivo en Lima. Busco oportunidades de desarrollo web y tengo disponibilidad para viajar o reubicarme.",
    en:"I live in Lima. I’m looking for web development roles and am open to travel or relocation.",
    url:"mailto:"+PROFILE.email,label:["Escribir a Sergio","Email Sergio"] },
  { match:/estudi|grado|ingenier|universidad|bachiller|curso|certifica|formacion|degree|educat|college|graduat/,
    es:"Soy bachiller en Ingeniería de Sistemas por la Universidad César Vallejo. He llevado cursos de SQL, Django REST Framework y Vue, entre otros.",
    en:"I have a bachelor’s degree in Systems Engineering from Universidad César Vallejo and have studied SQL, Django REST Framework and Vue.",
    url:"#certifications",label:["Ver estudios","View education"] },
  { match:/experiencia|trabaj|pucp|soporte|support|work|employment|experience/,
    es:"Soy practicante profesional de TI en la PUCP. También trabajé en la ONPE, la Red de Salud de Trujillo y la Municipalidad de Santa.",
    en:"I’m an IT intern at PUCP. I also worked at ONPE, the Trujillo Health Network and the Municipality of Santa.",
    url:"#experience",label:["Ver experiencia","View experience"] },
  { match:/tecnolog|herramient|stack|skills|technolog|proyect|project|software|desarroll|backend|frontend|react|vue|datos|sql|excel|power bi|quien eres|who are you/,
    es:"Desarrollo aplicaciones web con C# y Python. Para las interfaces trabajo con React y he estudiado Vue.js. También uso SQL, Excel y Power BI para analizar datos.",
    en:"I build web applications with C# and Python, use React for interfaces and have studied Vue.js. I also analyze data with SQL, Excel and Power BI.",
    url:"#about",label:["Ver perfil","View profile"] },
];

export function ProfileQuestions({locale}:{locale:Locale}){
  const es=locale==="es";
  const [asked,setAsked]=useState("");
  const [draft,setDraft]=useState("");
  const normalized=asked.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const topic=topics.find(item=>item.match.test(normalized));
  const suggestions=es ? ["¿Qué has hecho con Python?","¿Qué experiencia tienes?","¿Dónde veo tu CV?"] :
    ["What have you built in Python?","What is your experience?","Where is your résumé?"];
  function ask(q:string) {if(q.trim()) {setAsked(q.trim());setDraft("");}}
  return (
    <details className="profile-questions">
      <summary><MessageCircle size={18}/>{es?"Preguntas sobre mi perfil":"Ask about my profile"}<ChevronDown size={17}/></summary>
      <div>
        <p>{es?"Respuestas automáticas basadas en mi portafolio. La pregunta se procesa en tu dispositivo.":"Automated answers from my portfolio. Your question stays on this device."}</p>
        <div className="question-suggestions">{suggestions.map(q=><button key={q} type="button" onClick={()=>ask(q)}>{q}</button>)}</div>
        <div role="status" aria-live="polite">
          {asked && <div key={asked} className="profile-answer">
            <strong>{asked}</strong>
            <p>{topic?.[locale] ?? (es?"No tengo ese dato en el portafolio. Puedes preguntarme por correo.":"That information isn’t in my portfolio. You can ask me by email.")}</p>
            <a href={topic?.url ?? ("mailto:"+PROFILE.email)} download={topic?.url===PROFILE.cvPath || undefined}>
              {topic?.label[es?0:1] ?? (es?"Escribir a Sergio":"Email Sergio")} <ArrowUpRight size={15}/>
            </a>
          </div>}
        </div>
        <form onSubmit={event=>{event.preventDefault();ask(draft);}}>
          <input maxLength={190} value={draft} onChange={e=>setDraft(e.target.value)} aria-label={es?"Pregunta sobre Sergio":"Question about Sergio"} placeholder={es?"Escribe una pregunta…":"Ask a question…"} />
          <button type="submit" aria-label={es?"Preguntar":"Ask"} disabled={!draft.trim()}><SendHorizontal size={17}/></button>
        </form>
      </div>
    </details>
  );
}
