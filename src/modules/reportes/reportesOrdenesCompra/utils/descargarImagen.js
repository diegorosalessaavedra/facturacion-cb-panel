// html2canvas mide la línea base del texto con un gif de 1x1. Tailwind pone las
// imágenes en "block", la medida falla y el texto sale desplazado hacia abajo.
const ESTILO_MEDICION =
  'img[src^="data:image/gif;base64,R0lGODlhAQAB"] { display: inline !important; }';

// Los navegadores no generan canvas de más de ~16 000 px por lado: con muchas
// filas se reduce la escala para que la imagen no salga vacía.
const LADO_MAXIMO = 16000;
const ESCALA = 3;

export const descargarElementoComoImagen = async (elemento, nombreArchivo) => {
  const { default: html2canvas } = await import("html2canvas");
  const estilo = document.createElement("style");
  estilo.textContent = ESTILO_MEDICION;
  document.head.appendChild(estilo);

  let canvas;
  try {
    canvas = await html2canvas(elemento, {
      scale: Math.min(
        ESCALA,
        LADO_MAXIMO / Math.max(elemento.offsetHeight, elemento.offsetWidth),
      ),
      backgroundColor: "#ffffff",
      logging: false,
    });
  } finally {
    estilo.remove();
  }

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("No se pudo crear la imagen");

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
