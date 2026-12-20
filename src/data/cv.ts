export type Locale = "es" | "en";

export interface LocalizedText {
  es: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: LocalizedText;
  context: LocalizedText;
  category: "ml" | "dotnet" | "python" | "fullstack";
  year: string;
  imagePath: string;
  repoUrl?: string;
  stack: string[];
  summary: LocalizedText;
  architectureNote: LocalizedText;
  highlights: {
    es: string[];
    en: string[];
  };
  metrics: {
    label: LocalizedText;
    value: string;
  }[];
  codeSnippet: {
    filename: string;
    lang: "python" | "csharp" | "typescript";
    caption: LocalizedText;
    code: string;
  };
}

export type PeruCityId = "lima" | "trujillo" | "chimbote";

export interface ExperienceItem {
  id: string;
  cityId: PeruCityId;
  shortOrg: string;
  role: LocalizedText;
  organization: string;
  location: string;
  period: LocalizedText;
  shortPeriod: LocalizedText;
  type: LocalizedText;
  highlights: {
    es: string[];
    en: string[];
  };
  tools: string[];
}

export interface PeruCityMeta {
  id: PeruCityId;
  city: string;
  region: string;
  lat: number;
  lng: number;
  tag: LocalizedText;
}

export interface SkillGroup {
  id: string;
  label: LocalizedText;
  items: {
    name: string;
    usedIn: string;
  }[];
}

export interface CertificationItem {
  id: string;
  title: LocalizedText;
  issuer: string;
  date: LocalizedText;
  category: "backend" | "ai-ops" | "frontend";
}

export const PROFILE = {
  fullName: "Sergio Alessandro Ciudad Ora",
  displayName: "Sergio Ciudad",
  initials: "SC",
  role: {
    es: "Egresado y Bachiller en Ingeniería de Sistemas · UCV",
    en: "Systems Engineering Graduate (B.S.) · UCV",
  },
  degreeHeadline: {
    es: "Egresado y Bachiller de Ingeniería de Sistemas en la Universidad César Vallejo",
    en: "Systems Engineering Graduate (B.S.) at Universidad César Vallejo",
  },
  subRole: "C# / ASP.NET Core · Python · React · SQL",
  relocation: {
    es: "Disponibilidad para viajar y reubicarme",
    en: "Available to travel and relocate",
  },
  coordinates: {
    lat: -12.0464,
    lng: -77.0428,
  },
  email: "sergiociudadora2207@gmail.com",
  linkedin: "https://www.linkedin.com/in/sergio-ciudad-ora",
  github: "https://github.com/Checho2200",
  cvPath: "/CV_Sergio_Ciudad_Ora_dev.pdf",
  heroHeadline: {
    es: "Construyo sistemas web de punta a punta con arquitectura limpia, datos sólidos e IA aplicada.",
    en: "I build end-to-end web systems with clean architecture, solid data layers, and applied AI.",
  },
  bio: {
    es: "Bachiller en Ingeniería de Sistemas (UCV). Desarrollo aplicaciones web completas con C# y ASP.NET Core, Python (Django, FastAPI) y React / Next.js, aplicando arquitectura N-Tier, Repository y Unit of Work, API REST, JWT e Identity, SQL Server y PostgreSQL. Sumo más de un año en entornos TI públicos, de salud y educativos.",
    en: "B.S. in Systems Engineering (UCV). I build full-stack web applications using C# and ASP.NET Core, Python (Django, FastAPI), and React / Next.js with N-Tier architecture, Repository & Unit of Work patterns, REST APIs, JWT/Identity auth, SQL Server, and PostgreSQL—backed by 1+ year in public, healthcare, and academic IT environments.",
  },
  stats: [
    {
      value: 4,
      suffix: "+",
      label: { es: "Sistemas full-stack", en: "End-to-end systems" },
    },
    {
      value: 1,
      suffix: "+ año",
      label: { es: "En entornos TI reales", en: "Years in IT ops" },
    },
    {
      value: 10,
      suffix: "",
      label: { es: "Certificaciones", en: "Certifications" },
    },
  ],
  education: {
    degree: {
      es: "Bachiller en Ingeniería de Sistemas",
      en: "Bachelor in Systems Engineering",
    },
    institution: "Universidad César Vallejo",
    campus: "Trujillo, La Libertad",
    secondary: "I.E.P. Gran Mariscal Luis José de Orbegoso · Santa, Áncash",
  },
  languages: [
    {
      name: { es: "Español", en: "Spanish" },
      level: { es: "Nativo", en: "Native" },
    },
    {
      name: { es: "Inglés", en: "English" },
      level: { es: "Básico", en: "Basic" },
    },
  ],
} as const;

export const PERU_CITIES: PeruCityMeta[] = [
  {
    id: "lima",
    city: "Lima",
    region: "San Miguel / Pueblo Libre",
    lat: -12.0464,
    lng: -77.0428,
    tag: { es: "PUCP · Base actual", en: "PUCP · Current base" },
  },
  {
    id: "trujillo",
    city: "Trujillo",
    region: "La Libertad",
    lat: -8.1116,
    lng: -79.0287,
    tag: { es: "UCV · Red de Salud", en: "UCV · Public Health" },
  },
  {
    id: "chimbote",
    city: "Chimbote / Santa",
    region: "Áncash",
    lat: -9.0745,
    lng: -78.5936,
    tag: { es: "ONPE · Muni. Santa", en: "ONPE · Santa Gov" },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "backend",
    label: { es: "Backend y APIs", en: "Backend & APIs" },
    items: [
      { name: "C# / ASP.NET Core", usedIn: "Mesa de Ayuda IA · N-Tier" },
      { name: "ASP.NET Core Identity", usedIn: "Municipalidad de Santa" },
      { name: "Python / FastAPI", usedIn: "Tesis E-commerce ML" },
      { name: "Django / DRF", usedIn: "Red de Salud Trujillo" },
      { name: "Node.js / Express 5", usedIn: "SPAMariel Full Stack" },
      { name: "API REST & JWT", usedIn: "FastAPI · Express · .NET" },
    ],
  },
  {
    id: "frontend",
    label: { es: "Frontend", en: "Frontend" },
    items: [
      { name: "React 19", usedIn: "Tesis ML · SPAMariel" },
      { name: "Next.js", usedIn: "Sánchez Tech Store · Portafolio" },
      { name: "TypeScript", usedIn: "E-commerce ML · Next.js" },
      { name: "Vue & Vite", usedIn: "DRF + Vue · SPAMariel" },
      { name: "Tailwind CSS 4", usedIn: "SPAMariel · UI Systems" },
      { name: "Material UI & Bootstrap", usedIn: "SPAMariel · Mesa de Ayuda" },
    ],
  },
  {
    id: "data",
    label: { es: "Datos, IA y Arquitectura", en: "Data, AI & Architecture" },
    items: [
      { name: "SQL Server & Azure SQL", usedIn: "Red de Salud · Muni. Santa" },
      { name: "PostgreSQL & SQLAlchemy", usedIn: "Tesis E-commerce ML" },
      { name: "MongoDB & Mongoose", usedIn: "SPAMariel NoSQL" },
      { name: "LightGBM (ML)", usedIn: "Detección de fraudes" },
      { name: "OpenAI API", usedIn: "Asistente Mesa de Ayuda" },
      { name: "N-Tier · Repository · UoW", usedIn: "ASP.NET Core · Clean Arch" },
    ],
  },
  {
    id: "devops",
    label: { es: "DevOps, QA y Soporte TI", en: "DevOps, Agile & IT Ops" },
    items: [
      { name: "Docker", usedIn: "Django · FastAPI + PostgreSQL" },
      { name: "Git & GitHub", usedIn: "Repositorios Checho2200" },
      { name: "Render & SmarterASP.NET", usedIn: "Despliegues demostración" },
      { name: "Cloudinary", usedIn: "Evidencias Red de Salud" },
      { name: "Scrum & ITIL V5", usedIn: "Gestión de servicios TI" },
      { name: "SentinelOne · Macrium", usedIn: "Operación DTI PUCP" },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "ecommerce-ml",
    slug: "ecommerce-ml",
    title: {
      es: "Tienda en línea con detección de fraude",
      en: "E-commerce with ML Fraud Detection",
    },
    context: {
      es: "Proyecto de tesis · Sánchez Tech Store",
      en: "Thesis project · Sánchez Tech Store",
    },
    category: "ml",
    year: "2026",
    imagePath: "/images/projects/ecommerce-ml.svg",
    repoUrl: "https://github.com/Checho2200/ecommerce-ml",
    stack: [
      "Python",
      "FastAPI",
      "React",
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "SQLAlchemy",
      "LightGBM",
      "JWT",
      "Docker",
    ],
    summary: {
      es: "Desarrollé una tienda de hardware que evalúa el riesgo de fraude en tiempo real antes de confirmar cada pedido.",
      en: "Hardware e-commerce platform evaluating every checkout transaction in real time with a LightGBM fraud classifier prior to order confirmation.",
    },
    architectureNote: {
      es: "Integré el modelo con FastAPI y conecté el catálogo en Next.js con PostgreSQL. La demo permite explorar cómo cambian las alertas.",
      en: "Decoupled FastAPI REST backend backed by PostgreSQL (SQLAlchemy), JWT auth, typed Next.js/React storefront, and full Docker orchestration.",
    },
    highlights: {
      es: [
        "Catálogo completo con búsqueda, categorías, carrito de compras, checkout y gestión de pedidos.",
        "Backend y API REST en Python + FastAPI con SQLAlchemy sobre PostgreSQL y autenticación JWT.",
        "Integración de modelo LightGBM entrenado para puntuar transacciones potencialmente fraudulentas.",
        "Entorno reproducible con Docker y desarrollo asistido con Claude mediante prompt engineering.",
      ],
      en: [
        "Full catalog with search, category filtering, shopping cart, checkout flow, and order management.",
        "FastAPI REST API with SQLAlchemy persistence on PostgreSQL and JSON Web Token authentication.",
        "Integrated LightGBM inference service scoring checkout transactions for fraud probability.",
        "Containerized services with Docker and AI-assisted development workflow.",
      ],
    },
    metrics: [
      { label: { es: "Motor ML", en: "ML Engine" }, value: "LightGBM" },
      { label: { es: "Persistencia", en: "Database" }, value: "PostgreSQL" },
      { label: { es: "Infraestructura", en: "Runtime" }, value: "Docker" },
    ],
    codeSnippet: {
      filename: "app/services/fraud_scorer.py",
      lang: "python",
      caption: {
        es: "Inferencia de riesgo en checkout con FastAPI + LightGBM",
        en: "Checkout risk scoring pipeline with FastAPI + LightGBM",
      },
      code: `from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import numpy as np

router = APIRouter(prefix="/checkout", tags=["checkout"])

@router.post("/evaluate")
def evaluate_order(payload: CheckoutInput, db: Session = Depends(get_db)):
    features = np.array([[
        payload.amount_total,
        payload.items_count,
        payload.hour_utc,
        payload.account_age_days,
        int(payload.shipping_differs),
    ]])
    fraud_prob = float(lgbm_model.predict_proba(features)[0][1])

    if fraud_prob >= 0.72:
        return {"status": "flagged", "risk_score": round(fraud_prob, 4)}

    order = create_order_record(db, payload, risk_score=fraud_prob)
    return {"status": "approved", "order_id": order.id, "risk_score": round(fraud_prob, 4)}`,
    },
  },
  {
    id: "mesa-ayuda-ia",
    slug: "mesa-ayuda-ia",
    title: {
      es: "Mesa de ayuda con asistente de IA",
      en: "IT Helpdesk with AI Assistant",
    },
    context: {
      es: "Prácticas Preprofesionales · Municipalidad Distrital de Santa",
      en: "Internship · Municipalidad Distrital de Santa",
    },
    category: "dotnet",
    year: "2025",
    imagePath: "/images/projects/mesa-ayuda-ia.svg",
    stack: [
      "C#",
      "ASP.NET Core",
      "SQL Server",
      "Azure SQL",
      "ASP.NET Core Identity",
      "OpenAI API",
      "Bootstrap",
      "Scrum",
    ],
    summary: {
      es: "Centralicé las incidencias de TI de la municipalidad e integré un asistente que responde consultas frecuentes y sugiere un primer diagnóstico.",
      en: "Web helpdesk system centralizing municipal IT tickets and troubleshooting, paired with an OpenAI-powered conversational triage assistant.",
    },
    architectureNote: {
      es: "Arquitectura monolítica en capas (N-Tier) aplicando los patrones Repository y Unit of Work, ASP.NET Core Identity y despliegue en SmarterASP.NET con Azure SQL Database.",
      en: "Layered N-Tier architecture using Repository and Unit of Work patterns, ASP.NET Core Identity, and SmarterASP.NET deployment on Azure SQL Database.",
    },
    highlights: {
      es: [
        "Diseñado bajo arquitectura N-Tier separando presentación, lógica de negocio y acceso a datos.",
        "Implementación de Repository Pattern y Unit of Work para transacciones consistentes en SQL Server.",
        "Gestión de roles y usuarios con ASP.NET Core Identity.",
        "Asistente conversacional con OpenAI API para resolver preguntas frecuentes y dar primer diagnóstico.",
      ],
      en: [
        "Designed under N-Tier architecture separating presentation, domain services, and data access.",
        "Implemented Repository and Unit of Work patterns over SQL Server / Azure SQL Database.",
        "User and role management built on ASP.NET Core Identity.",
        "Integrated OpenAI API conversational assistant for FAQ deflection and initial triage.",
      ],
    },
    metrics: [
      { label: { es: "Patrones", en: "Patterns" }, value: "N-Tier / UoW" },
      { label: { es: "IA", en: "AI" }, value: "OpenAI API" },
      { label: { es: "Cloud DB", en: "Cloud DB" }, value: "Azure SQL" },
    ],
    codeSnippet: {
      filename: "Application/Services/TicketService.cs",
      lang: "csharp",
      caption: {
        es: "Orquestación con Unit of Work y Repository en ASP.NET Core",
        en: "Unit of Work & Repository orchestration in ASP.NET Core",
      },
      code: `public sealed class TicketService(IUnitOfWork unitOfWork, IAssistantClient ai)
{
    public async Task<TicketDto> CreateWithTriageAsync(CreateTicketRequest request, CancellationToken ct)
    {
        var suggestion = await ai.SuggestFirstStepAsync(request.Title, request.Description, ct);
        var ticket = Ticket.Create(request.RequesterId, request.Title, request.Description, suggestion);

        await unitOfWork.Tickets.AddAsync(ticket, ct);
        await unitOfWork.SaveChangesAsync(ct);

        return TicketDto.FromEntity(ticket);
    }
}`,
    },
  },
  {
    id: "incidencias-red-salud",
    slug: "incidencias-red-salud",
    title: {
      es: "Incidencias y órdenes de servicio",
      en: "Incident & Service Order Management",
    },
    context: {
      es: "Prácticas Preprofesionales · Red de Salud Trujillo",
      en: "Internship · Red de Salud Trujillo",
    },
    category: "python",
    year: "2025",
    imagePath: "/images/projects/incidencias-red-salud.svg",
    stack: [
      "Python",
      "Django",
      "SQL Server",
      "HTML",
      "CSS",
      "JavaScript",
      "Cloudinary",
      "Docker",
      "Render",
    ],
    summary: {
      es: "Vinculé las incidencias de soporte con el inventario de la Red de Salud de Trujillo para rastrear cada caso por el código patrimonial del equipo.",
      en: "Web incident and service-order module integrated directly with institutional asset and inventory records.",
    },
    architectureNote: {
      es: "Backend en Django conectado a SQL Server institucional, generación automatizada de reportes PDF, alertas SMTP, adjuntos en Cloudinary y despliegue dockerizado en Render.",
      en: "Django backend connected to institutional SQL Server, automated PDF report generation, SMTP email alerts, Cloudinary file storage, and Docker deploy on Render.",
    },
    highlights: {
      es: [
        "Trazabilidad de incidencias vinculada a códigos patrimoniales y equipos en SQL Server.",
        "Generación de órdenes de servicio en formato PDF y notificaciones automáticas por correo (SMTP).",
        "Gestión de evidencias y adjuntos en la nube mediante Cloudinary.",
        "Entorno dockerizado y despliegue demostrativo en Render.",
      ],
      en: [
        "Incident traceability linked directly to asset codes in institutional SQL Server.",
        "Automated PDF service-order export and SMTP email notifications.",
        "Cloud attachment and evidence handling through Cloudinary.",
        "Containerized runtime with Docker and live demo deployment on Render.",
      ],
    },
    metrics: [
      { label: { es: "Framework", en: "Framework" }, value: "Django" },
      { label: { es: "Base", en: "Database" }, value: "SQL Server" },
      { label: { es: "Salidas", en: "Outputs" }, value: "PDF + SMTP" },
    ],
    codeSnippet: {
      filename: "orders/services/dispatch.py",
      lang: "python",
      caption: {
        es: "Emisión de orden de servicio PDF + notificación SMTP",
        en: "Service order PDF generation & SMTP dispatch",
      },
      code: `def close_service_order(order_id: int, technician_notes: str, attachment) -> ServiceOrder:
    order = ServiceOrder.objects.select_related("asset").get(pk=order_id)
    if attachment:
        upload = cloudinary.uploader.upload(attachment, folder="red-salud/orders")
        order.evidence_url = upload["secure_url"]

    order.resolution_notes = technician_notes
    order.status = ServiceOrder.Status.RESOLVED
    order.save(update_fields=["evidence_url", "resolution_notes", "status"])

    pdf_bytes = render_order_pdf(order)
    send_resolution_email(recipient=order.requester_email, pdf_attachment=pdf_bytes)
    return order`,
    },
  },
  {
    id: "spamariel",
    slug: "spamariel",
    title: {
      es: "SPAMariel · Plataforma web",
      en: "SPAMariel – Full Stack Web Platform",
    },
    context: {
      es: "Proyecto de software · Stack MERN moderno",
      en: "Software project · Modern MERN stack",
    },
    category: "fullstack",
    year: "2026",
    imagePath: "/images/projects/spamariel.svg",
    repoUrl: "https://github.com/Checho2200/SPAMariel",
    stack: [
      "JavaScript",
      "React 19",
      "Vite",
      "Node.js",
      "Express 5",
      "MongoDB",
      "Mongoose",
      "Tailwind CSS 4",
      "Material UI",
    ],
    summary: {
      es: "Desarrollé una plataforma web con inicio de sesión, formularios validados y notificaciones. Las rutas protegidas restringen el acceso a usuarios autenticados.",
      en: "Decoupled full-stack web application featuring MongoDB persistence, authenticated API routes, notifications, and responsive React 19 UI.",
    },
    architectureNote: {
      es: "Separación clara entre cliente (React 19 + Vite + Tailwind CSS 4 + Material UI) y servidor API (Node.js + Express 5 + Mongoose) con protección de solicitudes.",
      en: "Clean separation between client (React 19 + Vite + Tailwind CSS 4 + Material UI) and API server (Node.js + Express 5 + Mongoose) with request protection.",
    },
    highlights: {
      es: [
        "Arquitectura cliente-servidor separada con React 19 + Vite y API en Node.js + Express 5.",
        "Modelado y persistencia de documentos en MongoDB mediante Mongoose.",
        "Navegación estructurada, formularios validados, notificaciones y rutas protegidas.",
      ],
      en: [
        "Decoupled client-server architecture built with React 19 + Vite and Node.js + Express 5.",
        "Document modeling and persistence in MongoDB via Mongoose.",
        "Structured navigation, validated forms, notifications, and request-level auth protection.",
      ],
    },
    metrics: [
      { label: { es: "Frontend", en: "Frontend" }, value: "React 19" },
      { label: { es: "Backend", en: "Backend" }, value: "Express 5" },
      { label: { es: "Datos", en: "Data" }, value: "MongoDB" },
    ],
    codeSnippet: {
      filename: "server/src/middleware/authGuard.ts",
      lang: "typescript",
      caption: {
        es: "Protección de solicitudes y validación en Express 5",
        en: "Request guard & token verification in Express 5",
      },
      code: `export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing bearer token" });
  }

  const token = header.slice(7);
  req.user = verifySessionToken(token);
  return next();
}`,
    },
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "pucp",
    cityId: "lima",
    shortOrg: "PUCP · DTI",
    role: {
      es: "Practicante profesional de TI · DTI",
      en: "Professional Intern – IT Directorate (DTI)",
    },
    organization: "Pontificia Universidad Católica del Perú (PUCP)",
    location: "San Miguel, Lima, Perú",
    period: {
      es: "Septiembre 2026 – Actualidad",
      en: "September 2026 – Present",
    },
    shortPeriod: { es: "Sep 2026 – Actual", en: "Sep 2026 – Now" },
    type: { es: "Actual", en: "Current" },
    highlights: {
      es: [
        "Resuelvo incidencias de hardware, software y red. Derivo los casos que requieren soporte especializado.",
        "Realizo mantenimiento de equipos y despliego imágenes del sistema con Macrium Reflect.",
        "Configuro equipos en el dominio institucional e instalo software especializado y herramientas de seguridad.",
        "Registro activos de TI y gestiono el préstamo de equipos móviles en la biblioteca.",
      ],
      en: [
        "Resolve first-level hardware, software, OS, and network connectivity incidents, escalating specialized issues cleanly.",
        "Perform preventive/corrective maintenance on laptops and workstations, deploying standardized images with Macrium Reflect across HP, Lenovo, and Dell fleets.",
        "Join workstations to institutional domain and deploy specialized software (AutoCAD, Revit, SPSS) plus security agents (SentinelOne, Ivanti Neurons).",
        "Manage technology asset traceability and institutional mobile device lending (CIA – Library).",
      ],
    },
    tools: ["Macrium Reflect", "SentinelOne", "Ivanti Neurons", "Active Directory", "Gestión de activos"],
  },
  {
    id: "onpe",
    cityId: "chimbote",
    shortOrg: "ODPE Santa · ONPE",
    role: {
      es: "Operador del centro de cómputo",
      en: "Computing Center Operator",
    },
    organization: "ODPE Santa – ONPE",
    location: "Nuevo Chimbote, Áncash, Perú",
    period: {
      es: "Marzo 2026 – Junio 2026",
      en: "March 2026 – June 2026",
    },
    shortPeriod: { es: "Mar – Jun 2026", en: "Mar – Jun 2026" },
    type: { es: "Proceso Electoral", en: "Electoral Ops" },
    highlights: {
      es: [
        "Procesé actas en el sistema de cómputo de las elecciones generales y la segunda vuelta presidencial de 2026.",
        "Participé en pruebas y simulacros del sistema y reporté las incidencias detectadas.",
        "Verifiqué los registros y apliqué los protocolos de confidencialidad de los datos.",
      ],
      en: [
        "Processed electoral tally sheets in the official computing system during Peru's 2026 General Elections and Presidential Runoff under strict security protocols.",
        "Executed internal system stress drills and simulations, logging and escalating incidents to guarantee uptime.",
        "Recorded operational data enforcing strict integrity, accuracy, and confidentiality.",
      ],
    },
    tools: ["Seguridad de Datos", "Simulacros QA", "Cómputo Electoral", "Operación Crítica"],
  },
  {
    id: "red-salud",
    cityId: "trujillo",
    shortOrg: "Red de Salud Trujillo",
    role: {
      es: "Practicante preprofesional de soporte TI y desarrollo web",
      en: "IT Support & Web Development Intern",
    },
    organization: "Red de Salud Trujillo – UTES N.° 06",
    location: "Trujillo, La Libertad, Perú",
    period: {
      es: "Septiembre 2025 – Diciembre 2025",
      en: "September 2025 – December 2025",
    },
    shortPeriod: { es: "Sep – Dic 2025", en: "Sep – Dec 2025" },
    type: { es: "Salud Pública", en: "Public Health" },
    highlights: {
      es: [
        "Atendí consultas de primer nivel y estandaricé estaciones de trabajo con Acronis y Ventoy.",
        "Usé SQL para consultar códigos patrimoniales, fechas de asignación y áreas responsables en el inventario institucional.",
        "Registré movimientos de equipos y verifiqué la conectividad de la red local.",
      ],
      en: [
        "Provided first-level technical support and standardized workstation builds with Acronis and Ventoy.",
        "Authored SQL queries against the institutional inventory database to trace asset codes, assignment dates, and responsible departments.",
        "Managed equipment movement tracking and verified LAN, TCP/IP, and network connectivity.",
      ],
    },
    tools: ["SQL Server", "Django", "Acronis", "Ventoy", "LAN / TCP-IP"],
  },
  {
    id: "muni-santa",
    cityId: "chimbote",
    shortOrg: "Municipalidad de Santa",
    role: {
      es: "Practicante preprofesional de soporte TI y desarrollo web",
      en: "IT Support & Web Development Intern",
    },
    organization: "Municipalidad Distrital de Santa",
    location: "Santa, Áncash, Perú",
    period: {
      es: "Abril 2025 – Julio 2025",
      en: "April 2025 – July 2025",
    },
    shortPeriod: { es: "Abr – Jul 2025", en: "Apr – Jul 2025" },
    type: { es: "Gobierno Local", en: "Local Gov" },
    highlights: {
      es: [
        "Diagnostiqué y resolví fallas de equipos, programas y periféricos en las oficinas municipales.",
        "Realicé mantenimiento a computadoras e impresoras Epson e instalé Windows y Microsoft Office.",
      ],
      en: [
        "Resolved IT support incidents across municipal offices covering hardware, software, OS, and peripherals.",
        "Performed preventive/corrective maintenance for PCs and Epson printers alongside Windows and Office provisioning.",
      ],
    },
    tools: ["C# / ASP.NET Core", "Diagnóstico TI", "Windows", "Redes"],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "clean-arch-csharp",
    title: { es: "Arquitectura Limpia en C#", en: "Clean Architecture in C#" },
    issuer: "Formación especializada",
    date: { es: "En curso", en: "In progress" },
    category: "backend",
  },
  {
    id: "itil-v5",
    title: { es: "Gestión de Servicios de TI con ITIL V5", en: "IT Service Management with ITIL V5" },
    issuer: "CETI",
    date: { es: "Noviembre 2026", en: "November 2026" },
    category: "ai-ops",
  },
  {
    id: "master-sql",
    title: { es: "Master SQL: De cero a experto en Bases de Datos", en: "Master SQL: Zero to Database Expert" },
    issuer: "Udemy",
    date: { es: "Agosto 2026", en: "August 2026" },
    category: "backend",
  },
  {
    id: "drf-vue",
    title: { es: "Fullstack con Django REST Framework y Vue", en: "Fullstack with Django REST Framework & Vue" },
    issuer: "Udemy",
    date: { es: "Junio 2026", en: "June 2026" },
    category: "backend",
  },
  {
    id: "ofimatica",
    title: { es: "Ofimática Profesional", en: "Professional Office Suite" },
    issuer: "Escuela Académica Profesional Villagaray",
    date: { es: "Marzo 2026", en: "March 2026" },
    category: "ai-ops",
  },
  {
    id: "cisco-cyber",
    title: { es: "Introduction to Cybersecurity", en: "Introduction to Cybersecurity" },
    issuer: "Cisco Networking Academy",
    date: { es: "Enero 2026", en: "January 2026" },
    category: "ai-ops",
  },
  {
    id: "django-react-python",
    title: { es: "Django, React, Python", en: "Django, React, Python" },
    issuer: "Udemy",
    date: { es: "Diciembre 2025", en: "December 2025" },
    category: "backend",
  },
  {
    id: "git-github-alura",
    title: { es: "Git y GitHub: repositorio, commit y versiones", en: "Git & GitHub: Repositories & Versioning" },
    issuer: "Alura Latam",
    date: { es: "Noviembre 2025", en: "November 2025" },
    category: "frontend",
  },
  {
    id: "ia-gen-alura",
    title: { es: "Formación IA Generativa (ONE)", en: "Generative AI Program (ONE)" },
    issuer: "Alura Latam",
    date: { es: "Octubre 2025", en: "October 2025" },
    category: "ai-ops",
  },
  {
    id: "frontend-udemy",
    title: { es: "Desarrollo Web – Front End Developer", en: "Web Development – Front End Developer" },
    issuer: "Udemy",
    date: { es: "Agosto 2025", en: "August 2025" },
    category: "frontend",
  },
];
