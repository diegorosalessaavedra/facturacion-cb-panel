import { jsPDF } from "jspdf";
import "jspdf-autotable";

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const round2 = (value) =>
  Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const formatMoney = (amount) => {
  const num = toNumber(amount);
  if (num === 0) return "S/ 0.00";
  const formatted = Math.abs(num).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return num < 0 ? `-S/ ${formatted}` : `S/ ${formatted}`;
};

const formatNegativeMoney = (amount) => {
  const num = Math.abs(toNumber(amount));
  if (num === 0) return "S/ 0.00";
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

const obtenerLogoEmpresa = (empresa) => {
  if (empresa === "Granjas Peruanas") return "/logo.png";
  if (empresa === "Multinacional Service") return "/logoM.png";
  return "/logoDiego.png";
};

export const generarPDFResumenGratificaciones = (
  colaboradores = [],
  dataSemana = {},
) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210 mm
  const marginX = 3;
  const usableWidth = pageWidth - marginX * 2; // 291 mm

  const periodo = obtenerPeriodoTitulo(dataSemana);
  const fechaEmision = `${new Date().toLocaleDateString("es-PE")} ${new Date().toLocaleTimeString("es-PE")}`;

  // --- 1. AGRUPAR COLABORADORES POR EMPRESA (una tabla por empresa) ---
  const gruposPorEmpresa = {};

  colaboradores.forEach((colab) => {
    const empresa = colab.empresa || "Sin Empresa";
    if (!gruposPorEmpresa[empresa]) {
      gruposPorEmpresa[empresa] = [];
    }
    gruposPorEmpresa[empresa].push(colab);
  });

  const empresas = Object.keys(gruposPorEmpresa);

  // --- 2. GENERAR UNA HOJA/TABLA POR CADA EMPRESA ---
  empresas.forEach((empresa, empresaIdx) => {
    const colabsEmpresa = gruposPorEmpresa[empresa];
    if (!colabsEmpresa || colabsEmpresa.length === 0) return;

    if (empresaIdx > 0) {
      doc.addPage();
    }

    let currentY = 4;
    const logoWidth = 25;
    const logoHeight = 22;
    let logoCargado = false;

    // Logo centrado por empresa
    try {
      const logoUrl = obtenerLogoEmpresa(empresa);
      const xCentered = pageWidth / 2 - logoWidth / 2;
      if (logoUrl) {
        doc.addImage(
          logoUrl,
          "PNG",
          xCentered,
          currentY,
          logoWidth,
          logoHeight,
        );
        logoCargado = true;
      }
    } catch (error) {
      console.warn("No se pudo cargar el logo", error);
    }

    // Baja siempre por debajo del alto real del logo + 3 mm de separación
    if (logoCargado) {
      currentY += logoHeight + 3;
    }

    // Cabecera de la empresa
    const bannerHeight = 9.5;
    doc.setFillColor(30, 58, 95); // #1e3a5f
    doc.rect(marginX, currentY, usableWidth, bannerHeight, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `RESUMEN DE GRATIFICACIONES - ${empresa.toUpperCase()} | ${periodo}`,
      pageWidth / 2,
      currentY + 6.2,
      { align: "center" },
    );

    currentY += bannerHeight + 3.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Colaboradores: ${colabsEmpresa.length}   |   Generado el: ${fechaEmision}`,
      pageWidth / 2,
      currentY,
      { align: "center" },
    );

    currentY += 3;

    // Acumuladores de totales para esta empresa
    const totalesEmpresa = {
      sueldo: 0,
      asigFam: 0,
      otrosIngresos: 0,
      computable: 0,
      bruto: 0,
      bonif9: 0,
      descuentosPrestamo: 0,
      otrosDescuentos: 0,
      neta: 0,
    };

    // --- FILAS DE LA TABLA (19 columnas exactas de FilaPrincipalGratificaciones) ---
    const body = colabsEmpresa.map((colab, idx) => {
      const gratificacion = colab.gratificacion || {};
      const prestamos = Array.isArray(colab.prestamos) ? colab.prestamos : [];

      const sueldo = toNumber(
        colab?.sueldos?.[0]?.sueldo ??
          colab?.sueldos?.[0]?.monto ??
          colab?.sueldo ??
          0,
      );
      const asigFam = toNumber(colab?.asignacion_familiar);
      const otrosIngresos = toNumber(gratificacion?.otros_ingresos);

      const computable = round2(sueldo + asigFam + otrosIngresos);
      const mesesNum = Math.min(
        Math.max(toNumber(gratificacion?.meses_laborados), 0),
        6,
      );
      const diasLaborados = mesesNum * 30;

      const bruto = round2((computable / 2) * (mesesNum / 6));
      const bonif9 = round2(bruto * 0.09);

      const descuentosPrestamo = round2(
        prestamos.reduce((acc, pago) => acc + toNumber(pago.importe_cuota), 0),
      );
      const otrosDescuentos = toNumber(gratificacion?.otros_descuentos);

      const neta = round2(
        bruto + bonif9 - descuentosPrestamo - otrosDescuentos,
      );

      // Sumar al total de la empresa
      totalesEmpresa.sueldo = round2(totalesEmpresa.sueldo + sueldo);
      totalesEmpresa.asigFam = round2(totalesEmpresa.asigFam + asigFam);
      totalesEmpresa.otrosIngresos = round2(
        totalesEmpresa.otrosIngresos + otrosIngresos,
      );
      totalesEmpresa.computable = round2(
        totalesEmpresa.computable + computable,
      );
      totalesEmpresa.bruto = round2(totalesEmpresa.bruto + bruto);
      totalesEmpresa.bonif9 = round2(totalesEmpresa.bonif9 + bonif9);
      totalesEmpresa.descuentosPrestamo = round2(
        totalesEmpresa.descuentosPrestamo + descuentosPrestamo,
      );
      totalesEmpresa.otrosDescuentos = round2(
        totalesEmpresa.otrosDescuentos + otrosDescuentos,
      );
      totalesEmpresa.neta = round2(totalesEmpresa.neta + neta);

      const fechaIngreso = colab?.contratos?.[0]?.fecha_inicio || "-";

      return [
        String(idx + 1).padStart(3, "0"),
        "PEQUEÑA EMPRESA",
        colab?.dni_colaborador || "-",
        `${colab?.apellidos_colaborador || ""} ${colab?.nombre_colaborador || ""}`
          .trim()
          .toUpperCase(),
        (colab?.cargo_laboral?.cargo || "-").toUpperCase(),
        formatDatePdf(fechaIngreso),
        formatMoney(sueldo),
        formatMoney(asigFam),
        formatMoney(otrosIngresos),
        formatMoney(computable),
        String(mesesNum),
        String(diasLaborados),
        formatMoney(bruto),
        formatMoney(bonif9),
        formatNegativeMoney(descuentosPrestamo),
        formatNegativeMoney(otrosDescuentos),
        formatMoney(neta),
        (colab?.bco || "-").toUpperCase(),
        colab?.nro_cuenta || "-",
      ];
    });

    // --- FILA DE TOTALES DE LA EMPRESA ---
    const foot = [
      [
        {
          content: `TOTALES - ${empresa.toUpperCase()}`,
          colSpan: 6,
          styles: {
            halign: "center",
            fillColor: [30, 58, 95],
            textColor: [255, 255, 255],
            fontStyle: "bold",
          },
        },
        formatMoney(totalesEmpresa.sueldo),
        formatMoney(totalesEmpresa.asigFam),
        formatMoney(totalesEmpresa.otrosIngresos),
        formatMoney(totalesEmpresa.computable),
        { content: "", colSpan: 2, styles: { fillColor: [241, 245, 249] } },
        formatMoney(totalesEmpresa.bruto),
        formatMoney(totalesEmpresa.bonif9),
        {
          content: formatNegativeMoney(totalesEmpresa.descuentosPrestamo),
          styles: { textColor: [185, 28, 28] },
        },
        {
          content: formatNegativeMoney(totalesEmpresa.otrosDescuentos),
          styles: { textColor: [185, 28, 28] },
        },
        {
          content: formatMoney(totalesEmpresa.neta),
          styles: {
            fillColor: [253, 224, 71], // yellow-300
            textColor: [15, 23, 42],
            fontStyle: "bold",
          },
        },
        { content: "", colSpan: 2, styles: { fillColor: [241, 245, 249] } },
      ],
    ];

    doc.autoTable({
      startY: currentY,
      margin: { top: 4, left: marginX, right: marginX, bottom: 7 },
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
        0: { cellWidth: 7, halign: "center", fontStyle: "bold" },
        1: { cellWidth: 16.5, halign: "center" },
        2: { cellWidth: 13.5, halign: "center" },
        3: { cellWidth: 37.5, halign: "left" },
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
            data.cell.styles.fillColor = [253, 230, 138]; // amber-200
            data.cell.styles.textColor = [15, 23, 42];
          }
          if (data.column.index === 14 || data.column.index === 15) {
            data.cell.styles.fillColor = [185, 28, 28]; // red-700
            data.cell.styles.textColor = [255, 255, 255];
          }
        }

        if (data.section === "body") {
          if (data.cell.raw === "S/ 0.00" || data.cell.raw === "-") {
            data.cell.styles.textColor = [156, 163, 175];
          }
        }
      },
    });
  });

  // Numeración final de páginas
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

  doc.save(`Resumen_Gratificaciones_${periodo.replace(/\s+/g, "_")}.pdf`);
};
