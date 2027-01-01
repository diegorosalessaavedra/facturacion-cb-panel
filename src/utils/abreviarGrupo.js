const ABREVIATURAS = {
  ADMINISTRATIVOS: "ADM",
  OPERATIVOS: "OPS",
};

// Solo cambia cómo se muestra el grupo; el valor guardado sigue siendo el completo.
export const abreviarGrupo = (grupo) => ABREVIATURAS[grupo] || grupo || "-";
