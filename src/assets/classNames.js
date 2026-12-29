export const inputClassNames = {
  inputWrapper: "min-h-9 border-1.5 border-neutral-400",
  label: "pb-[3px] text-[12px] text-neutral-800 font-semibold",
};

export const inputNoLabelClassNames = {
  inputWrapper: "min-h-9 border-1.5 border-neutral-400",
  label: "hidden",
};

export const selectClassNames = {
  trigger: "relative min-h-9 border-1.5 border-neutral-400 bg-white",
  label: "pb-[3px] text-[12px] text-neutral-800 font-semibold ",
  value: "text-[11px]",
};
export const selectNoLabelClassNames = {
  trigger: "h-9 border-1.5 border-neutral-400",
  label: "hidden",
};

export const preventNonNumericInput = (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g, "");
};

// Diseño común de las tablas del sistema
export const tablaClassNames = {
  wrapper: "bg-white p-0 shadow-none border border-slate-200 rounded-lg",
  th: "bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wide py-3",
  td: "text-slate-700 text-xs border-b border-slate-100 group-hover:bg-slate-50 transition-colors",
};

// Color de los botones de todo el panel según lo que hace cada uno
export const botonColor = {
  crear: "bg-accion-crear text-white font-semibold", // nuevo, agregar, generar, enviar
  crearEnCabecera: "bg-amber-500 text-slate-900 font-semibold", // agregar, dentro de una cabecera oscura con logo
  guardar: "bg-accion-guardar text-white font-semibold", // guardar, confirmar, autorizar
  editar: "bg-accion-editar text-slate-900 font-semibold", // editar, actualizar
  ver: "bg-accion-ver text-white font-semibold", // ver o abrir
  adjuntar: "bg-accion-adjuntar text-white font-semibold",
  descargar: "bg-accion-descargar text-white font-semibold", // TXT, CDR, imagen, formatos
  excel: "bg-accion-excel text-white font-semibold", // Excel y XML
  pdf: "bg-accion-pdf text-white font-semibold",
  eliminar: "bg-accion-eliminar text-white font-semibold", // eliminar, anular, rechazar
  cancelar: "bg-accion-cancelar text-white font-semibold", // cancelar, cerrar
};
