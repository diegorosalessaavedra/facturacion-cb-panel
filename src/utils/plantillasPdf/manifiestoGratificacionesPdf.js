import { jsPDF } from "jspdf";
import "jspdf-autotable";

const formatMoney = (amount) =>
  `S/ ${Number(amount || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatNegativeMoney = (amount, showZero = false) => {
  const num = Math.abs(Number(amount || 0));
  if (num === 0) return showZero ? "S/ 0.00" : "";
  return `-S/ ${num.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDatePdf = (fecha) => {
  if (!fecha || fecha === "-") return "-";
  const soloFecha = String(fecha).split("T")[0];
  const partes = soloFecha.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return soloFecha;
};

const obtenerPeriodoTitulo = (dataSemana) => {
  const mes = dataSemana?.mes_planilla?.mes?.trim().toUpperCase() || "";
  const year = dataSemana?.year_planilla?.year || "";

  if (mes === "DICIEMBRE") {
    return year ? `NAVIDAD - ${year}` : "NAVIDAD";
  }
  if (mes === "JULIO") {
    return year ? `FIESTAS PATRIAS - ${year}` : "FIESTAS PATRIAS";
  }
  return [mes, year].filter(Boolean).join(" - ") || "SIN PERIODO";
};

export const generarPDFManifiestoGratificaciones = (
  selectDatosPdf = [],
  dataSemana = {},
  empresaSeleccionada = "",
) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginX = 3;
  const marginTop = 3;
  const usableWidth = pageWidth - marginX * 2; // 291 mm

  const filasOrdenadas = [...selectDatosPdf].sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0),
  );

  const periodo = obtenerPeriodoTitulo(dataSemana);
  const fechaEmision = new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // --- ENCABEZADO COMPACTO ---
  doc.setFillColor(30, 58, 95);
  doc.rect(marginX, marginTop, usableWidth, 12, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("MANIFIESTO DE GRATIFICACIONES", marginX + 3.5, marginTop + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  const subtitulo = [
    `PERIODO: ${periodo}`,
    empresaSeleccionada ? `EMPRESA: ${empresaSeleccionada.toUpperCase()}` : "",
  ]
    .filter(Boolean)
    .join("   |   ");
  doc.text(subtitulo, marginX + 3.5, marginTop + 9.5);

  doc.setFontSize(7);
  doc.text(
    `Seleccionados: ${filasOrdenadas.length}`,
    pageWidth - marginX - 3.5,
    marginTop + 4.8,
    { align: "right" },
  );
  doc.text(
    `Fecha emisión: ${fechaEmision}`,
    pageWidth - marginX - 3.5,
    marginTop + 9.3,
    { align: "right" },
  );

  // --- TOTALES SOLO DE LOS SELECCIONADOS ---
  const totales = filasOrdenadas.reduce(
    (acc, item) => ({
      sueldo: acc.sueldo + Number(item.sueldo || 0),
      asigFam: acc.asigFam + Number(item.asigFam || 0),
      otrosIngresos: acc.otrosIngresos + Number(item.otrosIngresos || 0),
      computable: acc.computable + Number(item.computable || 0),
      bruto: acc.bruto + Number(item.bruto || 0),
      bonif9: acc.bonif9 + Number(item.bonif9 || 0),
      descuentosPrestamo:
        acc.descuentosPrestamo + Number(item.descuentosPrestamo || 0),
      otrosDescuentos: acc.otrosDescuentos + Number(item.otrosDescuentos || 0),
      neta: acc.neta + Number(item.neta || 0),
    }),
    {
      sueldo: 0,
      asigFam: 0,
      otrosIngresos: 0,
      computable: 0,
      bruto: 0,
      bonif9: 0,
      descuentosPrestamo: 0,
      otrosDescuentos: 0,
      neta: 0,
    },
  );

  // --- CUERPO DE LA TABLA ---
  const body = filasOrdenadas.map((item, idx) => {
    const col = item.colaborador || {};

    return [
      String(idx + 1).padStart(3, "0"),
      "PEQUEÑA EMPRESA",
      col?.dni_colaborador || "-",
      `${col?.apellidos_colaborador || ""} ${col?.nombre_colaborador || ""}`
        .trim()
        .toUpperCase(),
      (col?.cargo_laboral?.cargo || "-").toUpperCase(),
      formatDatePdf(item.fechaIngreso || col?.contratos?.[0]?.fecha_inicio),
      formatMoney(item.sueldo),
      Number(item.asigFam || 0) > 0 ? formatMoney(item.asigFam) : "",
      Number(item.otrosIngresos || 0) > 0
        ? formatMoney(item.otrosIngresos)
        : "",
      formatMoney(item.computable),
      String(item.mesesLaborados ?? 0),
      String(item.diasLaborados ?? 0),
      formatMoney(item.bruto),
      formatMoney(item.bonif9),
      formatNegativeMoney(item.descuentosPrestamo, false),
      formatNegativeMoney(item.otrosDescuentos, false),
      formatMoney(item.neta),
      (col?.bco || "-").toUpperCase(),
      col?.nro_cuenta || "-",
    ];
  });

  // --- FILA DE TOTALES ---
  const foot = [
    [
      {
        content: "TOTALES",
        colSpan: 6,
        styles: {
          halign: "center",
          fillColor: [30, 58, 95],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
      },
      formatMoney(totales.sueldo),
      formatMoney(totales.asigFam),
      formatMoney(totales.otrosIngresos),
      formatMoney(totales.computable),
      { content: "", colSpan: 2, styles: { fillColor: [241, 245, 249] } },
      formatMoney(totales.bruto),
      formatMoney(totales.bonif9),
      {
        content: formatNegativeMoney(totales.descuentosPrestamo, true),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatNegativeMoney(totales.otrosDescuentos, true),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatMoney(totales.neta),
        styles: {
          fillColor: [253, 224, 71],
          textColor: [15, 23, 42],
          fontStyle: "bold",
        },
      },
      { content: "", colSpan: 2, styles: { fillColor: [241, 245, 249] } },
    ],
  ];

  doc.autoTable({
    startY: marginTop + 14,
    margin: { top: 4, left: marginX, right: marginX, bottom: 6 },
    tableWidth: usableWidth,
    theme: "grid",
    head: [
      [
        "N°",
        "REGIMEN\nLABORAL",
        "DOC.",
        "APELLIDOS Y NOMBRES",
        "CARGO",
        "FECHA DE\nINGRESO",
        "SUELDO",
        "ASIG.\nFAM",
        "OTROS\nINGR.",
        "COMPUT.",
        "MESES\nLAB.",
        "DIAS\nLAB.",
        "(BRUTO)",
        "BONIF.\n9%",
        "DESC.\nPREST.",
        "OTROS\nDESC.",
        "NETA",
        "BANCO",
        "N° CUENTA",
      ],
    ],
    body,
    foot,
    showFoot: "lastPage",
    styles: {
      font: "helvetica",
      fontSize: 5.6,
      cellPadding: { top: 1.1, right: 0.8, bottom: 1.1, left: 0.8 },
      valign: "middle",
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [30, 58, 95],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      fontSize: 5.2,
      cellPadding: { top: 1.4, right: 0.7, bottom: 1.4, left: 0.7 },
    },
    footStyles: {
      fillColor: [255, 255, 255],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      halign: "right",
      fontSize: 5.6,
      cellPadding: { top: 1.4, right: 0.8, bottom: 1.4, left: 0.8 },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    // Suma exacta: 291 mm
    columnStyles: {
      0: { cellWidth: 7.5, halign: "center", fontStyle: "bold" },
      1: { cellWidth: 16.5, halign: "center" },
      2: { cellWidth: 13.5, halign: "center" },
      3: { cellWidth: 37, halign: "left" },
      4: { cellWidth: 21.5, halign: "left" },
      5: { cellWidth: 14.5, halign: "center" },
      6: { cellWidth: 14, halign: "right" },
      7: { cellWidth: 12.5, halign: "right" },
      8: { cellWidth: 13.5, halign: "right" },
      9: { cellWidth: 14.5, halign: "right", fontStyle: "bold" },
      10: { cellWidth: 9.5, halign: "center" },
      11: { cellWidth: 9.5, halign: "center" },
      12: { cellWidth: 14, halign: "right" },
      13: { cellWidth: 13.5, halign: "right" },
      14: { cellWidth: 14.5, halign: "right", textColor: [185, 28, 28] },
      15: { cellWidth: 14.5, halign: "right", textColor: [185, 28, 28] },
      16: {
        cellWidth: 16,
        halign: "right",
        fontStyle: "bold",
        textColor: [15, 23, 42],
      },
      17: { cellWidth: 12.5, halign: "center" },
      18: { cellWidth: 22, halign: "center" },
    },
    didParseCell: (data) => {
      if (data.section === "head") {
        if (data.column.index === 10) {
          data.cell.styles.fillColor = [253, 230, 138];
          data.cell.styles.textColor = [15, 23, 42];
        }
        if (data.column.index === 14 || data.column.index === 15) {
          data.cell.styles.fillColor = [185, 28, 28];
          data.cell.styles.textColor = [255, 255, 255];
        }
      }
    },
  });

  // Numeración exacta de páginas al finalizar el renderizado
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 2.5,
      { align: "right" },
    );
  }

  const nombreArchivo = `Manifiesto_Gratificaciones_${periodo.replace(/\s+/g, "_")}.pdf`;
  doc.save(nombreArchivo);
};
