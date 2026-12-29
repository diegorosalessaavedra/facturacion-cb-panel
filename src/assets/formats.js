export const formatNumber = (num) =>
  Number(num)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const formatWithLeadingZeros = (number, length) => {
  return number?.toString().padStart(length, "0");
};

export const formatNumberSinDecimales = (num) =>
  Number(num)
    .toFixed(0)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const formatearMontoPe = (monto) => {
  const numero = Number(monto);
  if (isNaN(numero)) return monto;
  return numero.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Cantidades: separador de miles y decimales solo si existen
// (1000.00 -> "1,000", 2.50 -> "2.5")
export const formatCantidad = (cantidad) =>
  Number(cantidad || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

// Precios en formularios: separador de miles y de 2 a 5 decimales, para no
// ocultar la precisión con la que se registró el precio
export const formatPrecio = (precio) =>
  Number(precio || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 5,
  });
