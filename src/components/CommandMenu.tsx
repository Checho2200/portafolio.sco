"use client";

import * as React from "react";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Code2,
  Copy,
  FileDown,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  Moon,
  Search,
  Sun,
  Terminal,
  User,
} from "lucide-react";
import { PROFILE, PROJECTS, type ProjectItem } from "@/data/cv";
import { useLocale } from "@/components/providers";

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function CommandMenu({
  open,
  onOpenChange,
  onSelectProject,
}: CommandMenuProps) {
  const { locale, toggleLocale } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const lastFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (open) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      inputRef.current?.focus();
    } else if (lastFocusRef.current) {
      lastFocusRef.current.focus({ preventScroll: true });
      lastFocusRef.current = null;
    }
  }, [open]);

  if (!open) return null;

  const navigateTo = (id: string) => {
    onOpenChange(false);
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const copyText = async (text: string, messageEs: string, messageEn: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(locale === "es" ? messageEs : messageEn);
    } catch {
      toast.error(
        locale === "es"
          ? "No se pudo copiar al portapapeles"
          : "Could not copy to clipboard"
      );
    }
    onOpenChange(false);
  };

  const labels = {
    placeholder:
      locale === "es"
        ? "Buscar proyectos, secciones o acciones…"
        : "Search projects, sections, or actions…",
    empty:
      locale === "es" ? "Sin resultados encontrados." : "No matching results.",
    navigation: locale === "es" ? "Navegación" : "Navigation",
    projects: locale === "es" ? "Proyectos destacados" : "Selected projects",
    actions: locale === "es" ? "Acciones rápidas" : "Quick actions",
    links: locale === "es" ? "Enlaces externos" : "External links",
  };

  return (
    /* Keyboard-initiated command menu: intentionally ZERO open/close animation */
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[14vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={locale === "es" ? "Paleta de comandos" : "Command palette"}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
      >
        <Command className="flex flex-col" loop>
          <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-3.5">
            <Search className="h-4 w-4 shrink-0 text-[var(--fg-subtle)]" />
            <Command.Input
              ref={inputRef}
              placeholder={labels.placeholder}
              className="h-12 w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
            />
            <kbd className="hidden rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--fg-subtle)] sm:inline-block">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto overscroll-contain p-2">
            <Command.Empty className="py-8 text-center text-sm text-[var(--fg-muted)]">
              {labels.empty}
            </Command.Empty>

            <Command.Group
              heading={labels.navigation}
              className="px-2 py-1.5 text-[11px] font-medium text-[var(--fg-subtle)]"
            >
              <CommandItem onSelect={() => navigateTo("about")}>
                <User className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>{locale === "es" ? "Perfil y áreas de trabajo" : "Profile and skills"}</span>
              </CommandItem>
              <CommandItem onSelect={() => navigateTo("projects")}>
                <Layers className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>{locale === "es" ? "Proyectos destacados" : "Selected projects"}</span>
              </CommandItem>
              <CommandItem onSelect={() => navigateTo("experience")}>
                <Terminal className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>
                  {locale === "es"
                    ? "Experiencia y mapa 3D de Perú"
                    : "Experience & 3D Peru Map"}
                </span>
              </CommandItem>
              <CommandItem onSelect={() => navigateTo("certifications")}>
                <GraduationCap className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>
                  {locale === "es"
                    ? "Estudios y certificados"
                    : "Education & Certifications"}
                </span>
              </CommandItem>
              <CommandItem onSelect={() => navigateTo("contact")}>
                <Mail className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>{locale === "es" ? "Contacto" : "Contact"}</span>
              </CommandItem>
            </Command.Group>

            <Command.Group
              heading={labels.projects}
              className="mt-1 px-2 py-1.5 text-[11px] font-medium text-[var(--fg-subtle)]"
            >
              {PROJECTS.map((project) => (
                <CommandItem
                  key={project.id}
                  onSelect={() => {
                    onOpenChange(false);
                    onSelectProject(project);
                  }}
                >
                  <Code2 className="h-4 w-4 text-[var(--accent)]" />
                  <span className="truncate">{project.title[locale]}</span>
                  <span className="ml-auto font-mono text-[11px] text-[var(--fg-subtle)]">
                    {project.stack[0]}
                  </span>
                </CommandItem>
              ))}
            </Command.Group>

            <Command.Group
              heading={labels.actions}
              className="mt-1 px-2 py-1.5 text-[11px] font-medium text-[var(--fg-subtle)]"
            >
              <CommandItem
                onSelect={() =>
                  copyText(
                    PROFILE.email,
                    "Correo copiado al portapapeles",
                    "Email copied to clipboard"
                  )
                }
              >
                <Copy className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>
                  {locale === "es" ? "Copiar correo" : "Copy email"} ({PROFILE.email})
                </span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  onOpenChange(false);
                  window.open(PROFILE.cvPath, "_blank", "noopener,noreferrer");
                  toast.success(
                    locale === "es" ? "Abriendo CV en PDF" : "Opening PDF resume"
                  );
                }}
              >
                <FileDown className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>{locale === "es" ? "Descargar CV (PDF)" : "Download CV (PDF)"}</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  const next = resolvedTheme === "dark" ? "light" : "dark";
                  setTheme(next);
                  onOpenChange(false);
                  toast.success(
                    locale === "es"
                      ? `Tema cambiado a ${next === "dark" ? "oscuro" : "claro"}`
                      : `Switched to ${next} theme`
                  );
                }}
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4 text-[var(--fg-muted)]" />
                ) : (
                  <Moon className="h-4 w-4 text-[var(--fg-muted)]" />
                )}
                <span>
                  {locale === "es" ? "Alternar tema claro / oscuro" : "Toggle light / dark theme"}
                </span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  toggleLocale();
                  onOpenChange(false);
                  toast.success(
                    locale === "es" ? "Language switched to English" : "Idioma cambiado a Español"
                  );
                }}
              >
                <Globe className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>
                  {locale === "es" ? "Cambiar idioma a English" : "Switch language to Español"}
                </span>
              </CommandItem>
            </Command.Group>

            <Command.Group
              heading={labels.links}
              className="mt-1 px-2 py-1.5 text-[11px] font-medium text-[var(--fg-subtle)]"
            >
              <CommandItem
                onSelect={() => {
                  onOpenChange(false);
                  window.open(PROFILE.github, "_blank", "noopener,noreferrer");
                }}
              >
                <ArrowUpRight className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>GitHub · Checho2200</span>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  onOpenChange(false);
                  window.open(PROFILE.linkedin, "_blank", "noopener,noreferrer");
                }}
              >
                <ArrowUpRight className="h-4 w-4 text-[var(--fg-muted)]" />
                <span>LinkedIn · sergio-ciudad-ora</span>
              </CommandItem>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function CommandItem({
  children,
  onSelect,
}: {
  children: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[var(--fg)] aria-selected:bg-[var(--bg-subtle)] aria-selected:text-[var(--fg)]"
    >
      {children}
    </Command.Item>
  );
}
