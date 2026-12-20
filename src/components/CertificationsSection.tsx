"use client";

import { useRef, useState } from "react";
import { CredentialViewer } from "./CredentialViewer";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowUpRight,
  ChevronDown,
  CodeXml,
  Database,
  FileText,
  GraduationCap,
  Workflow,
  X,
} from "lucide-react";
import { CERTIFICATIONS, PROFILE, type CertificationItem, type Locale } from "@/data/cv";
import type { CredentialFiles } from "@/lib/credential-files";
import { SectionHeading } from "./SectionHeading";
import { ProjectTabs, type TabOption } from "@/components/ProjectTabs";

type CourseFilter = "all" | CertificationItem["category"];

const areas = {
  backend: { label: "Backend & SQL", icon: Database },
  "ai-ops": { label: "IA & TI", icon: Workflow },
  frontend: { label: "Frontend & Git", icon: CodeXml },
};

export function CertificationsSection({
  locale,
  credentialFiles,
  openProject,
}: {
  locale: Locale;
  credentialFiles: CredentialFiles;
  openProject:(id:string)=>void;
}) {
  const es = locale === "es";
  const [filter, setFilter] = useState<CourseFilter>("all");
  const [expanded, setExpanded] = useState(false);
  const [show, setShow]=useState(false);
  const [preview, setPreview] = useState<{ id: string; title: string; description: string; x:number; y:number } | null>(
    null
  );
  const [selectedFile, setSelectedFile] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const { education, languages } = PROFILE;
  const courses = CERTIFICATIONS.filter((course) => filter === "all" || course.category === filter);
  const files = preview ? (credentialFiles[preview.id] ?? []) : [];
  const file = files[selectedFile];
  const tabs: TabOption<CourseFilter>[] = [
    { id: "all", label: es ? "Todos" : "All" },
    { id: "backend", label: areas.backend.label },
    { id: "ai-ops", label: es ? areas["ai-ops"].label : "AI & IT" },
    { id: "frontend", label: areas.frontend.label },
  ];

  function open(button: HTMLButtonElement, id: string, title: string, description: string) {
    trigger.current = button;
    const rect=button.getBoundingClientRect();
    setSelectedFile(0);
    setPreview({ id, title, description, x:rect.left+rect.width/2-window.innerWidth/2, y:rect.top+rect.height/2-window.innerHeight/2 });
    setShow(true);
  }

  return (
    <section id="certifications" className="studies-section border-t border-[var(--border)]">
      <div className="content-width">
        <SectionHeading index="04" label={es ? "Formación" : "Education"}>
          {es ? "Mis estudios" : "My education"}
        </SectionHeading>
        <div className="education-layout section-content">
          <div className="study-record">
          <div className="degree">
            <div className="degree-engraving" aria-hidden="true">
              <svg viewBox="0 0 230 184" fill="none" stroke="currentColor">
                {Array.from({length:22},(_,i)=><ellipse key={i} cx="124" cy="92" rx={16+i*4.45} ry={8+i*2.8}
                  transform={"rotate("+(-15-i*2.15)+" 124 92)"} strokeWidth=".8"/>)}
              </svg>
            </div>
            <div className="degree-header">
              <GraduationCap size={28} aria-hidden="true" />
              {es ? "Grado académico" : "Degree"}
            </div>
            <h3>
              {education.degree[locale]}
            </h3>
            <p className="degree-source">
              <span className="university">{education.institution}</span><br />
              {education.campus}
            </p>
            <button
              type="button"
              className="pressable degree-file"
              onClick={(event) =>
                open(
                  event.currentTarget,
                  "bachiller",
                  education.degree[locale],
                  education.institution
                )
              }
            >
              <FileText size={16} className="text-[var(--accent)]" aria-hidden="true" />
              {credentialFiles.bachiller?.length
                ? es ? "Ver documento de bachiller" : "View degree document"
                : es ? "Detalles del bachiller" : "Degree details"}
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
            <dl className="languages">
              {languages.map(({name,level}) => (
                <div key={name.en}><dt>{name[locale]}</dt><dd>{level[locale]}</dd></div>
              ))}
            </dl>
          </div>
          <div className="courses">
            <h3>{es ? "Cursos y certificados" : "Courses and certificates"} <span>{courses.length}</span></h3>
            <ProjectTabs
              tabs={tabs}
              value={filter}
              onChange={(next) => {
                setFilter(next);
                setExpanded(false);
              }}
              ariaLabel={es ? "Filtrar cursos por área" : "Filter courses by topic"}
            />
            <ul key={filter} className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {courses.slice(0, expanded ? undefined : 5).map((course) => {
                const Icon = areas[course.category].icon;
                const attachment = credentialFiles[course.id]?.length;
                return (
                  <li key={course.id} data-category={course.category}>
                    <button
                      type="button"
                      disabled={!attachment}
                      className="group flex w-full cursor-pointer items-center gap-3 py-4 text-left sm:gap-4"
                      onClick={(event) =>
                        open(
                          event.currentTarget,
                          course.id,
                          course.title[locale],
                          `${course.issuer} · ${course.date[locale]}`
                        )
                      }
                    >
                      <Icon
                        className="course-icon shrink-0"
                        size={20}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold tracking-tight group-hover:text-[var(--accent)]">
                          {course.title[locale]}
                        </span>
                        <span className="mt-1 block text-sm text-[var(--fg-muted)]">
                          {course.issuer} · {course.date[locale]}
                        </span>
                        {!!attachment && (
                          <span className="mt-1 block text-xs text-[var(--accent)]">
                            {es ? "Ver certificado" : "View certificate"} · {credentialFiles[course.id].map(f=>f.kind==="pdf"?"PDF":es?"Imagen":"Image").filter((type,i,all)=>all.indexOf(type)===i).join(" + ")}
                          </span>
                        )}
                      </span>
                      {!!attachment && <ArrowUpRight
                        className="course-arrow shrink-0 text-[var(--fg-subtle)]"
                        size={16}
                        aria-hidden="true"
                      />}
                    </button>
                  </li>
                );
              })}
            </ul>
            {courses.length > 5 && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
                className="pressable mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--accent)]"
              >
                {expanded
                  ? es
                    ? "Ver menos"
                    : "Show less"
                  : es
                    ? "Ver todos los cursos"
                    : "Show all courses"}
                <ChevronDown
                  size={16}
                  className={expanded ? "rotate-180" : ""}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>
      </div>

      <Dialog.Root
        open={show}
        onOpenChange={setShow}
        onOpenChangeComplete={open=>{if (!open) setPreview(null);}}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="base-modal-backdrop fixed inset-0 z-50 bg-black/65 backdrop-blur-sm" />
          <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center p-3 sm:p-6">
            <Dialog.Popup
              finalFocus={trigger}
              style={{"--origin-x":(preview?.x??0)+"px","--origin-y":(preview?.y??0)+"px"} as React.CSSProperties}
              className={`base-modal-popup credential-popup max-h-[94dvh] w-full overflow-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 shadow-2xl sm:p-6 ${file ? "max-w-4xl" : "max-w-lg"}`}
            >
              {preview && (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Dialog.Title className="text-xl font-semibold tracking-tight sm:text-2xl">
                        {preview.title}
                      </Dialog.Title>
                      <Dialog.Description className="mt-1 text-sm text-[var(--fg-muted)]">
                        {preview.description}
                      </Dialog.Description>
                    </div>
                    <Dialog.Close
                      aria-label={es ? "Cerrar" : "Close"}
                      className="pressable cursor-pointer rounded-lg p-2 hover:bg-[var(--bg-subtle)]"
                    >
                      <X size={19} />
                    </Dialog.Close>
                  </div>
                  {files.length > 1 && (
                    <div
                      className="mt-4 flex flex-wrap gap-2"
                      role="group"
                      aria-label={es ? "Archivos" : "Files"}
                    >
                      {files.map((item, index) => (
                        <button
                          key={item.url}
                          type="button"
                          aria-pressed={selectedFile === index}
                          onClick={() => setSelectedFile(index)}
                          className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm aria-pressed:bg-[var(--accent-soft)]"
                        >
                          {item.kind === "pdf" ? "PDF" : es ? "Imagen" : "Image"} {index + 1}
                        </button>
                      ))}
                    </div>
                  )}
                  {file ? (
                    <>
                      <CredentialViewer key={file.url} file={file} locale={locale} title={preview.title}/>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
                      >
                        {es ? "Abrir archivo original" : "Open original file"}{" "}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    </>
                  ) : (
                    <div className="degree-note">
                      <strong>{es ? "Proyecto de tesis" : "Thesis project"}</strong>
                      <p>{es?"Desarrollé una tienda en línea que analiza el riesgo de fraude antes de confirmar cada compra. Integré Next.js, FastAPI y un modelo LightGBM.":"I built an online store that checks fraud risk before confirming each purchase, using Next.js, FastAPI and a LightGBM model."}</p>
                      <button type="button" className="case-link" onClick={()=>{setShow(false);openProject("ecommerce-ml");}}>
                        {es?"Explorar la tesis":"Explore thesis project"} <ArrowUpRight size={16} aria-hidden/>
                      </button>
                    </div>
                  )}
                </>
              )}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
