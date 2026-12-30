import { forwardRef } from "react";
import { Spinner } from "@nextui-org/react";
import { FaCheck } from "react-icons/fa";
import { formatCantidad, formatNumber } from "../../../../assets/formats";
import formatDate from "../../../../hooks/FormatDate";
import {
  getDescripcionProducto,
  getProveedor,
  getSaldoAcumulado,
  getSaldoPorPagar,
  recortarTexto,
} from "../utils/solped";

const TH =
  "sticky top-0 z-10 bg-slate-900 text-white text-[10px] uppercase font-semibold leading-tight px-1.5 py-2 text-center align-middle border-r border-b border-slate-700";
const TD =
  "px-1.5 py-1 align-middle border-r border-b border-slate-200 break-words";
const MONTO = `${TD} text-right whitespace-nowrap tabular-nums`;

// Las dos columnas de fecha miden lo mismo
const ANCHO_FECHA = "w-[78px] min-w-[78px] !px-0.5";

const COLORES_ESTADO = {
  PENDIENTE: "bg-amber-100 text-amber-800",
  CANCELADO: "bg-emerald-100 text-emerald-800",
  ANTICIPO: "bg-sky-100 text-sky-800",
  "ENVIADO A PAGO": "bg-violet-100 text-violet-800",
  ANULADO: "bg-red-100 text-red-800",
};

// Una línea por producto. No hacen salto de línea para que cantidad,
// descripción y precio unitario queden siempre a la misma altura.
const ListaProductos = ({ productos, children }) => (
  <ul>
    {productos?.map((item) => (
      <li key={item.id} className="whitespace-nowrap leading-4">
        {children(item)}
      </li>
    ))}
  </ul>
);

/**
 * Con `paraImagen` se omiten los controles (selección y validación), para
 * usar la misma tabla al copiar el reporte como imagen.
 */
export const TablaSolped = forwardRef(function TablaSolped(
  {
    ordenesCompra,
    paraImagen = false,
    seleccionados,
    onToggle,
    onToggleTodos,
    onValidar,
  },
  ref,
) {
  const todosMarcados =
    !paraImagen &&
    ordenesCompra.length > 0 &&
    ordenesCompra.every((orden) => seleccionados.has(orden.id));

  return (
    <table
      ref={ref}
      aria-label="Reporte SOLPED"
      className={`${
        paraImagen ? "w-max" : "w-full"
      } border-separate border-spacing-0 border-l border-t border-slate-200 text-[10px] leading-[14px] text-slate-700 bg-white`}
    >
      <thead>
        <tr>
          {!paraImagen && (
            <th className={TH}>
              <input
                type="checkbox"
                aria-label="Seleccionar todos"
                className="w-3.5 h-3.5 cursor-pointer align-middle accent-blue-600"
                checked={todosMarcados}
                onChange={onToggleTodos}
              />
            </th>
          )}
          <th className={TH}>#</th>
          <th className={`${TH} ${ANCHO_FECHA}`}>
            Fecha <br /> Emisión
          </th>
          <th className={`${TH} ${ANCHO_FECHA}`}>
            Fecha <br /> Vencimiento
          </th>
          <th className={TH}>Proveedor</th>
          <th className={TH}>Moneda</th>
          <th className={TH}>Cantidad</th>
          <th className={TH}>Descripción</th>
          <th className={TH}>
            Precio <br /> Unitario
          </th>
          <th className={TH}>
            Precio <br /> Total
          </th>
          <th className={TH}>
            Instruc. <br /> de Pago
          </th>
          <th className={TH}>
            Saldo <br /> Acumulado
          </th>
          <th className={TH}>
            Estado de <br /> Pago
          </th>
          <th className={`${TH} w-[46px]`}>Banco</th>
          <th className={TH}>Nro Cuenta</th>
          {!paraImagen && <th className={TH}>Validación</th>}
        </tr>
      </thead>
      <tbody>
        {ordenesCompra.map((orden, index) => {
          const marcado = !paraImagen && seleccionados.has(orden.id);
          const fondo = marcado
            ? "bg-blue-50"
            : index % 2
              ? "bg-slate-50"
              : "bg-white";

          return (
            <tr key={orden.id} className={`${fondo} ${paraImagen ? "" : "hover:bg-slate-100"}`}>
              {!paraImagen && (
                <td className={`${TD} text-center`}>
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar SOLPED ${orden.id}`}
                    className="w-3.5 h-3.5 cursor-pointer align-middle accent-blue-600"
                    checked={marcado}
                    onChange={() => onToggle(orden.id)}
                  />
                </td>
              )}
              <td className={`${TD} text-center`}>{index + 1}</td>
              <td className={`${TD} text-center whitespace-nowrap`}>
                {formatDate(orden.fechaEmision)}
              </td>
              <td className={`${TD} text-center whitespace-nowrap`}>
                {formatDate(orden.fechaVencimiento)}
              </td>
              <td className={`${TD} min-w-[140px] max-w-[210px] font-semibold text-slate-900`}>
                {getProveedor(orden)}
              </td>
              <td className={`${TD} text-center max-w-[90px]`}>
                {orden.moneda}
              </td>
              <td className={`${TD} text-right tabular-nums`}>
                <ListaProductos productos={orden.productos}>
                  {(item) => formatCantidad(item.cantidad)}
                </ListaProductos>
              </td>
              <td className={TD}>
                <ListaProductos productos={orden.productos}>
                  {(item) => {
                    const descripcion = getDescripcionProducto(item);
                    return (
                      <span title={descripcion}>
                        {recortarTexto(descripcion) || "-"}
                      </span>
                    );
                  }}
                </ListaProductos>
              </td>
              <td className={`${TD} text-right tabular-nums`}>
                <ListaProductos productos={orden.productos}>
                  {(item) => `S/ ${formatNumber(item.precioUnitario)}`}
                </ListaProductos>
              </td>
              <td className={MONTO}>S/ {formatNumber(orden.saldoInicial)}</td>
              <td className={`${MONTO} font-bold text-slate-900`}>
                S/ {formatNumber(getSaldoPorPagar(orden))}
              </td>
              <td className={MONTO}>
                S/ {formatNumber(getSaldoAcumulado(orden))}
              </td>
              <td className={`${TD} text-center`}>
                <span
                  className={`inline-block px-1.5 py-0.5 rounded text-[9px] leading-3 font-semibold whitespace-nowrap ${
                    COLORES_ESTADO[orden.estadoPago] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {orden.estadoPago}
                </span>
              </td>
              <td className={`${TD} text-center`}>
                {orden.banco_beneficiario || "-"}
              </td>
              <td className={`${TD} whitespace-nowrap`}>
                {orden.nro_cuenta_bco || "-"}
              </td>
              {!paraImagen && (
                <td className={TD}>
                  <button
                    type="button"
                    aria-label={`Validación SOLPED ${orden.id}`}
                    className={`mx-auto w-4 h-4 border-1.5 p-0.5 flex items-center justify-center rounded-sm ${
                      orden.validacion_ingrid
                        ? "border-blue-500"
                        : "border-neutral-400"
                    }`}
                    onClick={() => onValidar(orden)}
                  >
                    {orden.validacion_ingrid && (
                      <FaCheck className="text-blue-500" />
                    )}
                  </button>
                </td>
              )}
            </tr>
          );
        })}
        {ordenesCompra.length === 0 && (
          <tr>
            <td colSpan={16} className={`${TD} text-center text-xs text-slate-500 py-10`}>
              No hay SOLPED para mostrar
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
});

const TablaReporteOrdenesCompra = ({ loading, ...props }) => {
  if (loading) {
    return (
      <Spinner className="m-auto" label="Cargando..." color="success" />
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-auto rounded-md">
      <TablaSolped {...props} />
    </div>
  );
};

export default TablaReporteOrdenesCompra;
