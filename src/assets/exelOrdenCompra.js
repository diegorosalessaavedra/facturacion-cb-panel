import * as XLSX from "xlsx-js-style";
import formatDate from "../hooks/FormatDate";
import {
  getSaldoAcumulado,
  getSaldoPorPagar,
} from "../modules/reportes/reportesOrdenesCompra/utils/solped";

const NUM_COLUMNAS_FINALES = 6;

const crearBorde = (rgb) => {
  const linea = { style: "thin", color: { rgb } };
  return { top: linea, bottom: linea, left: linea, right: linea };
};

const ExcelReporteOrdenCompra = {
  createColumnDefinitions(cotizacionConMasPagos) {
    const baseColumns = [
      { header: "CÓD", key: "id", width: 5 },
      { header: "Fecha Pedido", key: "fechaPedido", width: 15 },
      { header: "Fecha Vencimiento", key: "fechaVencimiento", width: 15 },
      { header: "Autorizado por", key: "autorizado", width: 20 },
      { header: "Comprador", key: "comprador", width: 20 },
      { header: "Proveedor", key: "proveedor", width: 25 },
      { header: "Número Doc", key: "numeroDoc", width: 15 },
      { header: "Bco Benef.", key: "bcoBenef", width: 15 },
      { header: "N° Cuenta Benef.", key: "numCuentaBenef", width: 15 },
      { header: "COM. PAGO", key: "facturaBoleta", width: 15 },
      { header: "Serie", key: "serie", width: 10 },
      { header: "Número", key: "numero", width: 10 },
      { header: "Centro de Costos", key: "centro_costos", width: 15 },
      { header: "Producto", key: "producto_nombre", width: 30 },
      { header: "Descripcion", key: "producto_descripcion", width: 40 },
      { header: "Cantidad", key: "producto_cantidad", width: 15 },
      { header: "Precio Unitario", key: "producto_precioUnitario", width: 15 },
      { header: "Sub total", key: "producto_sub_total", width: 15 },
      { header: "Igv", key: "producto_igv", width: 15 },
      { header: "Precio Total", key: "producto_total", width: 15 },
    ];

    const paymentColumns = Array.from({
      length: cotizacionConMasPagos?.pagos?.length || 0,
    })
      .map((_, index) => [
        { header: `Fecha Pago`, key: `pago${index + 1}_fecha`, width: 15 },
        {
          header: `Abono ${index + 1}`,
          key: `pago${index + 1}_abono`,
          width: 15,
        },
        { header: `Operación`, key: `pago${index + 1}_operacion`, width: 15 },
        {
          header: `Medio de pago`,
          key: `pago${index + 1}_medioPago`,
          width: 20,
        },
      ])
      .flat();

    const endColumns = [
      { header: "Instruc. de Pago", key: "saldo", width: 15 },
      { header: "Saldo Acumulado", key: "saldoAcumulado", width: 16 },
      { header: "Moneda", key: "moneda", width: 12 },
      { header: "Estado del Pago", key: "estadoPago", width: 15 },
      { header: "Validación", key: "validacion", width: 14 },
      { header: "Observaciones", key: "observacion", width: 30 },
    ];

    return [...baseColumns, ...paymentColumns, ...endColumns];
  },

  transformData(ordenesCompra) {
    let rowCount = 0;
    const allRows = [];

    ordenesCompra.forEach((orden) => {
      const pagos = {};
      (orden.pagos || []).forEach((pago, pagoIndex) => {
        pagos[`pago${pagoIndex + 1}_fecha`] = pago.fecha
          ? formatDate(pago.fecha)
          : "";
        // CORREGIDO: Mantener como número, no como texto con "S/."
        pagos[`pago${pagoIndex + 1}_abono`] = parseFloat(pago.monto) || 0;
        pagos[`pago${pagoIndex + 1}_operacion`] = pago.operacion || "";
        pagos[`pago${pagoIndex + 1}_medioPago`] =
          pago.metodoPago?.descripcion || "";
      });

      const [parte1, parte2] = orden?.comprobante?.serie
        ? orden?.comprobante?.serie?.split("-")
        : ["", ""];

      const baseData = {
        id: orden.id,
        fechaPedido: orden.fechaEmision ? formatDate(orden.fechaEmision) : "",
        fechaVencimiento: orden.fechaVencimiento
          ? formatDate(orden.fechaVencimiento)
          : "",
        autorizado: orden.autorizado || "",
        comprador: orden.comprador || "",
        numeroDoc: orden.proveedor?.numeroDoc || "",
        proveedor:
          orden.proveedor?.nombreApellidos ||
          orden.proveedor?.nombreComercial ||
          "",
        bcoBenef: orden.banco_beneficiario || "",
        numCuentaBenef: orden.nro_cuenta_bco || "",
        facturaBoleta:
          orden.comprobante?.tipoComprobante === "NOTA DE VENTA"
            ? "NV"
            : orden.comprobante?.tipoComprobante === "FACTURA ELECTRÓNICA"
              ? "FT"
              : orden.comprobante?.tipoComprobante === "BOLETA DE VENTA"
                ? "BV"
                : "",
        serie: parte1 || "",
        numero: parte2 || "",
        observacion: orden.observacion || "",
        saldo: getSaldoPorPagar(orden),
        saldoAcumulado: getSaldoAcumulado(orden),
        moneda: orden.moneda || "",
        validacion: orden.validacion_ingrid ? "VALIDADO" : "NO VALIDADO",
      };

      const productosData = (orden.productos || [])
        .map((producto) => {
          if (!producto?.producto) return null;

          // CORREGIDO: Calcular valores numéricos correctamente
          const total = parseFloat(producto.total) || 0;
          const subTotal = total / 1.18;
          const igv = subTotal * 0.18;

          return {
            ...baseData,
            centro_costos: producto.centro_costo?.cod_sub_centro_costo || "",
            producto_nombre: producto.producto.nombre || "",
            producto_descripcion: producto.descripcion_producto || "",
            // CORREGIDO: Mantener como números
            producto_cantidad: parseFloat(producto.cantidad) || 0,
            producto_precioUnitario: parseFloat(producto.precioUnitario) || 0,
            producto_sub_total: parseFloat(subTotal.toFixed(3)),
            producto_igv: parseFloat(igv.toFixed(3)),
            producto_total: total,
            ...pagos,
            estadoPago: orden.estadoPago || "",
            _rowCount: rowCount,
            _productsInGroup: (orden.productos || []).filter((p) => p?.producto)
              .length,
          };
        })
        .filter(Boolean);

      if (productosData.length > 0) {
        productosData.forEach((row) => {
          allRows.push(row);
          rowCount++;
        });
      } else {
        allRows.push({
          ...baseData,
          ...pagos,
          estadoPago: orden.estadoPago || "",
          _rowCount: rowCount,
          _productsInGroup: 1,
        });
        rowCount++;
      }
    });

    return allRows;
  },

  configureWorksheet(worksheet, columns, numPagos, fechaInicio, fechaFinal) {
    const titleRow = [[`REPORTE DE SOLPED ${fechaInicio} a ${fechaFinal}`]];
    XLSX.utils.sheet_add_aoa(worksheet, titleRow, { origin: "A1" });

    const colWidths = {};
    columns.forEach((col, index) => {
      colWidths[XLSX.utils.encode_col(index)] = { width: col.width };
    });
    worksheet["!cols"] = Object.values(colWidths);

    worksheet["A1"].s = {
      font: { bold: true, size: 14 },
      alignment: { horizontal: "center", vertical: "center" },
      fill: { fgColor: { rgb: "FFFF00" } },
    };

    const sectionHeaders = Array(columns.length).fill("");

    // Datos del cliente (columnas 0-9)
    sectionHeaders[0] = "DATOS SOLPED";

    // Productos (columnas 10-19)
    for (let i = 10; i <= 19; i++) {
      sectionHeaders[i] = "PRODUCTOS";
    }

    // Pagos (columnas 20 en adelante, 4 columnas por pago)
    for (let i = 0; i < numPagos; i++) {
      const startCol = 20 + i * 4;
      for (let j = 0; j < 4; j++) {
        if (startCol + j < columns.length) {
          sectionHeaders[startCol + j] = `PAGO ${i + 1}`;
        }
      }
    }

    // Últimas columnas para estado final
    const lastColumns = columns.length - NUM_COLUMNAS_FINALES;
    for (let i = lastColumns; i < columns.length; i++) {
      sectionHeaders[i] = "ESTADO FINAL";
    }

    XLSX.utils.sheet_add_aoa(worksheet, [sectionHeaders], { origin: "A2" });

    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } }, // DATOS DE LA ORDEN DE COMPRA
      { s: { r: 1, c: 13 }, e: { r: 1, c: 19 } }, // PRODUCTOS
    ];

    // Merges para pagos
    for (let i = 0; i < numPagos; i++) {
      const startCol = 20 + i * 4;
      if (startCol < columns.length) {
        merges.push({
          s: { r: 1, c: startCol },
          e: { r: 1, c: Math.min(startCol + 3, columns.length - 1) },
        });
      }
    }

    // Merge para estado final
    merges.push({
      s: { r: 1, c: lastColumns },
      e: { r: 1, c: columns.length - 1 },
    });

    worksheet["!merges"] = merges;
    return worksheet;
  },

  // Bordes, ajuste de texto, cabeceras y formato de moneda
  applyStyles(worksheet, data, columns) {
    const currencyColumns = [
      "producto_precioUnitario",
      "producto_sub_total",
      "producto_igv",
      "producto_total",
      "saldo",
      "saldoAcumulado",
    ];

    columns.forEach((col, c) => {
      const esMoneda =
        currencyColumns.includes(col.key) || col.key.includes("_abono");

      // Fila 2: secciones, fila 3: nombres de columna
      [1, 2].forEach((r) => {
        const celda = worksheet[XLSX.utils.encode_cell({ r, c })];
        if (!celda) return;
        celda.s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: r === 1 ? "334155" : "0F172A" } },
          alignment: {
            horizontal: "center",
            vertical: "center",
            wrapText: true,
          },
          border: crearBorde("94A3B8"),
        };
      });

      data.forEach((_, index) => {
        const celda = worksheet[XLSX.utils.encode_cell({ r: index + 3, c })];
        if (!celda) return;
        celda.s = {
          alignment: { vertical: "center", wrapText: true },
          border: crearBorde("94A3B8"),
          ...(esMoneda && { numFmt: '"S/ "#,##0.00' }),
        };
      });
    });
  },

  exportToExcel(ordenesCompra, fechaInicio, fechaFinal, formatDate) {
    try {
      if (!Array.isArray(ordenesCompra) || ordenesCompra.length === 0) {
        throw new Error("No hay datos para exportar");
      }

      const maxLengths = ordenesCompra.reduce(
        (max, orden) => ({
          productos: Math.max(max.productos, orden.productos?.length || 0),
          pagos: Math.max(max.pagos, orden.pagos?.length || 0),
        }),
        { productos: 0, pagos: 0 },
      );

      const ordenConMasPagos = { pagos: { length: maxLengths.pagos } };
      const columns = this.createColumnDefinitions(ordenConMasPagos);

      const worksheet = XLSX.utils.aoa_to_sheet([[]], {
        sheetRows: ordenesCompra.length + 3,
      });

      this.configureWorksheet(
        worksheet,
        columns,
        maxLengths.pagos,
        fechaInicio,
        fechaFinal,
      );

      const data = this.transformData(ordenesCompra, formatDate);
      // Pagos y estado final (columna 20 en adelante) pertenecen a la orden y se
      // combinan: van solo en su primera fila para no duplicar las sumas.
      const matrixData = data.map((item, index) => {
        const esMismaOrden = index > 0 && data[index - 1].id === item.id;
        return columns.map((col, colIndex) =>
          esMismaOrden && colIndex >= 20 ? "" : (item[col.key] ?? ""),
        );
      });

      const headers = columns.map((col) => col.header);
      XLSX.utils.sheet_add_aoa(worksheet, [headers, ...matrixData], {
        origin: "A3",
        cellStyles: true,
      });

      this.applyStyles(worksheet, data, columns);

      let currentRow = 3;
      let lastOrdenId = null;
      let startRow = currentRow;

      data.forEach((row) => {
        if (lastOrdenId !== row.id) {
          if (lastOrdenId !== null && currentRow - startRow > 1) {
            // CORREGIDO: Ajustar el índice de columnas para merge
            for (let col = 20; col < columns.length; col++) {
              worksheet["!merges"] = worksheet["!merges"] || [];
              worksheet["!merges"].push({
                s: { r: startRow, c: col },
                e: { r: currentRow - 1, c: col },
              });
            }
          }
          lastOrdenId = row.id;
          startRow = currentRow;
        }
        currentRow++;
      });

      if (currentRow - startRow > 1) {
        for (let col = 20; col < columns.length; col++) {
          worksheet["!merges"] = worksheet["!merges"] || [];
          worksheet["!merges"].push({
            s: { r: startRow, c: col },
            e: { r: currentRow - 1, c: col },
          });
        }
      }

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte");

      const fileName = `reporte_${fechaInicio}_a_${fechaFinal}.xlsx`
        .replace(/[\/\?<>\\:\*\|"]/g, "_")
        .replace(/\s+/g, "_");

      XLSX.writeFile(workbook, fileName);
      return true;
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      throw error;
    }
  },
};

export default ExcelReporteOrdenCompra;
