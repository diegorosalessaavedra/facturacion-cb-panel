import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { abreviarGrupo } from "../abreviarGrupo";

const formatMoney = (amount) =>
  `S/ ${Number(amount || 0).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatFechaCorta = (fecha) => {
  if (!fecha) return "";
  const soloFecha = String(fecha).split("T")[0];
  const partes = soloFecha.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return soloFecha;
};

export const generarPDFManifiestoPlanilla = (
  selectDatosPdf = [],
  dataSemana = {},
  dias = [],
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

  const numSemana = dataSemana?.numero_semana
    ? `SEMANA ${dataSemana.numero_semana}`
    : "";
  const mes = dataSemana?.mes_planilla?.mes?.trim().toUpperCase() || "";
  const year = dataSemana?.year_planilla?.year || "";
  const rangoDias =
    dias && dias.length > 0
      ? `${formatFechaCorta(dias[0]?.dia_plantilla)} - ${formatFechaCorta(
          dias[dias.length - 1]?.dia_plantilla,
        )}`
      : "";

  const fechaEmision = new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // --- ENCABEZADO COMPACTO ---
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(marginX, marginTop, usableWidth, 12, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("MANIFIESTO DE PLANILLA", marginX + 3.5, marginTop + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  const subtitulo = [
    [numSemana, mes, year].filter(Boolean).join(" - "),
    rangoDias ? `DEL ${rangoDias}` : "",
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
      bruto: acc.bruto + Number(item.bruto || 0),
      asigFam: acc.asigFam + Number(item.asigFam || 0),
      onpAfp: acc.onpAfp + Number(item.onpAfp || 0),
      descuentos_5ta: acc.descuentos_5ta + Number(item.descuentos_5ta || 0),
      descuentos: acc.descuentos + Number(item.descuentos || 0),
      descuentos_tardanza:
        acc.descuentos_tardanza + Number(item.descuentos_tardanza || 0),
      totalPagar: acc.totalPagar + Number(item.totalPagar || 0),
      adicionales: acc.adicionales + Number(item.adicionales || 0),
    }),
    {
      bruto: 0,
      asigFam: 0,
      onpAfp: 0,
      descuentos_5ta: 0,
      descuentos: 0,
      descuentos_tardanza: 0,
      totalPagar: 0,
      adicionales: 0,
    },
  );

  // --- CUERPO DE LA TABLA (16 columnas, sin validación) ---
  const body = filasOrdenadas.map((item, idx) => {
    const col = item.colaborador || {};

    return [
      String(idx + 1).padStart(3, "0"),
      (col?.regimen || "-").toUpperCase(),
      abreviarGrupo(col?.cargo_laboral?.agrupacion_cargo),
      `${col?.apellidos_colaborador || ""} ${col?.nombre_colaborador || ""}`
        .trim()
        .toUpperCase(),
      col?.dni_colaborador || "-",
      (col?.bco || "-").toUpperCase(),
      col?.nro_cuenta || "-",
      formatMoney(item.bruto),
      formatMoney(item.asigFam),
      formatMoney(item.onpAfp),
      formatMoney(item.descuentos_5ta),
      formatMoney(item.descuentos),
      formatMoney(item.descuentos_tardanza),
      formatMoney(item.totalPagar),
      formatMoney(item.adicionales),
      item.numeroDestino || "-",
    ];
  });

  // --- FILA DE TOTALES ---
  const foot = [
    [
      {
        content: "TOTALES",
        colSpan: 7,
        styles: {
          halign: "center",
          fillColor: [15, 23, 42],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
      },
      {
        content: formatMoney(totales.bruto),
        styles: { textColor: [21, 128, 61] },
      },
      {
        content: formatMoney(totales.asigFam),
        styles: { textColor: [21, 128, 61] },
      },
      {
        content: formatMoney(totales.onpAfp),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatMoney(totales.descuentos_5ta),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatMoney(totales.descuentos),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatMoney(totales.descuentos_tardanza),
        styles: { textColor: [185, 28, 28] },
      },
      {
        content: formatMoney(totales.totalPagar),
        styles: {
          fillColor: [253, 224, 71],
          textColor: [15, 23, 42],
          fontStyle: "bold",
        },
      },
      {
        content: formatMoney(totales.adicionales),
        styles: { textColor: [21, 128, 61] },
      },
      {
        content: "",
        styles: { fillColor: [241, 245, 249] },
      },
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
        "REGIMEN",
        "GRUPO",
        "APELLIDOS Y NOMBRES",
        "DNI",
        "BCO",
        "N° CUENTA",
        "+ BRUTO",
        "+ ASIG.\nFAM",
        "- ONP\nAFP",
        "- DESC\n5TA",
        "- DESC.",
        "- DESC.\nTARDANZA",
        "= TOTAL\nPOR PAGAR",
        "+ ADIC.",
        "N° DESTINO",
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
      fillColor: [15, 23, 42],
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
      1: { cellWidth: 23, halign: "center" },
      2: { cellWidth: 19, halign: "center" },
      3: { cellWidth: 44, halign: "left" },
      4: { cellWidth: 14.5, halign: "center" },
      5: { cellWidth: 12, halign: "center" },
      6: { cellWidth: 26, halign: "center" },
      7: { cellWidth: 15.5, halign: "right" },
      8: { cellWidth: 14.5, halign: "right" },
      9: { cellWidth: 15, halign: "right" },
      10: { cellWidth: 14.5, halign: "right" },
      11: { cellWidth: 15.5, halign: "right" },
      12: { cellWidth: 15.5, halign: "right" },
      13: {
        cellWidth: 17.5,
        halign: "right",
        fontStyle: "bold",
        textColor: [15, 23, 42],
      },
      14: { cellWidth: 16, halign: "right" },
      15: { cellWidth: 21, halign: "center" },
    },
    didParseCell: (data) => {
      if (data.section === "head") {
        // Columnas financieras (BRUTO a DESC. TARDANZA) en verde
        if (data.column.index >= 7 && data.column.index <= 12) {
          data.cell.styles.fillColor = [22, 163, 74]; // green-600
          data.cell.styles.textColor = [255, 255, 255];
        }
        // Columnas TOTAL POR PAGAR y ADIC. en ámbar
        if (data.column.index === 13 || data.column.index === 14) {
          data.cell.styles.fillColor = [245, 158, 11]; // amber-500
          data.cell.styles.textColor = [255, 255, 255];
        }
      }
    },
  });

  // Numeración exacta de páginas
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

  const etiquetaArchivo = [numSemana.replace(/\s+/g, "_"), mes, year]
    .filter(Boolean)
    .join("_");
  doc.save(`Manifiesto_Planilla_${etiquetaArchivo || "Resumen"}.pdf`);
};
