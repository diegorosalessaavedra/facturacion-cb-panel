import { LOGO_EMPRESA } from "./logoEmpresa";

const ALTO_LINEA = 3;

// Dibuja el logo dentro del recuadro indicado sin deformarlo. Si no se puede
// cargar, el PDF se genera igual, sin logo.
export const agregarLogo = (doc, x, y, anchoMax, altoMax) => {
  try {
    const { width, height, fileType } = doc.getImageProperties(LOGO_EMPRESA);
    const escala = Math.min(anchoMax / width, altoMax / height);
    const ancho = width * escala;
    const alto = height * escala;
    doc.addImage(
      LOGO_EMPRESA,
      fileType,
      x,
      y + (altoMax - alto) / 2,
      ancho,
      alto,
    );
  } catch (error) {
    console.error("No se pudo cargar el logo de la empresa:", error);
  }
};

/**
 * Bloque de datos (cliente o proveedor) con fondo gris. Crece según el texto,
 * para que direcciones u observaciones largas no tapen la tabla de productos.
 * Las filas son [etiqueta, valor, anchoDelValor?]. Devuelve la Y inferior.
 */
export const dibujarBloqueDatos = (
  doc,
  { x, y, ancho, izquierda, derecha },
) => {
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");

  const medir = (filas, xEtiqueta, xValor, anchoValor) => {
    let yFila = y + 5;
    const medidas = filas.map(([etiqueta, valor, anchoPropio]) => {
      const lineas = doc.splitTextToSize(
        String(valor || "N/A"),
        anchoPropio || anchoValor,
      );
      const fila = { etiqueta, lineas, xEtiqueta, xValor, y: yFila };
      yFila += lineas.length * ALTO_LINEA + 1;
      return fila;
    });
    return { medidas, fin: yFila };
  };

  const xDerecha = x + ancho - 55;
  const colIzquierda = medir(izquierda, x + 4, x + 26, 100);
  const colDerecha = medir(derecha, xDerecha, xDerecha + 27, 27);
  const fin = Math.max(colIzquierda.fin, colDerecha.fin);

  doc.setFillColor(248, 250, 252);
  doc.rect(x, y, ancho, fin - y, "F");
  doc.setTextColor(15, 23, 42);

  [...colIzquierda.medidas, ...colDerecha.medidas].forEach((fila) => {
    doc.setFont("helvetica", "bold");
    doc.text(fila.etiqueta, fila.xEtiqueta, fila.y);
    doc.setFont("helvetica", "normal");
    fila.lineas.forEach((linea, i) =>
      doc.text(linea, fila.xValor, fila.y + i * ALTO_LINEA),
    );
  });

  return fin;
};

// Orden SUNAT: RUC|tipo|serie|número|IGV|total|fecha|tipoDoc|nroDoc|hash
const CODIGOS_NOTA = { "NOTA DE CREDITO": "07", "NOTA DE DEBITO": "08" };

/**
 * Completa los datos que faltan en los QR ya guardados: se registraron sin RUC
 * del emisor ni fecha, y las notas con su nombre en lugar del código.
 */
export const obtenerContenidoQr = (qrContent, fechaEmision) => {
  if (!qrContent) return null;

  const partes = qrContent.split("|");
  const ruc = (import.meta.env.VITE_RUC || "").match(/\d{11}/)?.[0];

  partes[0] = partes[0] || ruc || "";
  partes[1] = CODIGOS_NOTA[partes[1]] || partes[1];
  partes[6] = partes[6] || fechaEmision || "";

  return partes.join("|");
};
