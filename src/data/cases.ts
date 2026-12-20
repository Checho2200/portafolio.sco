import type { Locale } from "./cv";

// Outcomes describe observable functionality. No performance metrics are inferred.
export const cases: Record<string, Record<Locale, [string,string,string]>> = {
  "ecommerce-ml": {
    es: ["Evaluar el riesgo de una compra antes de confirmar el pedido.",
      "Conecté el checkout de Next.js con una API de FastAPI que consulta el modelo LightGBM.",
      "Cada pedido recibe un puntaje de riesgo. La demo ilustra cuándo se activaría una alerta con una fórmula simplificada."],
    en: ["Evaluate payment risk before confirming an order.",
      "I connected the Next.js checkout to a FastAPI endpoint running LightGBM.",
      "Each order receives a risk score. The demo illustrates when an alert would fire using a simplified formula."]
  },
  "mesa-ayuda-ia": {
    es: ["Reunir las solicitudes de soporte de la municipalidad y responder consultas frecuentes.",
      "Desarrollé la mesa de ayuda en ASP.NET Core, configuré roles e integré el asistente con la API de OpenAI.",
      "El equipo puede consultar las incidencias en un solo lugar y obtener un diagnóstico inicial del asistente."],
    en: ["Centralize municipal support requests and answer recurring questions.",
      "I built the ASP.NET Core help desk, configured roles and integrated the assistant using the OpenAI API.",
      "The team can review tickets in one place and get an initial diagnostic suggestion from the assistant."]
  },
  "incidencias-red-salud": {
    es: ["Identificar el equipo asociado a cada solicitud de soporte de la red de salud.",
      "Vinculé las incidencias en Django al inventario de SQL Server mediante el código patrimonial del equipo.",
      "El sistema permite consultar el historial del equipo, generar órdenes de servicio en PDF y enviar avisos por correo."],
    en: ["Identify which device each health network support request refers to.",
      "I linked Django tickets to SQL Server inventory records using each device’s asset code.",
      "The system provides device histories, PDF service orders and email notifications."]
  },
  spamariel: {
    es: ["Validar los datos de los formularios y controlar el acceso a las páginas privadas.",
      "Desarrollé la interfaz en React y conecté la API de Express con MongoDB mediante Mongoose.",
      "Los usuarios pueden iniciar sesión y recibir notificaciones. Las rutas privadas requieren autenticación."],
    en: ["Validate form data and control access to private pages.",
      "I built the React interface and connected the Express API to MongoDB through Mongoose.",
      "Users can sign in and receive notifications. Private routes require authentication."]
  }
};
