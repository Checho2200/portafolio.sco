"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePresentation } from "./useSectionMotion";
import { EXPERIENCE, PROJECTS } from "@/data/cv";
import type { CredentialFiles } from "@/lib/credential-files";
import type { HighlightedSnippetsMap } from "@/lib/highlight";
import { useLocale } from "./providers";
import { chapters, FloatingNavbar } from "./FloatingNavbar";
import { Intro } from "./Intro";
import { ExperienceExplorer } from "./ExperienceExplorer";
import { ProjectsShowcase } from "./ProjectsShowcase";
import { CertificationsSection } from "./CertificationsSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { CommandMenu } from "./CommandMenu";

export function PortfolioView({ highlightedSnippets, credentialFiles, images = {} }: {
  images?: Record<string, string[]>;
  highlightedSnippets: HighlightedSnippetsMap;
  credentialFiles: CredentialFiles;
}) {
  const { locale } = useLocale();
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [job, setJob] = useState({id:EXPERIENCE[0].id, expanded:true});
  const [commandOpen, setCommandOpen] = useState(false);
  const [projectView, setProjectView] = useState(0);
  const index = usePresentation();
  const active = chapters[index].id;
  const previous = chapters[index-1];
  const next = chapters[index+1];

  function openProject(id: string) {
    setSelectedProjectId(id);
    setProjectView(selection => selection + 1);
    window.location.hash = "projects";
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const pages = {
    about: <Intro locale={locale} openProject={openProject} />,
    experience: <ExperienceExplorer locale={locale} job={job} select={setJob} openProject={openProject} />,
    projects: <ProjectsShowcase
      key={projectView}
      locale={locale}
      highlightedSnippets={highlightedSnippets}
      images={images}
      selectedProjectId={selectedProjectId}
      onSelectProjectId={setSelectedProjectId}
      openJob={id=>{setJob({id,expanded:true}); location.hash="experience";}}
    />,
    certifications: <CertificationsSection locale={locale} credentialFiles={credentialFiles} openProject={openProject} />,
    contact: <ContactSection locale={locale} />,
  };

  return (
    <div id="top" data-chapter={active}>
      <FloatingNavbar active={active} onOpenCommand={() => setCommandOpen(true)} />
      <main className="folio">
        {/* Keep a draft, project filters and the selected city intact between pages. */}
        {chapters.map(({id}) => (
          <div key={id} className="folio-page" hidden={id !== active}>
            <div className="chapter-light" aria-hidden="true" />
            {pages[id]}
          </div>
        ))}
        <nav className="pager" aria-label={locale === "es" ? "Cambiar página" : "Page navigation"}>
          <a href={previous ? `#${previous.id}` : "#top"}><ArrowLeft size={18} /> {previous ? previous[locale] : locale === "es" ? "Inicio" : "Top"}</a>
          <span aria-live="polite"><b>0{index+1}</b> / 0{chapters.length}</span>
          <a href={next ? `#${next.id}` : "#top"}>{next ? next[locale] : chapters[0][locale]} <ArrowRight size={18} /></a>
        </nav>
      </main>
      <Footer locale={locale} />
      <CommandMenu open={commandOpen} onOpenChange={setCommandOpen} onSelectProject={project => openProject(project.id)} />
    </div>
  );
}
