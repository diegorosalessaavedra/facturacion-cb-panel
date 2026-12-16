import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { numberPeru } from "../../assets/onInputs";

export const generarPDFResumenPlanilla = (colaboradores = [], dataSemana) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const margin = 2;
  const pageWidth = doc.internal.pageSize.width;
  const divisorSemanas =
    Number(dataSemana?.totalSemanas) > 0 ? Number(dataSemana.totalSemanas) : 4;

  // --- HELPERS PARA DATOS ---
  const formatMoney = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num) || num === 0) return "S/ 0.00";
    if (num < 0) return `-S/ ${numberPeru(Math.abs(num))}`;
    return `S/ ${numberPeru(num)}`;
  };

  // --- 1. AGRUPAR COLABORADORES POR EMPRESA Y LUEGO POR RÉGIMEN ---
  const grupos = {};

  colaboradores.forEach((colab) => {
    const empresa = colab.empresa || "Sin Empresa";

    const esAdministrativo =
      colab.cargo_laboral?.agrupacion_cargo === "ADMINISTRATIVOS" ||
      colab.cargo_laboral_id === 2;
    const regimen =
      colab.regimen || (esAdministrativo ? "PLANILLA" : "LOCADOR");

    if (!grupos[empresa]) grupos[empresa] = {};
    if (!grupos[empresa][regimen]) grupos[empresa][regimen] = [];

    grupos[empresa][regimen].push(colab);
  });

  // --- 2. ITERAR SOBRE LOS GRUPOS PARA CREAR LAS HOJAS ---
  let isFirstPage = true;

  Object.keys(grupos).forEach((empresa) => {
    Object.keys(grupos[empresa]).forEach((regimen) => {
      const colabsGrupo = grupos[empresa][regimen];

      if (colabsGrupo.length === 0) return;

      if (!isFirstPage) {
        doc.addPage();
      }
      isFirstPage = false;

      let currentY = 4;
      const logoWidth = 25;
      const logoHeight = 22;
      let logoCargado = false;

      // --- LOGO CENTRADO ---
      try {
        const logoUrl =
          empresa === "Granjas Peruanas"
            ? "/logo.png"
            : empresa === "Multinacional Service"
              ? "/logoM.png"
              : "/logoDiego.png";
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

      // --- CABECERA ---
      const bannerHeight = 10;
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(margin, currentY, pageWidth - margin * 2, bannerHeight, "F");

      doc.setFontSize(10.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);

      const textoSemana = dataSemana
        ? `SEMANA ${dataSemana.numero_semana || ""} - ${dataSemana.mes_planilla?.mes || ""} ${dataSemana.year_planilla?.year || ""}`
        : "";

      doc.text(
        `RESUMEN DE PLANILLA - ${empresa.toUpperCase()} (${regimen}) | ${textoSemana}`,
        pageWidth / 2,
        currentY + 6.5,
        { align: "center" },
      );

      // Fecha de impresión
      currentY += bannerHeight + 3.5;
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Generado el: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
        pageWidth / 2,
        currentY,
        { align: "center" },
      );

      currentY += 3.5;

      // Acumulador de totales del grupo actual
      const totalesGrupo = {
        bruto: 0,
        asigFam: 0,
        onpAfp: 0,
        desc5ta: 0,
        descuentos: 0,
        tardanza: 0,
        totalPagar: 0,
        adicionales: 0,
      };

      // --- PREPARAR FILAS DE ESTE GRUPO (16 columnas, igual que FilaPrincipal + Adicionales) ---
      const tableRows = colabsGrupo.map((colab) => {
        const esAdministrativo =
          colab.cargo_laboral?.agrupacion_cargo === "ADMINISTRATIVOS" ||
          colab.cargo_laboral_id === 2;

        // Toma los totales de administrativos u operativos según el grupo
        const totalesAdmin = colab.totales_asistencia_administrativas?.[0];
        const totalesOper = colab.totales_asistencia_operativas?.[0];
        const totales = esAdministrativo
          ? totalesAdmin || totalesOper || null
          : totalesOper || totalesAdmin || null;

        const salarioBruto = Number(totales?.salario_total) || 0;
        const asigFamiliarBase = Number(colab.asignacion_familiar) || 0;

        // Misma lógica de FilaPrincipal: admin divide entre divisorSemanas, operativo entre 4
        const montoAsignacionFamiliar = esAdministrativo
          ? asigFamiliarBase / divisorSemanas
          : asigFamiliarBase / 4;

        const pensionEncontrada = [
          colab.afp_integra,
          colab.afp_prima,
          colab.afp_horizonte,
          colab.afp_profuturo,
          colab.afp_habitat,
          colab.onp,
        ].find((monto) => Number(monto) > 0);

        const porcentajePension = Number(pensionEncontrada) || 0;
        const salarioAfp = salarioBruto + montoAsignacionFamiliar;
        const montoPension = (salarioAfp * porcentajePension) / 100;

        // 5ta categoría (soporta tanto objeto como arreglo según asociación hasOne/hasMany)
        const periodo5ta = Array.isArray(colab.periodos5ta)
          ? colab.periodos5ta[0]
          : colab.periodos5ta;
        const descuentos_5ta =
          (Number(periodo5ta?.retencion_5ta) || 0) / divisorSemanas;

        // Descuentos por préstamos (cronograma_pagos)
        const prestamos = Array.isArray(colab.cronograma_pagos)
          ? colab.cronograma_pagos
          : [];
        const descuentos = prestamos.reduce(
          (acc, pago) => acc + (Number(pago.importe_cuota) || 0),
          0,
        );

        // Descuento por tardanza
        const descuentos_tardanza = Number(totales?.descuento_tardanza) || 0;

        const totalPagar =
          salarioBruto +
          montoAsignacionFamiliar -
          montoPension -
          descuentos -
          descuentos_5ta -
          descuentos_tardanza;

        const adicionales = Number(totales?.adicionales_total) || 0;
        const numeroDestino =
          totales?.numero_destino && String(totales.numero_destino) !== "0"
            ? String(totales.numero_destino)
            : "Sin número";

        // Sumar al pie de tabla del grupo
        totalesGrupo.bruto += salarioBruto;
        totalesGrupo.asigFam += montoAsignacionFamiliar;
        totalesGrupo.onpAfp += montoPension;
        totalesGrupo.desc5ta += descuentos_5ta;
        totalesGrupo.descuentos += descuentos;
        totalesGrupo.tardanza += descuentos_tardanza;
        totalesGrupo.totalPagar += totalPagar;
        totalesGrupo.adicionales += adicionales;

        const grupo = esAdministrativo ? "ADMINISTRATIVOS" : "OPERATIVOS";
        const nombreCompleto =
          `${colab.apellidos_colaborador || ""} ${colab.nombre_colaborador || ""}`.trim();

        return [
          regimen,
          grupo,
          nombreCompleto,
          colab.dni_colaborador || "-",
          colab.bco || "SIN BANCO",
          colab.nro_cuenta || "SIN CUENTA",
          formatMoney(salarioBruto),
          formatMoney(montoAsignacionFamiliar),
          formatMoney(montoPension),
          formatMoney(descuentos_5ta),
          formatMoney(descuentos),
          formatMoney(descuentos_tardanza),
          formatMoney(totalPagar),
          "", // Columna espaciadora (índice 13)
          formatMoney(adicionales),
          numeroDestino,
        ];
      });

      // --- FILA DE TOTALES GENERALES POR HOJA ---
      const footRows = [
        [
          {
            content: "TOTALES GENERALES:",
            colSpan: 6,
            styles: {
              halign: "right",
              fillColor: [30, 41, 59],
              textColor: [255, 255, 255],
              fontStyle: "bold",
            },
          },
          {
            content: formatMoney(totalesGrupo.bruto),
            styles: { textColor: [74, 222, 128] },
          },
          {
            content: formatMoney(totalesGrupo.asigFam),
            styles: { textColor: [74, 222, 128] },
          },
          {
            content: formatMoney(totalesGrupo.onpAfp),
            styles: { textColor: [248, 113, 113] },
          },
          {
            content: formatMoney(totalesGrupo.desc5ta),
            styles: { textColor: [248, 113, 113] },
          },
          {
            content: formatMoney(totalesGrupo.descuentos),
            styles: { textColor: [248, 113, 113] },
          },
          {
            content: formatMoney(totalesGrupo.tardanza),
            styles: { textColor: [248, 113, 113] },
          },
          {
            content: formatMoney(totalesGrupo.totalPagar),
            styles: { textColor: [251, 191, 36], fontStyle: "bold" },
          },
          {
            content: "",
            styles: { fillColor: [255, 255, 255] },
          },
          {
            content: formatMoney(totalesGrupo.adicionales),
            styles: { textColor: [74, 222, 128] },
          },
          {
            content: "",
            styles: { fillColor: [30, 41, 59] },
          },
        ],
      ];

      // --- DIBUJAR TABLA PARA ESTA HOJA ---
      doc.autoTable({
        startY: currentY,
        margin: { top: 4, left: margin, right: margin, bottom: 10 },
        head: [
          [
            "REGIMEN",
            "GRUPO",
            "APELLIDOS Y NOMBRES",
            "DNI",
            "BCO",
            "Nº CUENTA BCO",
            "+ BRUTO",
            "+ ASIG.\nFAM",
            "- ONP\nAFP",
            "- DESC\n5TA",
            "- DESC.",
            "- DESC.\nTARDANZA",
            "= TOTAL\nPOR PAGAR",
            "", // Spacer (13)
            "+ ADIC.",
            "Nº DESTINO",
          ],
        ],
        body: tableRows,
        foot: footRows,
        showFoot: "lastPage",
        theme: "plain",
        headStyles: {
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 5.8,
          halign: "center",
          valign: "middle",
          cellPadding: { top: 2, right: 0.7, bottom: 2, left: 0.7 },
        },
        footStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 5.8,
          halign: "right",
          valign: "middle",
          cellPadding: { top: 2, right: 0.8, bottom: 2, left: 0.8 },
        },
        styles: {
          fontSize: 5.6,
          cellPadding: { top: 2, right: 0.8, bottom: 2, left: 0.8 },
          valign: "middle",
          halign: "center",
          textColor: [71, 85, 105],
          overflow: "linebreak",
        },
        columnStyles: {
          0: { cellWidth: 19 }, // REGIMEN
          1: { cellWidth: 17 }, // GRUPO
          2: { halign: "left", cellWidth: "auto" }, // APELLIDOS Y NOMBRES
          3: { cellWidth: 14 }, // DNI
          4: { cellWidth: 12 }, // BCO
          5: { cellWidth: 21 }, // Nº CUENTA BCO
          6: { halign: "right", cellWidth: "wrap" }, // BRUTO
          7: { halign: "right", cellWidth: "wrap" }, // ASIG. FAM
          8: { halign: "right", cellWidth: "wrap" }, // ONP - AFP
          9: { halign: "right", cellWidth: "wrap" }, // DESC 5TA
          10: { halign: "right", cellWidth: "wrap" }, // DESCUENTOS
          11: { halign: "right", cellWidth: "wrap" }, // DESC. TARDANZA
          12: { halign: "right", fontStyle: "bold", cellWidth: "wrap" }, // TOTAL POR PAGAR
          13: { cellWidth: 2.5 }, // Spacer
          14: { halign: "right", cellWidth: "wrap" }, // ADICIONALES
          15: { cellWidth: 16 }, // Nº DESTINO
        },
        didParseCell: (data) => {
          if (data.section === "head") {
            data.cell.styles.lineWidth = 0;
            if (data.column.index >= 0 && data.column.index <= 5) {
              data.cell.styles.fillColor = [30, 41, 59];
            } else if (data.column.index >= 6 && data.column.index <= 11) {
              data.cell.styles.fillColor = [34, 197, 94];
            } else if (data.column.index === 12) {
              data.cell.styles.fillColor = [245, 158, 11];
            } else if (data.column.index === 13) {
              data.cell.styles.fillColor = [255, 255, 255];
            } else if (data.column.index >= 14) {
              data.cell.styles.fillColor = [30, 41, 59];
            }
          }

          if (data.section === "body") {
            if (data.column.index !== 13) {
              data.cell.styles.lineWidth = { bottom: 0.1 };
              data.cell.styles.lineColor = [203, 213, 225];
            }

            if (data.column.index === 1) {
              if (data.cell.raw === "ADMINISTRATIVOS") {
                data.cell.styles.textColor = [147, 51, 234];
                data.cell.styles.fontStyle = "bold";
              } else if (data.cell.raw === "OPERATIVOS") {
                data.cell.styles.textColor = [234, 88, 12];
                data.cell.styles.fontStyle = "bold";
              }
            }

            if (
              data.cell.raw === "S/ 0.00" ||
              data.cell.raw === "-" ||
              data.cell.raw === "SIN BANCO" ||
              data.cell.raw === "SIN CUENTA" ||
              data.cell.raw === "Sin número"
            ) {
              data.cell.styles.textColor = [156, 163, 175];
            }

            if (data.column.index === 12 && data.cell.raw !== "S/ 0.00") {
              data.cell.styles.textColor = [15, 23, 42];
            }
          }
        },
      });
    });
  });

  // --- PIE DE PÁGINA (Paginación final) ---
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth - margin,
      doc.internal.pageSize.height - 5,
      { align: "right" },
    );
  }

  // --- DESCARGA ---
  const nombreDescarga = dataSemana?.numero_semana
    ? `Resumen_Planilla_Semana_${dataSemana.numero_semana}.pdf`
    : "Resumen_Planilla.pdf";

  doc.save(nombreDescarga);
};
