// Cada empresa tiene su propio despliegue y se identifica por VITE_NOMBRE.
const LOGOS = [
  { patron: /multinacional/i, logo: "/logoM.jpeg" },
  { patron: /diego|rosales/i, logo: "/logoDiego.jpeg" },
  { patron: /granjas|chicken/i, logo: "/logo.jpg" },
];

export const LOGO_EMPRESA =
  LOGOS.find(({ patron }) => patron.test(import.meta.env.VITE_NOMBRE || ""))
    ?.logo ||
  import.meta.env.VITE_LOGO ||
  "/logo.jpg";
