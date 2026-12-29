import { Button, useDisclosure } from "@nextui-org/react";
import React, { useEffect, useRef, useState } from "react";
import { FaRegImage, FaTasks, FaWpforms } from "react-icons/fa";
import { toast } from "sonner";
import axios from "axios";
import config from "../../../utils/getToken";
import { getTodayDate, getTodayDate2 } from "../../../assets/getTodayDate";
import { PiFileXlsFill } from "react-icons/pi";
import FiltrarReporteOrdenesCompra from "./components/FiltrarReporteOrdenesCompra";
import TablaReporteOrdenesCompra, {
  TablaSolped,
} from "./components/TablaReporteOrdenesCompra";
import { descargarElementoComoImagen } from "./utils/descargarImagen";
import ExcelReporteOrdenCompra from "../../../assets/exelOrdenCompra";
import ExcelSimplificadoOrdenesCompra from "../../../assets/exelSimplificadoOrdenCompra";
import ModalCambiarValidacion from "./components/ModalCambiarValidacion";
import { botonColor } from "../../../assets/classNames";

const ReportesOrdenesCompra = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectOrdenCompra, setSelectOrdenCompra] = useState();
  const [loading, setLoading] = useState(true);
  const [ordenesCompra, setOrdenesCompra] = useState([]);
  const [fechaInicio, setFechaInicio] = useState(getTodayDate2());
  const [fechaFinal, setFechaFinal] = useState(getTodayDate());
  const [estadoPago, setEstadoPago] = useState("TODOS");
  const [validados, setValidados] = useState("TODOS");
  const [seleccionados, setSeleccionados] = useState(new Set());
  const [soloSeleccionados, setSoloSeleccionados] = useState(false);
  const [descargandoImagen, setDescargandoImagen] = useState(false);
  const tablaImagenRef = useRef(null);

  const ordenesSeleccionadas = ordenesCompra.filter((orden) =>
    seleccionados.has(orden.id),
  );
  const haySeleccion = ordenesSeleccionadas.length > 0;
  const verSoloSeleccion = soloSeleccionados && haySeleccion;
  const ordenesVisibles = verSoloSeleccion
    ? ordenesSeleccionadas
    : ordenesCompra;

  const actualizarSeleccion = (nuevaSeleccion) => {
    setSeleccionados(nuevaSeleccion);
    if (nuevaSeleccion.size === 0) setSoloSeleccionados(false);
  };

  const handleToggle = (id) => {
    const nuevaSeleccion = new Set(seleccionados);
    if (!nuevaSeleccion.delete(id)) nuevaSeleccion.add(id);
    actualizarSeleccion(nuevaSeleccion);
  };

  const handleToggleTodos = () => {
    const todosMarcados = ordenesVisibles.every((orden) =>
      seleccionados.has(orden.id),
    );
    actualizarSeleccion(
      new Set(todosMarcados ? [] : ordenesVisibles.map((orden) => orden.id)),
    );
  };

  const handleDescargarImagen = async () => {
    setDescargandoImagen(true);
    try {
      await descargarElementoComoImagen(
        tablaImagenRef.current,
        `reporte_solped_${fechaInicio}_a_${fechaFinal}.png`,
      );
      toast.success("Imagen descargada");
    } catch (error) {
      console.error("Error al generar la imagen:", error);
      toast.error("No se pudo generar la imagen");
    } finally {
      setDescargandoImagen(false);
    }
  };

  const handleExportar = (excel) =>
    excel.exportToExcel(ordenesVisibles, fechaInicio, fechaFinal);

  const handleFindoOrdenesCompra = () => {
    setLoading(true);
    const url = `${
      import.meta.env.VITE_URL_API
    }/compras/orden-compra?fecha_inicio=${fechaInicio}&fecha_final=${fechaFinal}&estado_pago=${estadoPago}&estado=Activo&validacion_ingrid=${validados}`;

    axios
      .get(url, config)
      .then((res) => {
        const ordenes = res.data.ordenesCompras;
        const ids = new Set(ordenes.map((orden) => orden.id));
        setOrdenesCompra(ordenes);
        // Se descartan los seleccionados que ya no están en el resultado
        setSeleccionados(
          (previos) => new Set([...previos].filter((id) => ids.has(id))),
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleFindoOrdenesCompra();
  }, []);

  return (
    <div className="w-full h-[100vh] bg-slate-100 p-4 pt-[90px] overflow-hidden">
      <div className="w-full h-full bg-white flex flex-col gap-3 p-4 rounded-lg shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-900 text-white">
              <FaWpforms className="text-lg" />
            </span>
            <div>
              <h2 className="text-lg font-bold leading-tight text-slate-900">
                Reporte SOLPED
              </h2>
              <p className="text-xs text-slate-500">
                {loading
                  ? "Cargando registros..."
                  : `${ordenesCompra.length} ${
                      ordenesCompra.length === 1 ? "registro" : "registros"
                    }`}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              className={botonColor.excel}
              size="sm"
              radius="sm"
              startContent={<PiFileXlsFill className="text-lg" />}
              isDisabled={ordenesVisibles.length === 0}
              onPress={() => handleExportar(ExcelReporteOrdenCompra)}
            >
              Excel completo
            </Button>
            <Button
              className="text-emerald-700 border-emerald-600"
              size="sm"
              radius="sm"
              variant="bordered"
              startContent={<PiFileXlsFill className="text-lg" />}
              isDisabled={ordenesVisibles.length === 0}
              onPress={() => handleExportar(ExcelSimplificadoOrdenesCompra)}
            >
              Excel simple
            </Button>
          </div>
        </div>
        <FiltrarReporteOrdenesCompra
          fechaInicio={fechaInicio}
          setFechaInicio={setFechaInicio}
          fechaFinal={fechaFinal}
          setFechaFinal={setFechaFinal}
          handleFindoOrdenesCompra={handleFindoOrdenesCompra}
          setEstadoPago={setEstadoPago}
          estadoPago={estadoPago}
          validados={validados}
          setValidados={setValidados}
        />
        <div
          className={`flex flex-wrap items-center justify-between gap-2 min-h-11 px-3 py-1.5 rounded-md border text-xs ${
            haySeleccion
              ? "bg-blue-50 border-blue-200 text-blue-900"
              : "bg-white border-dashed border-slate-300 text-slate-500"
          }`}
        >
          {haySeleccion ? (
            <>
              <div className="flex items-center gap-3">
                <span className="font-semibold">
                  {ordenesSeleccionadas.length} de {ordenesCompra.length}{" "}
                  seleccionados
                </span>
                <button
                  type="button"
                  className="underline underline-offset-2 hover:text-blue-600"
                  onClick={() => actualizarSeleccion(new Set())}
                >
                  Quitar selección
                </button>
              </div>
              <div className="flex gap-2">
                <Button
                  color="primary"
                  size="sm"
                  radius="sm"
                  variant={verSoloSeleccion ? "solid" : "bordered"}
                  startContent={<FaTasks />}
                  onPress={() => setSoloSeleccionados(!verSoloSeleccion)}
                >
                  {verSoloSeleccion ? "Ver todos" : "Ver solo seleccionados"}
                </Button>
                <Button
                  size="sm"
                  radius="sm"
                  startContent={
                    !descargandoImagen && <FaRegImage className={`text-sm ${botonColor.descargar}`} />
                  }
                  isLoading={descargandoImagen}
                  onPress={handleDescargarImagen}
                >
                  Descargar imagen
                </Button>
              </div>
            </>
          ) : (
            "Marca una o más filas para verlas por separado o descargarlas como imagen."
          )}
        </div>
        <TablaReporteOrdenesCompra
          ordenesCompra={ordenesVisibles}
          loading={loading}
          seleccionados={seleccionados}
          onToggle={handleToggle}
          onToggleTodos={handleToggleTodos}
          onValidar={(orden) => {
            setSelectOrdenCompra(orden);
            onOpen();
          }}
        />
      </div>
      {/* Tabla fuera de pantalla que se usa para generar la imagen */}
      {haySeleccion && (
        <div className="fixed top-0 -left-[10000px]" aria-hidden="true">
          <TablaSolped
            ref={tablaImagenRef}
            ordenesCompra={ordenesSeleccionadas}
            paraImagen
          />
        </div>
      )}
      <ModalCambiarValidacion
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        handleFindoOrdenesCompra={handleFindoOrdenesCompra}
        selectOrdenCompra={selectOrdenCompra}
      />
    </div>
  );
};

export default ReportesOrdenesCompra;
