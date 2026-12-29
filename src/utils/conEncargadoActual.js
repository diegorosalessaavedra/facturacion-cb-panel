// Los documentos guardan el nombre del encargado. Si ya fue desactivado no viene
// en la lista, así que se agrega para no perderlo al editar el documento.
export const conEncargadoActual = (encargados, nombreActual) => {
  if (!nombreActual || encargados.some((e) => e.nombre === nombreActual)) {
    return encargados;
  }
  return [...encargados, { nombre: nombreActual }];
};
