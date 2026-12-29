const { nextui } = require("@nextui-org/react");
const colors = require("tailwindcss/colors");

// Colores vivos de los botones según su acción (ver botonColor en classNames.js)
const accion = {
  crear: "#0062ff",
  guardar: "#00a046",
  editar: "#ffb200",
  ver: "#7a18f5",
  adjuntar: "#22c55e", // green-500
  descargar: "#0091e6",
  excel: "#1cb454", // green-550: punto medio entre green-500 y green-600
  pdf: "#ef4444", // red-500
  eliminar: "#f0141e",
  cancelar: "#5b6b82",
};

// Escala completa de Tailwind con el tono principal que usan los componentes
const tono = (escala, principal, texto) => ({
  ...escala,
  DEFAULT: principal,
  foreground: texto,
});

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: { accion },
      fontFamily: {
        sans: ["Graphik", "sans-serif"],
        serif: ["Merriweather", "serif"],
      },
    },
  },
  darkMode: "class",
  plugins: [
    nextui({
      themes: {
        light: {
          // ...
          colors: {
            // Color de los botones, casillas y campos activos (escala slate)
            primary: {
              50: "#f8fafc",
              100: "#f1f5f9",
              200: "#e2e8f0",
              300: "#cbd5e1",
              400: "#94a3b8",
              500: "#64748b",
              600: "#475569",
              700: "#334155",
              800: "#1e293b",
              900: "#0f172a",
              DEFAULT: "#0f172a",
              foreground: "#ffffff",
            },
            focus: "#0f172a",
            success: tono(colors.emerald, accion.guardar, "#ffffff"),
            warning: tono(colors.amber, accion.editar, "#0f172a"),
            danger: tono(colors.red, accion.eliminar, "#ffffff"),
            secondary: tono(colors.violet, accion.ver, "#ffffff"),
          },
        },
        dark: {
          // ...
          colors: {},
        },
      },
    }),
  ],
};
