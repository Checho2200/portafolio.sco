"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { PROFILE, type Locale } from "@/data/cv";
import { SectionHeading } from "./SectionHeading";
import { ProfileQuestions } from "./ProfileQuestions";

const purposes = [
  {
    es: "Oportunidad laboral", en: "Job opportunity", short: { es: "Empleo", en: "Job" },
    hint: { es: "Cuéntame sobre el puesto y el equipo…", en: "Tell me about the role and the team…" },
  },
  {
    es: "Proyecto", en: "Project", short: { es: "Proyecto", en: "Project" },
    hint: { es: "¿Qué te gustaría desarrollar?", en: "What would you like to build?" },
  },
  {
    es: "Conversación", en: "Conversation", short: { es: "Conversar", en: "Chat" },
    hint: { es: "¿Sobre qué te gustaría conversar?", en: "What would you like to discuss?" },
  },
];

type Field="name"|"email"|"message";
function fieldIssue(input:HTMLInputElement | HTMLTextAreaElement, es:boolean) {
  if (input.name==="name" && !input.value.trim()) return es ? "Escribe tu nombre." : "Enter your name.";
  if (input.name==="message" && !input.value.trim()) return es ? "Escribe un mensaje." : "Write a message.";
  if (input.name==="email" && !input.validity.valid) return es ? "Revisa el formato del correo." : "Check the email address.";
  return "";
}

export function ContactSection({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [purpose, setPurpose] = useState(0);
  const [direct,setDirect]=useState(false);
  const [delivery,setDelivery]=useState<"idle"|"sending"|"sent"|"failed">("idle");
  useEffect(()=>{
    const viewport=window.visualViewport;
    if(!viewport)return;
    const update=()=>{
      const typing=document.activeElement?.matches("#contact textarea, #contact input:not([type=radio])");
      document.documentElement.toggleAttribute("data-typing",!!typing && innerHeight-viewport.height*viewport.scale>110);
    };
    viewport.addEventListener("resize",update);
    document.addEventListener("focusin",update);
    document.addEventListener("focusout",update);
    return ()=>{
      viewport.removeEventListener("resize",update);
      document.removeEventListener("focusin",update);
      document.removeEventListener("focusout",update);
      document.documentElement.removeAttribute("data-typing");
    };
  },[]);
  useEffect(()=>{
    if(location.protocol==="file:") return;
    const controller=new AbortController();
    fetch("/api/contact",{signal:controller.signal,cache:"no-store"})
      .then(response=>response.json()).then(info=>setDirect(info.enabled===true)).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const [copied, setCopied] = useState<"address" | "draft" | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field,string>>>({});

  function attributes(name:Field) {
    function validate(event: React.SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) {
      const issue=fieldIssue(event.currentTarget,es);
      setErrors(previous=>({...previous,[name]:issue}));
    }
    return {
      name, id:"sender-"+name, "aria-invalid":!!errors[name],
      "aria-describedby":errors[name] ? "error-"+name : undefined,
      onBlur:validate, onInput:errors[name] ? validate : undefined,
    };
  }
  function issue(field:Field) {
    return errors[field] && <small id={"error-"+field} role="alert">{errors[field]}</small>;
  }

  async function copy(value: string, kind: "address" | "draft") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      toast.success(kind === "address" ? es ? "Correo copiado" : "Email copied" :
        es ? "Mensaje copiado" : "Message copied");
      window.setTimeout(() => setCopied((last) => last === kind ? null : last), 1800);
    } catch {
      toast.error(es ? "No se pudo copiar al portapapeles." : "Could not access the clipboard.");
    }
  }

  async function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(delivery==="sending") return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") ?? "").trim();
    const email = String(values.get("email") ?? "").trim();
    const message = String(values.get("message") ?? "").trim();
    const issues: Partial<Record<Field,string>>={};
    for (const field of ["name","email","message"] as const) {
      const input=form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement;
      const error=fieldIssue(input,es);
      if(error) issues[field]=error;
    }
    setErrors(issues);
    const first=Object.keys(issues)[0];
    if (first) {
      form.querySelector<HTMLElement>("#sender-"+first)?.focus();
      return;
    }
    const subject = `${purposes[purpose][locale]} · ${name}`;
    const body = [es ? "Hola, Sergio" : "Hi Sergio", message, [name, email].filter(Boolean).join("\n")].join("\n\n");
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (button?.getAttribute("value") === "copy") {
      void copy(`${subject}\n\n${body}`, "draft");
      return;
    }
    if (!direct || delivery==="failed") {
      window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setDelivery("sending");
    try {
      const response=await fetch("/api/contact",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name,email,message,purpose,website:values.get("website")}),
        signal:AbortSignal.timeout(25000),
      });
      if (!response.ok || !(await response.json()).sent) throw new Error("Delivery failed");
      setDelivery("sent");
      form.reset();
      setPurpose(0);
    } catch {
      setDelivery("failed");
    }
  }

  return (
    <section id="contact" className="contact-section">
      <div className="content-width contact-layout">
        <div className="invitation">
          <SectionHeading index="05" label={es ? "Contacto" : "Contact"}>
            {es ? "Escríbeme" : "Get in touch"}
          </SectionHeading>
          <p>{es
            ? "Me interesa trabajar en proyectos web con C# y Python. Vivo en Lima y puedo viajar o reubicarme."
            : "I’m interested in working on web projects with C# and Python. I live in Lima and I’m open to travel or relocation."}</p>
          <div className="contact-address">
            <span>{PROFILE.fullName}</span>
            <div>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email} <ArrowUpRight size={16} aria-hidden="true" /></a>
              <button type="button" className="pressable" onClick={() => void copy(PROFILE.email, "address")}
                aria-label={es ? "Copiar correo" : "Copy email"}>
                {copied === "address" ? <Check size={17} /> : <Copy size={17} />}
              </button>
            </div>
          </div>
        </div>
        <form className="section-content compose" onSubmit={compose} noValidate aria-busy={delivery==="sending"} data-delivery={delivery}
          onInput={()=>{if(delivery==="sent") setDelivery("idle");}}>
          <input type="hidden" name="website" autoComplete="off" tabIndex={-1} />
          <fieldset disabled={delivery==="sending"}>
            <legend>{es ? "Motivo de contacto" : "Reason for contacting"}</legend>
            <div className="choices">
              {purposes.map((item, index) => (
                <label key={item.en}>
                  <input type="radio" className="sr-only" name="purpose" value={item[locale]}
                    checked={purpose === index} onChange={() => setPurpose(index)} />
                  <span><b>{item[locale]}</b><b>{item.short[locale]}</b></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sender">
            <div className="field">
              <input {...attributes("name")} readOnly={delivery==="sending"} required autoComplete="name" maxLength={90} placeholder={es ? "Nombre y apellido" : "Full name"} />
              <label htmlFor="sender-name">{es ? "Tu nombre" : "Your name"}</label>
              {issue("name")}
            </div>
            <div className="field">
              <input {...attributes("email")} required={direct && delivery!=="failed"} readOnly={delivery==="sending"} autoComplete="email" type="email" maxLength={200} placeholder={es ? "nombre@empresa.com" : "name@company.com"} />
              <label htmlFor="sender-email">{direct ? es ? "Tu correo" : "Your email" : es ? "Tu correo (opcional)" : "Your email (optional)"}</label>
              {issue("email")}
            </div>
          </div>
          <div className="field">
            <textarea {...attributes("message")} readOnly={delivery==="sending"} required rows={4} maxLength={1600} placeholder={purposes[purpose].hint[locale]} />
            <label htmlFor="sender-message">{es ? "Mensaje" : "Message"}</label>
            {issue("message")}
          </div>
          <div className="compose-actions">
            <button className="pressable primary-action" type="submit" value="mail" disabled={delivery==="sending" || delivery==="sent"}>
              {delivery==="sent"?<Check size={18} aria-hidden/>:<Mail size={17} aria-hidden="true" />}{delivery==="sending" ? es?"Enviando…":"Sending…" :
                delivery==="sent" ? es?"Enviado":"Sent" : direct && delivery!=="failed" ?
                es?"Enviar mensaje":"Send message" : es ? "Abrir correo" : "Open email app"}
            </button>
            <button className="pressable secondary-action" type="submit" value="copy">
              {copied === "draft" ? <Check size={16} /> : <Copy size={16} />}
              {copied === "draft" ? es ? "Copiado" : "Copied" : es ? "Copiar mensaje" : "Copy message"}
            </button>
          </div>
          <p className="compose-note" role="status">{delivery==="sent"&&<Check size={18} aria-hidden/>}{delivery==="sent" ?
            es?"Mensaje enviado. Gracias por escribirme.":"Message sent. Thank you for getting in touch." :
            delivery==="failed" ? es?"No se confirmó el envío. Conservé el texto para que puedas usar tu correo.":"Delivery could not be confirmed. Your draft is ready for your email app." :
            direct ? es?"Recibiré el mensaje en mi correo y podré responderte allí.":"I’ll receive your message by email and can reply there." : es
            ? "Podrás revisar y enviar el mensaje desde tu aplicación de correo."
            : "Review and send the message from your email app."}</p>
        </form>
      </div>
      <ProfileQuestions locale={locale} />
    </section>
  );
}
