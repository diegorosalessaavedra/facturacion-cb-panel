export const MAX_DESCRIPCION = 40;

export const getProveedor = (orden) =>
  orden.proveedor?.nombreApellidos || orden.proveedor?.nombreComercial || "";

export const getDescripcionProducto = (item) =>
  (item?.producto?.tipo_producto === "Costos y gastos"
    ? item?.descripcion_producto
    : item?.producto?.nombre) || "";

export const recortarTexto = (texto, max = MAX_DESCRIPCION) =>
  texto.length > max ? `${texto.slice(0, max).trimEnd()}…` : texto;

export const getSaldoPorPagar = (orden) =>
  Number(orden.saldo || 0) - Number(orden.detraccion?.monto_detraccion || 0);

export const getSaldoAcumulado = (orden) =>
  Number(orden.proveedor?.saldo_acumulado || 0);
