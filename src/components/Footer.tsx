"use client";

import { useEffect, useState } from "react";
import { ArrowUp, CodeXml, Globe2, MapPin } from "lucide-react";
import { PROFILE, type Locale } from "@/data/cv";
import { Brand } from "./Brand";

const technologies = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion", "Three.js"];

function Clocks({ locale, onHour }: { locale: Locale; onHour: (h:number) => void }) {
  const [clocks, setClocks] = useState<{value: string; offset: string}[]>([]);
  useEffect(() => {
    // Both clocks use one instant. The visitor's timezone comes from their browser.
    const formatters = ["America/Lima", undefined].map(timeZone => new Intl.DateTimeFormat("en-GB", {
      timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit",
      hourCycle: "h23", timeZoneName: "shortOffset",
    }));
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      const values = formatters.map(formatter => {
        const parts = formatter.formatToParts(now);
        const part = (key: string) => parts.find(item => item.type === key)?.value ?? "";
        return {
          value: [part("hour"), part("minute"), part("second")].join(":"),
          offset: part("timeZoneName").replace("GMT", "UTC"),
        };
      });
      setClocks(values);
      onHour(Number(values[0].value.slice(0,2)));
      timer = window.setTimeout(tick, 1000 - now.getMilliseconds());
    }
    const first = window.setTimeout(tick, 0);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [onHour]);
  const labels = locale === "es" ? ["Lima, Perú", "Tu hora local"] : ["Lima, Peru", "Your local time"];
  return (
    <div className="clocks">
      {labels.map((label, index) => (
        <div key={index}>
          <span>{index ? <Globe2 size={15} aria-hidden="true" /> : <MapPin size={15} aria-hidden="true" />}{label}</span>
          <div><time dateTime={clocks[index]?.value}>{clocks[index]?.value ?? "––:––:––"}</time>
            <small>{clocks[index]?.offset}</small></div>
        </div>
      ))}
    </div>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const [hour, setHour] = useState<number | null>(null);
  const phase = hour===null ? undefined : hour<5 || hour>=19 ? "night" : hour<8 ? "dawn" : hour<17 ? "day" : "dusk";
  return (
    <footer className="site-footer" data-sky={phase}>
      <div className="content-width">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <div>
              <p>{PROFILE.fullName}</p>
              <span>{locale === "es" ? "Bachiller en Ingeniería de Sistemas" : "Bachelor’s degree in Systems Engineering"} · UCV</span>
            </div>
          </div>
          <Clocks locale={locale} onHour={setHour} />
        </div>
        <div className="footer-end">
          <div className="built-with">
            <span><CodeXml size={17} aria-hidden="true" /> {locale === "es" ? "Desarrollado con" : "Built with"}</span>
            <ul>{technologies.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
          <a href="#top" className="pressable">
            {locale === "es" ? "Volver al inicio" : "Back to top"} <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
