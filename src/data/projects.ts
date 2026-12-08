export type Project = {
  name: string;
  slug: string;
  order: number;
  subtitle: string;
  description: string;
  images: string[];
  /** Miniatura horizontal (16:9) para la tarjeta en la portada; si falta, se usa images[0] */
  thumb?: string;
  /** Miniatura vertical (4:5) para la portada en el móvil; si falta, se recorta images[0] */
  thumbMobile?: string;
  cardArt?: { wide: string; mobile: string };
  tech: { primary: string[]; tools?: string[] };
  metrics?: { label: string; value: string }[];
  links?: { demo?: string; repo?: string; docs?: string };
  role: string;
  dateStart: string;
  /** Textos en español; los campos de arriba son la versión en inglés */
  es?: { subtitle: string; description: string; role?: string; metrics?: { label: string; value: string }[] };
  /** Fuera de la portada y del recorrido "siguiente proyecto"; su página sigue accesible */
  hidden?: boolean;
};

/** El proyecto con sus textos en el idioma pedido */
export const localize = (p: Project, lang: string): Project => (lang === "es" && p.es ? { ...p, ...p.es } : p);

/** Proyectos de la portada, por prioridad */
export const featured = () => projects.filter((p) => !p.hidden).sort((a, b) => b.order - a.order);

export const projects: Project[] = [
  {
    name: "Ramas",
    slug: "ramas",
    order: 101,
    subtitle: "Test a savings plan before moving your money",
    description: "Describe a savings goal, compare how different rules would have behaved against six months of exchange-rate data, and review proposed moves in a separate approval flow. The demo runs with a sample account.",
    es: {
      subtitle: "Prueba un plan de ahorro antes de mover tu plata",
      description: "Describe una meta de ahorro y compara cómo se habrían comportado distintas reglas con seis meses de cotizaciones. Después puedes revisar las propuestas de movimiento en un flujo de aprobación separado. La demo usa una cuenta de ejemplo.",
      role: "Desarrollador full stack · equipo",
      metrics: [{ label: "Historial simulado", value: "6 meses" }, { label: "Hackathon 30X", value: "2.ª edición" }],
    },
    images: ["/projects/ramas/cover.webp", "/projects/ramas/welcome.webp"],
    cardArt: {
      wide: "/projects/ramas/card-wide.webp",
      mobile: "/projects/ramas/card-mobile.webp",
    },
    tech: {
      primary: ["Flutter", "FastAPI", "Supabase"],
      tools: ["Riverpod", "Belo", "Model Context Protocol"],
    },
    metrics: [{ label: "Simulation window", value: "6 months" }, { label: "30X Hackathon", value: "2nd edition" }],
    links: { demo: "https://ramas-drab.vercel.app/", repo: "https://github.com/nefux/ramas" },
    role: "Full-stack developer · team project",
    dateStart: "2026",
  },
  {
    name: "Pernil",
    slug: "pernil",
    order: 102,
    subtitle: "Shared pots for group expenses on Solana Devnet",
    description: "Create a shared pot, send an invite link, and track who has contributed before paying a group expense. Pernil pairs a Flutter app with a Rust vault program on Solana Devnet and offers a local demo with simulated funds.",
    es: {
      subtitle: "Botes compartidos para gastos en grupo sobre Solana Devnet",
      description: "Crea un bote, comparte un enlace de invitación y consulta quién ha aportado antes de pagar un gasto del grupo. Pernil combina una app Flutter con un programa de custodia en Rust sobre Solana Devnet y ofrece una demo local con fondos simulados.",
      role: "Desarrollador full stack · equipo",
      metrics: [{ label: "Dev3pack · Venezuela", value: "5.º lugar" }, { label: "Evaluación inicial por IA", value: "5,6/10" }],
    },
    images: ["/projects/pernil/cover.webp", "/projects/pernil/dashboard.webp"],
    cardArt: {
      wide: "/projects/pernil/card-wide.webp",
      mobile: "/projects/pernil/card-mobile.webp",
    },
    tech: {
      primary: ["Flutter", "Node.js", "Rust", "Solana"],
      tools: ["Express", "PostgreSQL", "Render"],
    },
    metrics: [{ label: "Dev3pack · Venezuela", value: "5th place" }, { label: "Initial AI review", value: "5.6/10" }],
    links: { demo: "https://diagramas-seven.vercel.app/", repo: "https://github.com/williancristoferhernandezb-png/Diagramas" },
    role: "Full-stack developer · team project",
    dateStart: "2026",
  },
  {
    name: "Andolimpio",
    slug: "andolimpio",
    es: {
      subtitle: "¿Cuántos venezolanos viven con menos que tu hogar?",
      description: "Escribes lo que entra a tu casa cada mes y te dice en qué lugar quedas en la distribución del ingreso de Venezuela, con los datos de la ENCOVI 2025 de la UCAB. Cada cifra cita la lámina de la que sale.",
      role: "Creador",
      metrics: [
        {
          label: "Hogares en la fuente",
          value: "11.352"
        },
        {
          label: "Peso de la página",
          value: "~19 KB"
        }
      ]
    },
    order: 104,
    subtitle: "How many Venezuelans live on less than your household?",
    description:
      "Type what your household earns each month and see where it falls in Venezuela's income distribution, built on the ENCOVI 2025 survey (UCAB). The survey only publishes ten decile averages, so I fitted a curve that reproduces them exactly, with every figure cited to its source slide.",
    images: [
      "/projects/andolimpio/hero.webp",
      "/projects/andolimpio/mobile-flow.webp",
      "/projects/andolimpio/result.webp",
      "/projects/andolimpio/chart.webp",
      "/projects/andolimpio/levels.webp"
    ],
    thumb: "/projects/andolimpio/thumb.webp",
    thumbMobile: "/projects/andolimpio/thumb-mobile.webp",
    cardArt: {
      wide: "/projects/andolimpio/card-wide.webp",
      mobile: "/projects/andolimpio/card-mobile.webp",
    },
    tech: {
      primary: ["Astro", "TypeScript", "Data viz"],
      tools: ["SVG", "node:test", "Vercel"],
    },
    metrics: [
      { label: "Households in source", value: "11,352" },
      { label: "Page weight", value: "~19 KB" },
    ],
    links: {
      demo: "https://andolimpio.angelcalderon.dev",
      repo: "https://github.com/Doble-2/andolimpio",
    },
    role: "Creator",
    dateStart: "2026",
  },
  {
    name: "OSINT-D2",
    slug: "osint-d2",
    es: {
      subtitle: "Agente de IA autónomo para investigar identidades",
      description: "Le das un usuario o un email y un agente de IA lo investiga solo: busca en más de 20 plataformas, sigue las pistas que encuentra y entrega un dossier PDF basado en evidencia. Open source, con Docker y la opción de correr la IA en local con Ollama.",
      role: "Creador e ingeniero de seguridad",
      metrics: [
        {
          label: "Tests",
          value: "547"
        },
        {
          label: "Herramientas del agente",
          value: "9"
        }
      ]
    },
    order: 110,
    subtitle: "Autonomous AI agent for identity investigation",
    description:
      "Give it a username or email: an AI agent scans 20+ platforms, finds new leads, pivots on them on its own and delivers an evidence-based profile as a PDF dossier (6 dimensions, 3 of them opt-in because they are sensitive). Open source, Docker-ready, with the AI able to run locally via Ollama.",
    images: [
      "/projects/osint-d2/dashboard-timeline.webp",
      "/projects/osint-d2/dashboard-graph.webp",
      "/projects/osint-d2/dashboard-report.webp",
      "/projects/osint-d2/dossier-demo.webp"
    ],
    thumb: "/projects/osint-d2/thumb.webp",
    thumbMobile: "/projects/osint-d2/thumb-mobile.webp",
    cardArt: {
      wide: "/projects/osint-d2/card-wide.webp",
      mobile: "/projects/osint-d2/card-mobile.webp",
    },
    tech: {
      primary: ["Python", "AI Agents", "Cybersecurity"],
      tools: ["FastAPI", "Typer", "Playwright", "WeasyPrint", "Docker", "Ollama"],
    },
    metrics: [
      { label: "Tests", value: "547" },
      { label: "Agent tools", value: "9" },
    ],
    links: {
      repo: "https://github.com/Doble-2/osint-d2",
      docs: "https://osint-d2.angelcalderon.dev",
    },
    role: "Creator & Security Engineer",
    dateStart: "2026",
  },
  {
    name: "Céflow",
    slug: "ceflow",
    es: {
      subtitle: "Planificación odontológica 3D en el navegador · 5.º lugar en Platanus Hack 26",
      description: "Lo construimos desde cero en las 36 horas de Platanus Hack 26 Caracas, un equipo de cinco con un odontólogo. El especialista carga escaneos intraorales y tomografías y obtiene un borrador de planificación en 3D en el navegador, sin licencias CAD ni GPU dedicada. El paciente recibe un informe interactivo con su modelo 3D.",
      role: "Desarrollador",
      metrics: [
        {
          label: "Platanus Hack 26",
          value: "5.º de 22"
        },
        {
          label: "Tests",
          value: "1.000+"
        }
      ]
    },
    order: 108,
    subtitle: "3D dental planning in the browser · 5th place, Platanus Hack 26",
    description:
      "Built in 36 hours at Platanus Hack 26 Caracas with a team of five, including a dentist. Dentists load intraoral scans (STL, OBJ, PLY) and CBCT scans (DICOM) and get a 3D planning draft in the browser, with no CAD license or dedicated GPU. Patients get an interactive report with their 3D model and an FDI odontogram. 5th of 22 teams and 3rd in technical execution.",
    images: [
      "/projects/ceflow/model-3d.webp",
      "/projects/ceflow/mobile-flow.webp",
      "/projects/ceflow/patient-report.webp",
      "/projects/ceflow/odontogram.webp"
    ],
    thumb: "/projects/ceflow/thumb.webp",
    thumbMobile: "/projects/ceflow/thumb-mobile.webp",
    cardArt: {
      wide: "/projects/ceflow/card-wide.webp",
      mobile: "/projects/ceflow/card-mobile.webp",
    },
    tech: {
      primary: ["React", "Three.js", "AI"],
      tools: ["TypeScript", "Web Workers", "DICOM", "Vercel AI SDK", "Playwright"],
    },
    metrics: [
      { label: "Platanus Hack 26", value: "5th of 22" },
      { label: "Tests", value: "1,000+" },
    ],
    links: {
      demo: "https://ceflow-ph.onrender.com",
      repo: "https://github.com/platanus-hack/platanus-hack-26-ve-team-18",
    },
    role: "Developer",
    dateStart: "2026",
  },
  {
    name: "Eficense Residence",
    slug: "eficense",
    es: {
      subtitle: "Ecosistema de seguridad residencial con IoT e IA",
      description: "Una plataforma de gestión residencial que conecta el hardware de seguridad física con una arquitectura cloud moderna. Automatiza el acceso de visitantes y simplifica los reportes financieros de condominios grandes.",
      role: "Arquitecto de software líder",
      metrics: [
        {
          label: "Unidades",
          value: "150+"
        },
        {
          label: "Sincronización",
          value: "Tiempo real"
        }
      ]
    },
    order: 106,
    subtitle: "IoT & AI Security Ecosystem",
    description:
      "A comprehensive residential management platform bridging physical security hardware with modern cloud architecture. Designed to automate visitor access and streamline complex financial reporting for large-scale condominiums.",
    images: [
      "/projects/eficense/dashboard.webp",
      "/projects/eficense/telegram.webp",
      "/projects/eficense/finances.webp",
      "/projects/eficense/docs.webp"
    ],
    thumb: "/projects/eficense/thumb.webp",
    thumbMobile: "/projects/eficense/thumb-mobile.webp",
    cardArt: {
      wide: "/projects/eficense/card-wide.webp",
      mobile: "/projects/eficense/card-mobile.webp",
    },
    tech: {
      primary: ["Next.js", "Python", "IoT"],
      tools: ["FastAPI", "PostgreSQL", "Redis", "DeepSeek API"],
    },
    metrics: [
      { label: "Units", value: "150+" },
      { label: "Sync", value: "Real-time" },
    ],
    links: {
      demo: "",
    },
    role: "Lead Software Architect",
    dateStart: "2025",
  },
  {
    name: "Studia",
    slug: "studia",
    es: {
      subtitle: "SaaS educativo con IA",
      description: "Un ecosistema de tutoría con IA para colegios. Toma la información de la institución y crea agentes RAG personalizados para cada estudiante, disponibles directamente por WhatsApp.",
      role: "Creador e ingeniero líder"
    },
    order: 20,
    hidden: true,
    subtitle: "AI-Powered EdTech SaaS",
    description:
      "An omnichannel AI tutoring ecosystem designed for schools. It ingests institutional data to create personalized RAG agents for students, accessible directly via WhatsApp.",
    images: [
        "/projects/studia/mobile-flow.webp",
      "/projects/studia/dashboardadmin.webp",
      "/projects/studia/light-dark.webp",
      "/projects/studia/dashboardowner.webp",
      "/projects/studia/chatbot.webp",
      "/projects/studia/quizes.webp",
      "/projects/studia/themes.webp"
    ],
    cardArt: {
      wide: "/projects/studia/card-wide.webp",
      mobile: "/projects/studia/card-mobile.webp",
    },
    tech: {
      primary: ["React Native", "Python", "RAG"],
      tools: ["WhatsApp Cloud API", "Vector DB", "FastAPI", "PostgreSQL"],
    },
    role: "Creator & Lead Engineer",
    dateStart: "2025",
  },
  {
    name: "Scenery",
    slug: "scenery",
    es: {
      subtitle: "Gestor de fondos de pantalla para la terminal",
      description: "Una herramienta de línea de comandos para usuarios avanzados de Linux: gestiona, etiqueta y organiza colecciones grandes de fondos de pantalla. Se integra con gestores de ventanas en mosaico como Hyprland.",
      role: "Mantenedor open source",
      metrics: [
        {
          label: "Tipo",
          value: "Open source"
        },
        {
          label: "Interfaz",
          value: "TUI"
        }
      ]
    },
    order: 98,
    subtitle: "Modern CLI Wallpaper Manager",
    description:
      "A high-performance CLI tool for Linux power users to manage, tag, and organize large wallpaper collections. Built to integrate seamlessly with tiling window managers like Hyprland.",
    images: [
      "/projects/scenery/scenery-terminal.webp",
      "/projects/scenery/scenery-search.webp"
    ],
    cardArt: {
      wide: "/projects/scenery/card-wide.webp",
      mobile: "/projects/scenery/card-mobile.webp",
    },
    tech: {
      primary: ["Python", "Linux"],
      tools: ["Typer", "Rich", "Pillow", "GitHub Actions"],
    },
    metrics: [
      { label: "Type", value: "Open source" },
      { label: "UX", value: "TUI" },
    ],
    links: {
      repo: "https://github.com/Doble-2/scenery-wallpapers",
    },
    role: "Open Source Maintainer",
    dateStart: "2026",
  },
  {
    name: "Born AI",
    slug: "born-ai",
    es: {
      subtitle: "Genética predictiva con LLMs (Next.js + OpenAI)",
      description: "Un concepto de app web que usa LLMs para generar resúmenes explicativos de predicción a partir de datos estructurados. Ganó el segundo lugar en una competencia de programación.",
      role: "Líder de desarrollo",
      metrics: [
        {
          label: "Premio",
          value: "2.º lugar"
        }
      ]
    },
    order: 61,
    subtitle: "Predictive genetics with LLMs (Next.js + OpenAI)",
    description:
      "A web app concept that uses LLMs to generate explanatory prediction summaries from structured inputs. Earned 2nd Place Winner in a coding competition.",
    images: [
      "/projects/born-ai/home.webp",
      "/projects/born-ai/form.webp",
      "/projects/born-ai/result.webp"
    ],
    cardArt: {
      wide: "/projects/born-ai/card-wide.webp",
      mobile: "/projects/born-ai/card-mobile.webp",
    },
    tech: {
      primary: ["Next.js", "OpenAI", "TailwindCSS"],
      tools: ["React"],
    },
    metrics: [{ label: "Award", value: "2nd Place Winner" }],
    links: {
      demo: "https://born-ai.vercel.app/",
      repo: "https://github.com/Doble-2/herencia",
    },
    role: "Dev Lead",
    dateStart: "2024",
  },
  {
    name: "Appod",
    slug: "appod",
    es: {
      subtitle: "La foto astronómica del día de la NASA, rediseñada alrededor de la fotografía",
      description: "Mi primera app propia, y la que más he pulido. Explora la Astronomy Picture of the Day de la NASA: un calendario donde cada día muestra su foto, un archivo de 30 años, favoritos y vistas a pantalla completa que siguen tu dedo. Funciona sin conexión.",
      role: "Creador",
      metrics: [
        {
          label: "Datos de imagen",
          value: "−98 %"
        },
        {
          label: "Plataformas",
          value: "Web · Android"
        }
      ]
    },
    order: 103,
    subtitle: "NASA's picture of the day, redesigned around the photograph",
    description:
      "A Flutter app for web and Android to explore NASA's Astronomy Picture of the Day. Redesigned in 2026 around the photograph: a calendar where every day shows its picture, an endless archive spanning 30 years, favorites and full-screen views that follow your finger. It reads NASA's real archive, downloads 98% less image data than before and keeps every day it has seen, so it also works offline.",
    images: [
      "/projects/appod/home-2026.webp",
      "/projects/appod/evolution.webp",
      "/projects/appod/mobile-flow-2026.webp",
      "/projects/appod/archive-2026.webp"
    ],
    thumbMobile: "/projects/appod/thumb-mobile.webp",
    cardArt: {
      wide: "/projects/appod/card-wide.webp",
      mobile: "/projects/appod/card-mobile.webp",
    },
    tech: {
      primary: ["Flutter", "Dart"],
      tools: ["Firebase", "Vercel", "Python"],
    },
    metrics: [
      { label: "Image data", value: "−98%" },
      { label: "Platforms", value: "Web · Android" },
    ],
    links: {
      demo: "https://appod.angelcalderon.dev/",
      repo: "https://github.com/Doble-2/Appod-AstronomyPictureOfDay",
    },
    role: "Creator",
    dateStart: "2022",
  },
  {
    name: "Onbox",
    slug: "onbox",
    es: {
      subtitle: "Hackatón de 48 h: adopción de mascotas en dos modalidades",
      description: "Hecho en un hackatón de dos días: una web de adopción de mascotas con dos flujos de adopción, en React + Vite.",
      role: "Desarrollador frontend",
      metrics: [
        {
          label: "Tiempo",
          value: "2 días"
        }
      ]
    },
    order: 10,
    hidden: true,
    subtitle: "48h hackathon: two-mode adoption system",
    description:
      "Built during a 2-day hackathon. Shipped a pet adoption web app featuring two adoption flows using React + Vite.",
    images: [
      "/projects/onbox/home.webp",
      "/projects/onbox/adopt.webp"
    ],
    cardArt: {
      wide: "/projects/onbox/card-wide.webp",
      mobile: "/projects/onbox/card-mobile.webp",
    },
    tech: {
      primary: ["React", "Vite"],
      tools: ["Frontend"],
    },
    metrics: [{ label: "Time", value: "2 days" }],
    links: {
      demo: "https://onbox.angelcalderon.dev",
      repo: "https://github.com/raishid/codicon-project",
    },
    role: "Frontend Developer",
    dateStart: "2023",
  },
  {
    name: "Dona tu Vuelto",
    slug: "dona-tu-vuelto",
    es: {
      subtitle: "Redondea tu pedido de delivery y dona el vuelto a una ONG",
      description:
        "Construido en 24 horas durante la primera edición de Yummy Codicon. Un flujo de checkout en React que redondea el monto a pagar al entero superior más cercano y destina la diferencia a la ONG elegida por el usuario.",
      role: "Desarrollador frontend · equipo",
      metrics: [
        { label: "Yummy Codicon", value: "24 h" },
        { label: "Flujo", value: "Redondeo → ONG" },
      ],
    },
    order: 45,
    subtitle: "Round up delivery checkout and donate the change to an NGO",
    description:
      "Built in 24 hours at the first Yummy Codicon hackathon. A React checkout flow that rounds the order total up to the nearest dollar and lets users send the spare change directly to a chosen NGO.",
    images: [
      "/projects/dona-tu-vuelto/cover.webp",
      "/projects/dona-tu-vuelto/cart.webp",
      "/projects/dona-tu-vuelto/combos.webp",
      "/projects/dona-tu-vuelto/finish.webp",
    ],
    cardArt: {
      wide: "/projects/dona-tu-vuelto/card-wide.webp",
      mobile: "/projects/dona-tu-vuelto/card-mobile.webp",
    },
    tech: {
      primary: ["React", "TypeScript"],
      tools: ["Frontend"],
    },
    metrics: [
      { label: "Yummy Codicon", value: "24h" },
      { label: "Flow", value: "Round up → NGO" },
    ],
    links: {
      demo: "https://akrista.github.io/codicon-05-front/combo",
      repo: "https://github.com/Akrista/codicon-05-front",
    },
    role: "Frontend Developer · team",
    dateStart: "2023",
  },
];

export type TeamMember = { name: string; github?: string };

export const PROJECT_TOPICS = {
  ai: ["Inteligencia artificial", "Artificial intelligence"],
  security: ["Seguridad", "Security"],
  health: ["Salud", "Health"],
  data: ["Datos y visualización", "Data and visualization"],
  finance: ["Finanzas", "Finance"],
  science: ["Ciencia", "Science"],
  education: ["Educación", "Education"],
  tools: ["Herramientas", "Tools"],
  adoption: ["Adopción de mascotas", "Pet adoption"],
} as const;

export type Topic = keyof typeof PROJECT_TOPICS;

export type ProjectCatalogMeta = {
  topics: Topic[];
  event?: { organizer: string; edition: string; editionEn?: string };
  languages: string[];
  team: TeamMember[];
  keywords: string[];
};

const ANGEL: TeamMember = { name: "Ángel Calderón", github: "Doble-2" };
const RAMAS_PERNIL_TEAM: TeamMember[] = [
  ANGEL,
  { name: "Jesús Escobar", github: "TheYisusMano" },
  { name: "Willian Hernández", github: "williancristoferhernandezb-png" },
  { name: "Nelson Uzcategui", github: "nefux" },
  { name: "David Pérez", github: "davidapd19" },
];
const CEFLOW_TEAM: TeamMember[] = [
  ANGEL,
  { name: "Luis Aníbal Olivares", github: "anibaldbxd" },
  { name: "Vicente Herrera", github: "vicenteluquez271-dev" },
  { name: "Marcelo León", github: "marcebollin" },
  { name: "Ariana Torres", github: "arianactorres" },
];
const DONA_TU_VUELTO_TEAM: TeamMember[] = [
  ANGEL,
  { name: "Jorge Thomas", github: "akrista" },
  { name: "Darwin Lozada", github: "DarwinLozada" },
  { name: "Alexis Fraudita", github: "alefram" },
  { name: "Jorge Alfonzo", github: "gorritocodes" },
];

export const PROJECT_CATALOG_META: Record<string, ProjectCatalogMeta> = {
  "osint-d2": {
    topics: ["ai", "security"],
    languages: ["Python"],
    team: [ANGEL],
    keywords: [
      "CLI", "TUI", "Web", "Dashboard", "DeepSeek", "OpenAI", "Ollama", "Local LLM",
      "PDF", "HIBP", "Gravatar", "PGP", "SSRF", "BM25", "OCEAN", "Obsidian", "JSON",
      "PNG", "HTML", "MIT", "Open Source", "Agente autónomo", "Autonomous agent",
      "Ciberseguridad", "Cybersecurity", "Identidad", "Identity", "OSINT", "Torvalds",
      "Solo", "Individual",
    ],
  },
  ceflow: {
    topics: ["health", "ai"],
    event: { organizer: "Platanus", edition: "Platanus Hack 26 · Caracas ft. Yummy" },
    languages: ["TypeScript", "JavaScript"],
    team: CEFLOW_TEAM,
    keywords: [
      "3D", "Dental", "Odontología", "Odontólogo", "Dentist", "Odontograma", "Odontogram",
      "FDI", "STL", "OBJ", "PLY", "CBCT", "DICOM", "BVH", "ICP", "Web Workers",
      "Vercel AI SDK", "Playwright", "Platanus", "Platanus Hack 26", "Yummy", "Caracas",
      "5.º lugar", "5th place", "Top 23%", "Equipo", "Team", "Hackatón", "Hackathon",
      "Salud", "Health", "MedTech", "platanus-hack-26-ve-team-18",
    ],
  },
  eficense: {
    topics: ["security", "finance"],
    languages: ["Python"],
    team: [ANGEL],
    keywords: [
      "IoT", "Condominio", "Condominium", "Hardware", "Cámaras", "Cameras", "Hikvision",
      "Telegram", "Bot", "QR", "DeepSeek", "DeepSeek API", "WebSockets", "FastAPI",
      "PostgreSQL", "Redis", "Next.js", "Python", "Seguridad", "Security", "Finanzas",
      "Finance", "México", "Efisence", "Efisencehome", "ESP32", "Visitas", "Visitors",
      "Solo", "Individual", "Lead",
    ],
  },
  andolimpio: {
    topics: ["data", "finance"],
    languages: ["TypeScript"],
    team: [ANGEL],
    keywords: [
      "ENCOVI", "ENCOVI 2025", "UCAB", "Venezuela", "Ingreso", "Income", "Deciles",
      "Economía", "Economy", "Datos cívicos", "Civic data", "Visualización", "Data viz",
      "SVG", "node:test", "Vercel", "Astro", "TypeScript", "Estadística", "Statistics",
      "Solo", "Individual",
    ],
  },
  appod: {
    topics: ["science"],
    languages: ["Dart", "Python"],
    team: [ANGEL],
    keywords: [
      "NASA", "APOD", "Astronomía", "Astronomy", "Espacio", "Space", "Calendario",
      "Calendar", "Offline", "Sin conexión", "Android", "Mobile", "Móvil", "Web",
      "Flutter", "Dart", "Firebase", "Vercel", "Python", "Fotografía", "Photography",
      "30 años", "Solo", "Individual",
    ],
  },
  pernil: {
    topics: ["finance"],
    event: { organizer: "Dev3pack", edition: "Dev3pack Global Hackathon · Nov. 2026" },
    languages: ["Dart", "JavaScript", "Rust"],
    team: RAMAS_PERNIL_TEAM,
    keywords: [
      "Solana", "Devnet", "Web3", "Blockchain", "Crypto", "Cripto", "USDC", "Rust",
      "Flutter", "Dart", "Node.js", "Express", "PostgreSQL", "Render", "Botes", "Pots",
      "Gastos", "Expenses", "Dev3pack", "5.º lugar", "5th place", "Venezuela",
      "Diagramas", "Equipo", "Team", "Hackatón", "Hackathon", "Finanzas", "Finance", "Fintech",
    ],
  },
  ramas: {
    topics: ["finance"],
    event: {
      organizer: "30X",
      edition: "Hackathon 30X · 2.ª edición",
      editionEn: "Hackathon 30X · 2nd edition",
    },
    languages: ["Dart", "Python"],
    team: RAMAS_PERNIL_TEAM,
    keywords: [
      "Belo", "Ahorro", "Savings", "Dólares", "Pesos", "Cotizaciones", "Exchange rate",
      "MCP", "Model Context Protocol", "OAuth", "Riverpod", "Supabase", "FastAPI",
      "Flutter", "Dart", "Python", "30X", "Hackathon 30X", "2.ª edición", "2nd edition",
      "Equipo", "Team", "Hackatón", "Hackathon", "Finanzas", "Finance", "Fintech",
    ],
  },
  scenery: {
    topics: ["tools"],
    languages: ["Python"],
    team: [ANGEL],
    keywords: [
      "Linux", "Hyprland", "Wayland", "Kitty", "Waybar", "CLI", "TUI", "Terminal",
      "Wallpapers", "Fondos de pantalla", "Typer", "Rich", "Pillow", "GitHub Actions",
      "Python", "Open Source", "Herramientas", "Tools", "Solo", "Individual",
    ],
  },
  "born-ai": {
    topics: ["ai", "science"],
    event: { organizer: "Lexpin", edition: "Codicon 2024 · Lexpin" },
    languages: ["JavaScript"],
    team: [ANGEL],
    keywords: [
      "LLM", "OpenAI", "Genética", "Genetics", "Predicción", "Predictive", "Next.js",
      "React", "TailwindCSS", "JavaScript", "Lexpin", "Codicon", "Codicon 2024",
      "2.º lugar", "2nd place", "Premio", "Award", "Hackatón", "Hackathon", "Herencia",
      "Ciencia", "Science", "Salud",
    ],
  },
  studia: {
    topics: ["education", "ai"],
    languages: ["Python"],
    team: [ANGEL],
    keywords: [
      "RAG", "EdTech", "Educación", "Education", "Colegios", "Schools", "Tutor",
      "WhatsApp", "WhatsApp Cloud API", "Vector DB", "Quiz", "Quizzes", "React Native",
      "Mobile", "Móvil", "Android", "iOS", "FastAPI", "PostgreSQL", "Python", "SaaS",
      "Solo", "Individual",
    ],
  },
  onbox: {
    topics: ["adoption"],
    event: { organizer: "Lexpin", edition: "Codicon 2023 · Lexpin" },
    languages: ["JavaScript", "Python"],
    team: [ANGEL, { name: "Raishid", github: "raishid" }, { name: "Fededav" }],
    keywords: [
      "Mascotas", "Pets", "Adopción", "Adoption", "React", "Vite", "JavaScript",
      "Python", "Frontend", "Lexpin", "Codicon", "Codicon 2023", "48h", "Equipo",
      "Team", "Hackatón", "Hackathon", "codicon-project", "Pixel Perfect",
    ],
  },
  "dona-tu-vuelto": {
    topics: ["finance"],
    event: {
      organizer: "Yummy",
      edition: "Yummy Codicon · Ago. 2023",
      editionEn: "Yummy Codicon · Aug 2023",
    },
    languages: ["TypeScript", "JavaScript"],
    team: DONA_TU_VUELTO_TEAM,
    keywords: [
      "Yummy", "Codicon", "Yummy Codicon", "Delivery", "Vuelto", "Donación", "Donation",
      "ONG", "NGO", "Redondeo", "Rounding", "Math.ceil", "React", "TypeScript", "24h",
      "Hackatón", "Hackathon", "Venezuela", "Fintech", "Impacto social", "Social impact",
      "Equipo", "Team", "codicon-05-front", "codicon-05-back", "Globovisión",
    ],
  },
};

export const getProjectMeta = (slug: string): ProjectCatalogMeta | undefined => PROJECT_CATALOG_META[slug];

/** Encuentra los proyectos destacados más relacionados según temática, stack, equipo y evento */
export function findRelatedProjects(
  slug: string,
  lang: string,
  limit = 4
): { project: Project; index: number; total: number; reasons: string[] }[] {
  const current = projects.find((p) => p.slug === slug);
  const candidates = featured();
  if (!current || candidates.length === 0) return [];

  const en = lang === "en";
  const curMeta = PROJECT_CATALOG_META[current.slug];
  const curTopics = new Set(curMeta?.topics ?? []);
  const curPrimary = new Set([...(current.tech?.primary ?? []), ...(curMeta?.languages ?? [])]);
  const curTools = new Set(current.tech?.tools ?? []);
  const curKeywords = new Set((curMeta?.keywords ?? []).map((k) => k.toLowerCase()));
  const curTeammates = new Set(
    (curMeta?.team ?? [])
      .map((m) => (m.github || m.name).toLowerCase())
      .filter((id) => id !== "doble-2")
  );

  const scored: { candidate: Project; idx: number; score: number; reasons: string[] }[] = [];

  candidates.forEach((cand, idx) => {
    if (cand.slug === current.slug) return;
    const meta = PROJECT_CATALOG_META[cand.slug];
    let score = 0;
    const reasons: string[] = [];

    // 1. Shared topics (+5 each)
    for (const topic of meta?.topics ?? []) {
      if (curTopics.has(topic)) {
        score += 5;
        reasons.push(PROJECT_TOPICS[topic][en ? 1 : 0]);
      }
    }

    // 2. Shared collaborators beyond Ángel (+6)
    const candTeammates = (meta?.team ?? [])
      .map((m) => (m.github || m.name).toLowerCase())
      .filter((id) => id !== "doble-2");
    if (candTeammates.some((id) => curTeammates.has(id))) {
      score += 6;
      reasons.push(en ? "Same team" : "Mismo equipo");
    }

    // 3. Shared primary tech / language (+4 each)
    const candPrimary = new Set([...(cand.tech?.primary ?? []), ...(meta?.languages ?? [])]);
    for (const tech of candPrimary) {
      if (curPrimary.has(tech)) {
        score += 4;
        if (!reasons.includes(tech)) reasons.push(tech);
      }
    }

    // 4. Shared tools (+2 each)
    for (const tool of cand.tech?.tools ?? []) {
      if (curTools.has(tool)) {
        score += 2;
        if (!reasons.includes(tool)) reasons.push(tool);
      }
    }

    // 5. Hackathon organizer / format traits
    if (curMeta?.event && meta?.event) {
      if (curMeta.event.organizer === meta.event.organizer) {
        score += 4;
        reasons.push(meta.event.organizer);
      } else {
        score += 1.5;
      }
    }

    for (const trait of ["cli", "tui", "mobile", "open source"]) {
      if (curKeywords.has(trait) && (meta?.keywords ?? []).some((k) => k.toLowerCase() === trait)) {
        score += 1.5;
      }
    }

    if (cand.dateStart === current.dateStart) {
      score += 0.5;
    }

    scored.push({ candidate: cand, idx, score, reasons });
  });

  scored.sort((a, b) => b.score - a.score || b.candidate.order - a.candidate.order);

  return scored.slice(0, limit).map((item) => ({
    project: localize(item.candidate, lang),
    index: item.idx,
    total: candidates.length,
    reasons: item.reasons.slice(0, 2),
  }));
}

export const findRelatedProject = (slug: string, lang: string) => findRelatedProjects(slug, lang, 1)[0] ?? null;
