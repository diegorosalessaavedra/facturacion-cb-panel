import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Spinner } from "@nextui-org/react";
import axios from "axios";
import { FaFileDownload } from "react-icons/fa";
import plantillaComprobantePdf from "../../../assets/ComprobantePdf";
import { LOGO_EMPRESA } from "../../../assets/logoEmpresa";
import { formatNumber } from "../../../assets/formats";
import formatDate from "../../../hooks/FormatDate";
import { botonColor } from "../../../assets/classNames";

const DescargarComprobante = () => {
  const { id, firma } = useParams();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");
  const [descargando, setDescargando] = useState(false);
  const yaDescargo = useRef(false);

  const descargar = useCallback(async (data) => {
    setDescargando(true);
    try {
      await plantillaComprobantePdf(
        data.comprobanteElectronico,
        data.cuentasBancarias,
        { abrirVentana: false },
      );
    } catch (err) {
      console.error("Error al generar el PDF:", err);
      setError("No se pudo generar el PDF. Inténtalo nuevamente.");
    } finally {
      setDescargando(false);
    }
  }, []);

  useEffect(() => {
    const url = `${
      import.meta.env.VITE_URL_API
    }/comprobantes/comprobante-electronico/publico/${id}/${firma}`;

    axios
      .get(url)
      .then((res) => {
        setDatos(res.data);
        if (yaDescargo.current) return;
        yaDescargo.current = true;
        descargar(res.data);
      })
      .catch((err) =>
        setError(
          err.response?.status === 404
            ? "El enlace no es válido o el comprobante no existe."
            : "No se pudo cargar el comprobante. Revisa tu conexión e inténtalo nuevamente.",
        ),
      );
  }, [id, firma, descargar]);

  const comprobante = datos?.comprobanteElectronico;

  return (
    <main className="w-full min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-sm p-6 flex flex-col items-center gap-5 text-center">
        <img
          className="h-20 max-w-[200px] object-contain"
          src={LOGO_EMPRESA}
          alt={import.meta.env.VITE_NOMBRE || "Logo"}
        />

        {!comprobante && !error && <Spinner label="Cargando comprobante..." />}

        {comprobante && (
          <>
            <div>
              <p className="text-xs text-slate-500">
                {comprobante.tipoComprobante}
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                {comprobante.serie}-{comprobante.numeroSerie}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {formatDate(comprobante.fechaEmision)} · S/{" "}
                {formatNumber(comprobante.total_venta)}
              </p>
            </div>
            <Button
              radius="sm"
              className={`w-full ${botonColor.pdf}`}
              isLoading={descargando}
              startContent={!descargando && <FaFileDownload />}
              onPress={() => {
                setError("");
                descargar(datos);
              }}
            >
              Descargar PDF
            </Button>
            <p className="text-xs text-slate-500">
              Si la descarga no empezó sola, toca el botón.
            </p>
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
};

export default DescargarComprobante;
