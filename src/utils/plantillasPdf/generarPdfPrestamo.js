import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { numberPeru } from "../../assets/onInputs";

const EMPRESAS_CONFIG = {
  "Granjas Peruanas": {
    nombre: "GRANJAS PERUANAS CHICKENBABY",
    logo: "/logo.jpg", // Cambia por la ruta del logo de Granjas Peruanas
  },
  "Multinacional Service": {
    nombre: "MULTINACIONAL SERVICE CORP S.A.C.",
    logo: "/logoM.png", // Cambia por la ruta del logo de Multinacional Service
  },
  "Diego Rosales": {
    nombre: "DIEGO  ROSALES",
    logo: "/logoDiego.png", // Cambia por la ruta del logo de Diego Rosales
  },
};

export const generarPDFPrestamo = (prestamo) => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const margin = 12;
  const pageWidth = doc.internal.pageSize.width;
  let currentY = 12;

  const empresaKey = prestamo?.colaborador?.empresa || "";
  const empresaInfo = EMPRESAS_CONFIG[empresaKey] || {
    nombre: empresaKey ? empresaKey.toUpperCase() : "EMPRESA",
    logo: import.meta.env.VITE_LOGO || "/logo.jpg",
  };

  // --- 1. LOGO A LA IZQUIERDA SEGÚN EMPRESA ---
  try {
    const logoUrl = empresaInfo.logo || import.meta.env.VITE_LOGO;
    const logoWidth = 34;
    const logoHeight = 26;
    doc.addImage(logoUrl, "JPEG", margin, currentY, logoWidth, logoHeight);
  } catch (error) {
    console.warn("No se pudo cargar el logo", error);
  }

  // Fecha de impresión discreta a la derecha
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generado el: ${new Date().toLocaleDateString("es-PE")} ${new Date().toLocaleTimeString("es-PE")}`,
    pageWidth - margin,
    currentY + 5,
    { align: "right" },
  );

  // --- 2. BARRA AZUL: PRESTAMO - [NOMBRE DE LA EMPRESA] ---
  currentY += 34;

  const blueHeader = [91, 155, 213]; // Azul del formato
  doc.setFillColor(...blueHeader);
  doc.rect(margin, currentY, pageWidth - margin * 2, 10, "F");

  const tituloTipo = prestamo?.tipo_prestamo || "PRESTAMO";
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text(
    `${tituloTipo} - ${empresaInfo.nombre}`,
    pageWidth / 2,
    currentY + 6.8,
    { align: "center" },
  );

  // --- 3. CÁLCULO DEL MONTO TOTAL ---
  const totalDesembolso =
    prestamo?.cronograma?.reduce(
      (acc, cuota) => acc + Number(cuota.importe_cuota || 0),
      0,
    ) || 0;

  const nombreTrabajador = prestamo?.colaborador
    ? `${prestamo.colaborador.apellidos_colaborador || ""} ${prestamo.colaborador.nombre_colaborador || ""}`.trim()
    : "-";

  const dniTrabajador = prestamo?.colaborador?.dni_colaborador || "-";
  const nroCuenta = prestamo?.colaborador?.nro_cuenta || "-";
  const montoFormateado = `S/ ${numberPeru(totalDesembolso)}`;

  // --- 4. TABLA PRINCIPAL + FILA DE TOTALES ---
  currentY += 14;

  doc.autoTable({
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "grid",
    head: [["DOC.", "N° DOCUMENTO", "TRABAJADOR", "N° CUENTA BCO", "IMPORTE"]],
    body: [
      ["DNI", dniTrabajador, nombreTrabajador, nroCuenta, montoFormateado],
      [
        {
          content: "",
          colSpan: 3,
          styles: {
            fillColor: [255, 255, 255],
            lineWidth: 0,
          },
        },
        {
          content: "TOTALES",
          styles: {
            fillColor: blueHeader,
            textColor: [255, 255, 255],
            fontStyle: "bold",
            halign: "right",
            lineColor: [0, 0, 0],
            lineWidth: 0.3,
          },
        },
        {
          content: montoFormateado,
          styles: {
            fillColor: blueHeader,
            textColor: [255, 255, 255],
            fontStyle: "bold",
            halign: "right",
            lineColor: [0, 0, 0],
            lineWidth: 0.3,
          },
        },
      ],
    ],
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      fontSize: 9,
      halign: "center",
      valign: "middle",
      lineColor: [0, 0, 0],
      lineWidth: 0.3,
    },
    styles: {
      fontSize: 9,
      textColor: [0, 0, 0],
      valign: "middle",
      halign: "center",
      cellPadding: 3,
      lineColor: [0, 0, 0],
      lineWidth: 0.3,
    },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 38 },
      2: { cellWidth: "auto" },
      3: { cellWidth: 55 },
      4: { cellWidth: 38, halign: "right" },
    },
  });

  const nombreArchivo = `Descuento_${nombreTrabajador}_${dniTrabajador || "SN"}.pdf`;
  doc.save(nombreArchivo);
};
