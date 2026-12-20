import type { Locale } from "./cv";

export type SymbolName = "screen" | "database" | "file" | "chat" | "chip" | "lock" | "chart" | "code";
type Step = { icon: SymbolName; es: [string,string]; en: [string,string] };
type Path = {
  job?: string;
  label: Record<Locale,string>;
  stages: [Step,Step,Step];
};

export const paths: Record<string, Path> = {
  "ecommerce-ml": {
    label:{es:"Detección de fraude",en:"Fraud detection"},
    stages:[
      {icon:"screen",es:["Compra","Desarrollé el proceso de compra en Next.js. El pedido pasa a evaluación antes de confirmarse."],en:["Checkout","I built the checkout in Next.js. Each order is evaluated before confirmation."]},
      {icon:"chip",es:["Evaluación","Conecté FastAPI con LightGBM para calcular el riesgo de fraude de cada pedido."],en:["Scoring","I connected FastAPI to LightGBM to estimate the risk of fraud on each order."]},
      {icon:"file",es:["Resultado","El sistema registra la compra o la marca para revisión según el puntaje de riesgo."],en:["Decision","The system records the order or flags it for review based on its risk score."]}
    ]
  },
  "mesa-ayuda-ia": {
    job:"muni-santa",label:{es:"Mesa de ayuda",en:"Help desk"},
    stages:[
      {icon:"screen",es:["Consulta","El personal registra el problema y puede consultar el estado de su solicitud."],en:["Request","Staff can report a problem and check the status of their request."]},
      {icon:"database",es:["Registro","Organicé las incidencias en SQL Server y configuré los permisos con ASP.NET Core Identity."],en:["Tickets","I organized tickets in SQL Server and configured roles with ASP.NET Core Identity."]},
      {icon:"chat",es:["Asistente","Integré un asistente que responde preguntas frecuentes y sugiere un primer diagnóstico."],en:["Assistant","I integrated an assistant to answer common questions and suggest an initial diagnosis."]}
    ]
  },
  "incidencias-red-salud": {
    job:"red-salud",label:{es:"Órdenes de servicio",en:"Service orders"},
    stages:[
      {icon:"screen",es:["Equipo","El código patrimonial identifica el equipo cuando se registra la incidencia."],en:["Device","An asset code identifies the device when a support ticket is created."]},
      {icon:"database",es:["SQL Server","Conecté Django con SQL Server para consultar el inventario y el historial del equipo."],en:["SQL Server","I connected Django to SQL Server to access inventory records and device history."]},
      {icon:"file",es:["Orden PDF","Al cerrar el caso, el sistema genera la orden de servicio en PDF y la envía por correo."],en:["PDF order","When the case is closed, the system generates a PDF service order and emails it."]}
    ]
  },
  spamariel: {
    label:{es:"SPAMariel",en:"SPAMariel"},
    stages:[
      {icon:"screen",es:["Formulario","Desarrollé los formularios en React con validaciones y avisos para el usuario."],en:["Forms","I built React forms with validation and user notifications."]},
      {icon:"database",es:["Datos","Conecté la API de Express con MongoDB mediante Mongoose."],en:["Data","I used Mongoose to connect the Express API to MongoDB."]},
      {icon:"lock",es:["Acceso","Protegí las rutas privadas para que solo puedan entrar usuarios autenticados."],en:["Access","I restricted private routes to authenticated users."]}
    ]
  }
};

export function projectForJob(job:string) {
  return Object.keys(paths).find(id=>paths[id].job===job);
}
