import * as XLSX from "xlsx-js-style";
import formatDate from "../hooks/FormatDate";
import {
  getDescripcionProducto,
  getProveedor,
  getSaldoAcumulado,
  getSaldoPorPagar,
} from "../modules/reportes/reportesOrdenesCompra/utils/solped";

const FORMATO_MONEDA = '"S/ "#,##0.00';
const FILA_DATOS = 2; // Índice de la primera fila de datos (título + cabecera)

// porProducto: el valor cambia en cada producto; el resto pertenece a la orden
// y se combina verticalmente cuando la orden tiene varios productos.
const COLUMNAS = [
  { header: "#", key: "numero", width: 6 },
  { header: "Fecha Emisión", key: "fechaEmision", width: 13 },
  { header: "Fecha Vencimiento", key: "fechaVencimiento", width: 13 },
  { header: "Proveedor", key: "proveedor", width: 32 },
  { header: "Moneda", key: "moneda", width: 12 },
  { header: "Cantidad", key: "cantidad", width: 11, porProducto: true },
  { header: "Descripción", key: "descripcion", width: 42, porProducto: true },
  {
    header: "Precio Unitario",
    key: "precioUnitario",
    width: 15,
    porProducto: true,
    moneda: true,
  },
  { header: "Precio Total", key: "total", width: 16, moneda: true, suma: true },
  {
    header: "Instruc. de Pago",
    key: "saldo",
    width: 16,
    moneda: true,
    suma: true,
  },
  // Es un acumulado por proveedor: sumarlo entre órdenes lo duplicaría
  { header: "Saldo Acumulado", key: "saldoAcumulado", width: 16, moneda: true },
  { header: "Estado de Pago", key: "estadoPago", width: 15 },
  { header: "Banco", key: "banco", width: 18 },
  { header: "Nro Cuenta", key: "nroCuenta", width: 24 },
  { header: "Validación", key: "validacion", width: 14 },
];

const crearEstilo = ({ fondo, negrita, colorTexto, horizontal, moneda }) => {
  const linea = { style: "thin", color: { rgb: "94A3B8" } };
  return {
    font: { bold: !!negrita, color: { rgb: colorTexto || "000000" } },
    alignment: { horizontal, vertical: "center", wrapText: true },
    border: { top: linea, bottom: linea, left: linea, right: linea },
    ...(fondo && { fill: { fgColor: { rgb: fondo } } }),
    ...(moneda && { numFmt: FORMATO_MONEDA }),
  };
};

const ExcelReporteOrdenesCompra = {
  // Devuelve las filas y los rangos a combinar
  transformData(ordenesCompra) {
    const filas = [];
    const merges = [];

    ordenesCompra.forEach((orden, index) => {
      const productos = orden.productos?.length ? orden.productos : [null];
      const inicio = FILA_DATOS + filas.length;

      productos.forEach((item, i) => {
        const datosProducto = {
          cantidad: item ? Number(item.cantidad) || 0 : "",
          descripcion: item ? getDescripcionProducto(item) : "",
          precioUnitario: item ? Number(item.precioUnitario) || 0 : "",
        };

        // Los datos de la orden van solo en su primera fila: así los
        // importes no se suman repetidos por cada producto.
        filas.push(
          i > 0
            ? datosProducto
            : {
                ...datosProducto,
                numero: index + 1,
                fechaEmision: formatDate(orden.fechaEmision),
                fechaVencimiento: formatDate(orden.fechaVencimiento),
                proveedor: getProveedor(orden),
                moneda: orden.moneda || "",
                total: Number(orden.saldoInicial) || 0,
                saldo: getSaldoPorPagar(orden),
                saldoAcumulado: getSaldoAcumulado(orden),
                estadoPago: orden.estadoPago || "",
                banco: orden.banco_beneficiario || "-",
                nroCuenta: orden.nro_cuenta_bco || "-",
                validacion: orden.validacion_ingrid
                  ? "VALIDADO"
                  : "NO VALIDADO",
              },
        );
      });

      if (productos.length > 1) {
        COLUMNAS.forEach((col, c) => {
          if (col.porProducto) return;
          merges.push({
            s: { r: inicio, c },
            e: { r: inicio + productos.length - 1, c },
          });
        });
      }
    });

    return { filas, merges };
  },

  crearHoja(ordenesCompra, fechaInicio, fechaFinal) {
    const { filas, merges } = this.transformData(ordenesCompra);
    const filaTotal = FILA_DATOS + filas.length;

    const worksheet = XLSX.utils.aoa_to_sheet([
      COLUMNAS.map((_, c) =>
        c === 0 ? `REPORTE DE SOLPED ${fechaInicio} a ${fechaFinal}` : "",
      ),
      COLUMNAS.map((col) => col.header),
      ...filas.map((fila) => COLUMNAS.map((col) => fila[col.key] ?? "")),
      COLUMNAS.map((_, c) => (c === 0 ? "TOTAL" : "")),
    ]);

    const cabecera = crearEstilo({
      fondo: "0F172A",
      negrita: true,
      colorTexto: "FFFFFF",
      horizontal: "center",
    });

    COLUMNAS.forEach((col, c) => {
      const celda = (r) => worksheet[XLSX.utils.encode_cell({ r, c })];
      celda(0).s = cabecera;
      celda(1).s = cabecera;

      const alineacion = col.moneda || col.key === "cantidad" ? "right" : "left";
      filas.forEach((_, i) => {
        celda(FILA_DATOS + i).s = crearEstilo({
          horizontal: alineacion,
          moneda: col.moneda,
        });
      });

      if (col.suma) {
        const letra = XLSX.utils.encode_col(c);
        worksheet[XLSX.utils.encode_cell({ r: filaTotal, c })] = {
          t: "n",
          v: filas.reduce((total, fila) => total + (fila[col.key] || 0), 0),
          f: `SUM(${letra}${FILA_DATOS + 1}:${letra}${filaTotal})`,
        };
      }
      celda(filaTotal).s = crearEstilo({
        fondo: "334155",
        negrita: true,
        colorTexto: "FFFFFF",
        horizontal: alineacion,
        moneda: col.suma,
      });
    });

    worksheet["!cols"] = COLUMNAS.map((col) => ({ wch: col.width }));
    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: COLUMNAS.length - 1 } },
      { s: { r: filaTotal, c: 0 }, e: { r: filaTotal, c: 7 } },
      ...merges,
    ];

    return worksheet;
  },

  exportToExcel(ordenesCompra, fechaInicio, fechaFinal) {
    try {
      if (!Array.isArray(ordenesCompra) || ordenesCompra.length === 0) {
        throw new Error("No hay datos para exportar");
      }

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        this.crearHoja(ordenesCompra, fechaInicio, fechaFinal),
        "Reporte SOLPED",
      );
      XLSX.writeFile(
        workbook,
        `reporte_solped_${fechaInicio}_a_${fechaFinal}.xlsx`,
      );
      return true;
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      throw error;
    }
  },
};

export default ExcelReporteOrdenesCompra;
