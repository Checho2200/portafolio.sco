import { createTransport } from "nodemailer";
import { connection } from "next/server";
import { PROFILE } from "@/data/cv";

const subjects = ["Oportunidad laboral", "Proyecto", "Conversación"];
const attempts = new Map<string, number[]>();
const maxBytes = 12_288;

function settings() {
  const { SMTP_HOST:host, SMTP_USER:user, SMTP_PASSWORD:pass, SMTP_FROM:from } = process.env;
  const port=Number(process.env.SMTP_PORT || 465);
  if (!host || !user || !pass || !from || !Number.isInteger(port) || port < 1 || port>65535) return null;
  return {host,user,pass,port,from};
}

function reply(status:number) {
  return Response.json({sent:status===200},{status,headers:{"Cache-Control":"no-store"}});
}

export async function GET() {
  await connection();
  return Response.json({enabled:Boolean(settings())},{headers:{"Cache-Control":"no-store"}});
}

// Bound both the per-client and total volume on this server instance.
function allow(key:string, limit:number) {
  const now=Date.now();
  for (const [client,times] of attempts) {
    if(times[times.length-1] < now-600_000) attempts.delete(client);
  }
  const recent=(attempts.get(key)??[]).filter(t=>t>now-600_000);
  if (recent.length>=limit) return false;
  attempts.set(key,[...recent,now]);
  return true;
}

async function readForm(request:Request) {
  const reader=request.body?.getReader();
  if(!reader) return null;
  const decoder=new TextDecoder();
  let text="", length=0;
  while(true) {
    const {value,done}=await reader.read();
    if(done) break;
    length+=value.length;
    if(length>maxBytes) {await reader.cancel();return "oversize" as const;}
    text+=decoder.decode(value,{stream:true});
  }
  const data=JSON.parse(text+decoder.decode());
  if (!data || typeof data!=="object" || data.website) return null;
  const {name,email,message,purpose}=data;
  if(typeof name!=="string" || !name.trim() || name.length>90 || /[\r\n]/.test(name)
    || typeof message!=="string" || !message.trim() || message.length>1600
    || typeof email!=="string" || email.length>200 || !/^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/.test(email)
    || !Number.isInteger(purpose) || !subjects[purpose]) return null;
  return {name:name.trim(),email,message:message.trim(),subject:subjects[purpose]};
}

export async function POST(request:Request) {
  const origin=process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  if (request.headers.get("origin")!==new URL(origin).origin) return reply(403);
  if(request.headers.get("content-type")?.split(";")[0]!=="application/json") return reply(415);
  if(Number(request.headers.get("content-length"))>maxBytes) return reply(413);
  const data=await readForm(request).catch(()=>null);
  if(data==="oversize") return reply(413);
  if(!data) return reply(400);
  const config=settings();
  if(!config) return reply(503);
  const key=request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0,64)||"local";
  if(!allow("all",25) || !allow("ip:"+key,4)) return reply(429);
  const {host,port,user,pass,from}=config;
  const mailer=createTransport({
    host,port,secure:port===465,requireTLS:true,auth:{user,pass},
    connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000,
    disableFileAccess:true,disableUrlAccess:true,
  });
  try {
    const delivery=await mailer.sendMail({
      from,to:PROFILE.email,replyTo:{name:data.name,address:data.email},
      subject:"Portafolio · "+data.subject,
      text:[data.name,data.email,"",data.message].join("\n"),
    });
    return reply(delivery.accepted.length ? 200 : 502);
  } catch {
    return reply(502);
  } finally {
    mailer.close();
  }
}
