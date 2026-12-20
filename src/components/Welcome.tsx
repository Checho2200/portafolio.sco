import { Brand } from "./Brand";

// Run during HTML parsing, before the portfolio paints. Never wait for hydration,
// images or fonts. If persistence is unavailable, leave the welcome hidden.
const firstVisit = `(() => {
  const key = "sco-welcome-seen";
  const root = document.documentElement;
  const layer = document.getElementById("sco-welcome");
  if (!layer) return;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch { return; }
  if (location.hash && location.hash !== "#top") return;
  if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  const events = ["keydown", "wheel", "touchmove", "scroll", "click", "pagehide", "hashchange"];
  const timer = setTimeout(finish, 2100);
  function finish() {
    root.removeAttribute("data-sco-welcome");
    clearTimeout(timer);
    layer.removeEventListener("animationend", ended);
    for (const name of events) window.removeEventListener(name, finish, true);
  }
  function ended(event) {
    if (event.target === layer) finish();
  }
  layer.addEventListener("animationend", ended);
  for (const name of events) window.addEventListener(name, finish, { capture:true, passive:true });
  root.setAttribute("data-sco-welcome", "");
})();`;

export function Welcome() {
  return (
    <>
      <div id="sco-welcome" aria-hidden="true">
        <div className="welcome-lockup">
          <div className="welcome-logo">
            <div className="welcome-orbit welcome-back" />
            <Brand large />
            <div className="welcome-orbit welcome-front" />
          </div>
          <span>Sergio Ciudad Ora</span>
        </div>
      </div>
      <script id="sco-first-visit" dangerouslySetInnerHTML={{ __html: firstVisit }} />
    </>
  );
}
