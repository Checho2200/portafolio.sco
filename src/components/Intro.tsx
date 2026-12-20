import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Download, RotateCcw, ScanFace } from "lucide-react";
import { PROFILE, type Locale } from "@/data/cv";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { SkillSummary } from "./SkillSummary";
import { animateMetal } from "./metal";
import styles from "./Intro.module.css";

function Signature({ es }: { es: boolean }) {
  const [photo, setPhoto] = useState(false);
  const [failed, setFailed] = useState(false);
  const [portraitHeight, setPortraitHeight] = useState<number>();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return animateMetal(canvas.current);
  }, []);

  return <>
    <button className={styles.art} data-metal type="button" aria-pressed={photo}
      aria-label={es ? "Retrato de Sergio Ciudad Ora" : "Portrait of Sergio Ciudad Ora"}
      disabled={failed}
      onClick={() => setPhoto(!photo)}
      onKeyDown={event => { if (event.key === "Escape") setPhoto(false); }}>
      <span className={styles.orbital} aria-hidden="true">
        <span className={styles.arc}><i /></span>
        <span className={styles.chrome}>
          <Image src="/images/sco-metal.webp" alt="" width={1344} height={849} unoptimized loading="eager" fetchPriority="high" />
          <canvas ref={canvas} width={896} height={566} />
        </span>
        <span className={styles.arc}><i /></span>
      </span>
      {!failed && <span className={styles.portrait} aria-hidden={!photo}>
        <span style={portraitHeight ? { maxHeight: portraitHeight } : undefined}>
          <Image src="/images/perfil.jpg" alt="Sergio Ciudad Ora" width={340} height={410} unoptimized
            onLoad={e => setPortraitHeight(Math.min(336, e.currentTarget.naturalHeight))}
            onError={() => { setFailed(true); setPhoto(false); }} />
        </span>
      </span>}
    </button>
    {!failed && <button type="button" className={styles.toggle} onClick={() => setPhoto(!photo)}>
      {photo ? <RotateCcw size={17} /> : <ScanFace size={18} strokeWidth={1.5} />}
      {photo ? (es ? "Volver a SCO" : "Back to SCO") : (es ? "Ver retrato" : "View portrait")}
    </button>}
  </>;
}

export function Intro({ locale, openProject }: { locale: Locale; openProject: (id: string) => void }) {
  const es = locale === "es";
  return (
    <section id="about" aria-labelledby="intro-title" className={styles.profile}>
      <div className={styles.cover}>
        <div className={styles.identity}>
          <div className={styles.byline}>
            <p className={styles.folio}><span>01</span> {es ? "Perfil" : "Profile"}</p>
            <h1 id="intro-title"><span>Sergio</span> <span>Ciudad Ora</span></h1>
            <p className={styles.qualification}>
              <strong>{es ? "Bachiller en Ingeniería de Sistemas" : "Bachelor’s degree in Systems Engineering"}</strong>{" "}
              <span className={styles.school}>{es ? "por la" : "from"} <span className="university">{PROFILE.education.institution}</span></span>
            </p>
          </div>
          <Signature es={es} />
          <a href="#contact" className={styles.status}>
            {es ? "Disponible" : "Available"}<span>{es ? " para trabajar" : " for work"}</span>
          </a>
          <a className={styles.more} href="#profile-details">{es ? "Sobre mí" : "About me"}<ArrowDown size={16} /></a>
        </div>
      </div>
      <div id="profile-details" className={styles.columns}>
      <div data-reveal="" className={styles.story}>
        <h2>{es ? "Sobre mí" : "About me"}</h2>
        <p>{es ? <>
          Hago mis prácticas profesionales de TI en la <strong>PUCP</strong>. Trabajar en soporte me ha enseñado a preguntar qué pasó con un equipo y qué se hizo para resolverlo.
        </> : <>
          I’m an IT intern at <strong>PUCP</strong>. Working in support has taught me to ask what happened to a device and how the problem was resolved.
        </>}</p>
        <p>{es ? <>
          Creé una <button type="button" onClick={() => openProject("mesa-ayuda-ia")}>mesa de ayuda</button> con <strong>C#</strong> para la Municipalidad de Santa. En Trujillo usé <strong>Python</strong> para vincular los <button type="button" onClick={() => openProject("incidencias-red-salud")}>reportes de soporte</button> con el inventario de la Red de Salud.
        </> : <>
          In Santa, I used <strong>C#</strong> to build a <button type="button" onClick={() => openProject("mesa-ayuda-ia")}>help desk</button>. At the Trujillo Health Network, I used <strong>Python</strong> to link <button type="button" onClick={() => openProject("incidencias-red-salud")}>support tickets</button> to the equipment inventory.
        </>}</p>
      </div>
      <SkillSummary locale={locale} openProject={openProject} />
      </div>
      <div data-reveal="" className={styles.networks}>
        <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">
          <GitHubIcon className="size-4" /> GitHub <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
          <LinkedInIcon className="size-4" /> LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a href={PROFILE.cvPath} download className={styles.resume}>
          <Download size={16} aria-hidden="true" /> {es ? "Descargar CV" : "Download CV"}
        </a>
      </div>
    </section>
  );
}
