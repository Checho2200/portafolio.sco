"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { chapters } from "./FloatingNavbar";
import { flushSync } from "react-dom";

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  let transition: ViewTransition | undefined;
  function change() {
    const current=chapters.findIndex(c=>c.id===document.getElementById("top")?.dataset.chapter);
    const next=currentPage();
    if(!document.startViewTransition || next===current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onChange();
      return;
    }
    transition?.skipTransition();
    root.dataset.turn = current<next ? "forward" : "back";
    const currentTurn=document.startViewTransition(()=>flushSync(onChange));
    transition=currentTurn;
    void currentTurn.ready.catch(()=>{});
    void currentTurn.finished.finally(()=>{
      if(transition===currentTurn) delete root.dataset.turn;
    });
  }
  window.addEventListener("hashchange", change);
  return () => {
    window.removeEventListener("hashchange", change);
    transition?.skipTransition();
    delete root.dataset.turn;
  };
}

function currentPage() {
  const match = chapters.findIndex(({ id }) => id === location.hash.slice(1));
  return Math.max(0, match);
}

// Keep native fragment links, including Back, Forward and old links to #top.
export function usePresentation() {
  const index = useSyncExternalStore(subscribe, currentPage, () => 0);
  const previous = useRef(index);

  // Trigger the quieter reveals once, only as the reader reaches each block.
  // The text stays visible even if the observer never runs.
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-seen", "");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -5% 0px" });
    document.querySelectorAll("[data-reveal], .footer-main, .footer-end").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (previous.current === index) return;
    document.querySelector<HTMLElement>(".folio-page:not([hidden])")?.style
      .setProperty("--turn", index > previous.current ? "1" : "-1");
    previous.current = index;
    window.scrollTo({top:0, behavior:"instant"});
    const heading = document.querySelector<HTMLElement>(".folio-page:not([hidden]) :is(h1,h2)");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll:true });
    }
  }, [index]);

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey ||
          document.querySelector('dialog[open],[role="dialog"]') ||
          (event.target instanceof Element && event.target.closest('input,textarea,select,button,summary,[contenteditable],[role="group"],[role="slider"]'))) return;
      const chapter = chapters[index + (event.key === "ArrowRight" ? 1 : -1)];
      if (!chapter) return;
      event.preventDefault();
      location.hash = chapter.id;
    }
    window.addEventListener("keydown", keydown);
    // Leave the system's screen-edge gestures and interactive surfaces alone.
    const main=document.querySelector("main");
    let start:Touch | null=null;
    function begin(e:TouchEvent) {
      start=null;
      const first=e.touches[0];
      if(e.touches.length!==1 || innerWidth>900 || first.clientX<32 || first.clientX>innerWidth-32) return;
      if(e.target instanceof Element && e.target.closest('a,button:not([data-metal]),summary,form,dialog,pre,.career-map,.project-story,[role="dialog"],[role="group"]')) return;
      start=first;
    }
    function end(e:TouchEvent) {
      const touch=start;
      start=null;
      if(!touch || e.touches.length || e.defaultPrevented || !window.getSelection()?.isCollapsed) return;
      const last=e.changedTouches[0], dx=last.clientX-touch.clientX;
      if(Math.abs(dx)<70 || Math.abs(dx)<2.5*Math.abs(last.clientY-touch.clientY)) return;
      const chapter=chapters[index+(dx<0 ? 1 : -1)];
      if(chapter) location.hash=chapter.id;
    }
    const cancel=()=>{start=null;};
    main?.addEventListener("touchcancel",cancel);
    main?.addEventListener("touchstart",begin,{passive:true});
    main?.addEventListener("touchend",end,{passive:true});
    return () => {
      window.removeEventListener("keydown", keydown);
      main?.removeEventListener("touchstart",begin);
      main?.removeEventListener("touchend",end);
      main?.removeEventListener("touchcancel",cancel);
    };
  }, [index]);
  return index;
}
