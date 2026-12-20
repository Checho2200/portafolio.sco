"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Search, Sun, UserRound, Layers, BriefcaseBusiness, GraduationCap, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Brand } from "./Brand";
import { useHydrated, useLocale } from "./providers";
import { HintTooltip } from "./ui/tooltip";
import styles from "./FloatingNavbar.module.css";

export const chapters = [
  { id: "about", icon: UserRound, es: "Perfil", en: "Profile" },
  { id: "experience", icon: BriefcaseBusiness, es: "Experiencia", en: "Experience" },
  { id: "projects", icon: Layers, es: "Proyectos", en: "Projects" },
  { id: "certifications", icon: GraduationCap, es: "Estudios", en: "Education" },
  { id: "contact", icon: Mail, es: "Contacto", en: "Contact" },
] as const;

export type NavSectionId = (typeof chapters)[number]["id"];

export function FloatingNavbar({ active, onOpenCommand }: { active: NavSectionId; onOpenCommand: () => void }) {
  const { locale, toggleLocale } = useLocale();
  const es = locale === "es";
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHydrated();
  const reduced = useReducedMotion();
  const press = useRef<{x:number; y:number} | null>(null);

  function changeTheme(event: React.MouseEvent<HTMLButtonElement>) {
    const apply = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
    if (reduced) {
      apply();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--theme-x", `${rect.left + rect.width / 2}px`);
    document.documentElement.style.setProperty("--theme-y", `${rect.top + rect.height / 2}px`);
    if(!document.startViewTransition){
      const wave=document.createElement("div");
      wave.className="theme-wave";
      wave.ariaHidden="true";
      document.body.append(wave);
      apply();
      window.setTimeout(()=>wave.remove(),500);
      return;
    }
    const transition = document.startViewTransition(() => flushSync(apply));
    void transition.ready.catch(() => {});
  }

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a className={styles.brand} href="#top" aria-label={es ? "Perfil de Sergio Ciudad Ora" : "Sergio Ciudad Ora’s profile"}>
          <span><Brand /></span>
        </a>
        <a className={styles.available} href="#contact"
          aria-label={es ? "Disponible para trabajar" : "Available for work"}>
          {es ? "Disponible" : "Available"}
        </a>
        <nav id="navigation" className={styles.index} aria-label={es ? "Secciones del portafolio" : "Portfolio sections"}>
          {chapters.map(({id, icon: Icon, ...labels}) => (
            <a key={id} href={`#${id}`} aria-current={id === active ? "page" : undefined}
              onPointerDown={e => {
                press.current = e.isPrimary && e.pointerType === "touch" ? {x:e.clientX, y:e.clientY} : null;
              }}
              onPointerCancel={() => { press.current = null; }}
              onPointerUp={e => {
                // Chrome may suppress a tap right after a flick. Keep native links for all other input.
                const start = press.current;
                press.current = null;
                if (start && Math.hypot(start.x-e.clientX,start.y-e.clientY) < 9 && location.hash !== "#"+id) {
                  location.hash = id;
                }
              }}>
              {id === active && <motion.i aria-hidden="true" layoutId="chapter-indicator"
                transition={{duration: reduced ? 0 : .4, ease:[.22,.83,.27,1]}} />}
              <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
              <span>{labels[locale]}</span>
            </a>
          ))}
        </nav>
        <div className={styles.tools}>
          <HintTooltip label={es ? "Buscar (Ctrl + K)" : "Search (Ctrl + K)"}>
            <button type="button" className="pressable" onClick={onOpenCommand}
              aria-label={es ? "Buscar en el portafolio" : "Search portfolio"}>
              <Search size={18} />
            </button>
          </HintTooltip>
          <span className={styles.divider} aria-hidden="true" />
          <HintTooltip label={es ? "Switch to English" : "Cambiar a español"}>
            <button type="button" className="pressable font-mono" onClick={toggleLocale}
              aria-label={es ? "Cambiar idioma" : "Switch language"}>
              {locale.toUpperCase()}
            </button>
          </HintTooltip>
          <HintTooltip label={es ? "Cambiar tema" : "Toggle color theme"}>
            <button type="button" className="pressable" onClick={changeTheme}
              aria-label={es ? "Cambiar tema" : "Toggle color theme"}>
              {mounted && resolvedTheme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </HintTooltip>
        </div>
      </div>
    </header>
  );
}
