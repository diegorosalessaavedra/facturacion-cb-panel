import { Button, useDisclosure } from "@nextui-org/react";
import React, { useState } from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import { toast } from "sonner";
import ModalSubirSustento from "./crudPrestamo/ModalSubirSustento";
import ModalEditarPrestamo from "./crudPrestamo/ModalEditarPrestamo";
import ModalEliminarPrestamo from "./crudPrestamo/ModalEliminarPrestamo";
import ModalAutorizarPrestamo from "./crudPrestamo/ModalAutorizarPrestamo";
import ModalVerCronograma from "./ModalVerCronograma";
import TbodyValidacionPrestamo from "./TbodyValidacionPrestamo";
import { generarDocumentoWordPrestamo } from "../../../../utils/pantillasWord/generarWordPrestamo";
import formatDate from "../../../../hooks/FormatDate";
import ModalSubirFormato from "./crudPrestamo/ModalSubirFormato";
import { generarPDFPrestamo } from "../../../../utils/plantillasPdf/generarPdfPrestamo";

const TablaPrestamos = ({
  prestamos,
  fetchPrestamos,
  userRole,
  setSelectDatosText,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectModal, setSelectModal] = useState("");
  const [selectPrestamo, setSelectPrestamo] = useState(null);

  const handleVerCronograma = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("verCronograma");
    onOpen();
  };

  const handleSubirSustento = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("subirSustento");
    onOpen();
  };

  const handleSubirFormato = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("subirFormato");
    onOpen();
  };

  const handleEditarPrestamo = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("editarPrestamo");
    onOpen();
  };

  const handleEliminarPrestamo = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("eliminarPrestamo");
    onOpen();
  };

  const handleAutorizarPrestamo = (prestamo) => {
    setSelectPrestamo(prestamo);
    setSelectModal("autorizarPrestamo");
    onOpen();
  };

  const handleDescargarPDF = (prestamo) => {
    try {
      const loadingToast = toast.loading("Generando PDF...");
      generarPDFPrestamo(prestamo);
      toast.success("PDF descargado correctamente", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Error al generar el PDF");
    }
  };

  const handleDescargarFormato = async (prestamo) => {
    try {
      const loadingToast = toast.loading("Generando documento...");
      await generarDocumentoWordPrestamo(prestamo);
      toast.success("Documento descargado correctamente", { id: loadingToast });
    } catch (error) {
      console.error(error);
      toast.error("Error al generar el documento");
    }
  };

  const getEstadoStyles = (estado) => {
    switch (estado) {
      case "PENDIENTE":
        return "text-amber-700 bg-amber-100 border border-amber-200";
      case "AUTORIZADO":
        return "text-emerald-700 bg-emerald-100 border border-emerald-200";
      case "RECHAZADO":
        return "text-red-700 bg-red-100 border border-red-200";
      default:
        return "text-slate-600 bg-slate-100 border border-slate-200";
    }
  };

  const tableContainerClass =
    "shadow-sm border border-slate-200 rounded-xl bg-white";
  const thBlue =
    "bg-blue-300 border-r border-blue-400 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 whitespace-nowrap text-center";
  const thBlueLast =
    "bg-blue-300 px-2 py-2 font-bold uppercase text-[9px] tracking-wider text-slate-900 text-center";

  return (
    <div className="flex flex-col xl:flex-row items-start gap-2 w-full mt-2 pb-4 flex-1 overflow-y-auto overflow-x-auto custom-scrollbar">
      {/* --- TABLA 1: DATOS DE PRÉSTAMOS --- */}
      <div className={`shrink-0 flex-1 min-w-fit ${tableContainerClass}`}>
        <table className="w-full border-collapse text-center relative">
          <thead className="sticky top-0 bg-slate-900 border-b border-slate-200 z-10 shadow-sm">
            <tr className="h-[46px]">
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100 rounded-tl-xl">
                TIPO <br /> DESEMBOLSO
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                COLABORADOR
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                DESEMBOLSO
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                FECHA DE SOLICITUD
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                FECHA DE DESEMBOLSO
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                FECHA CUOTA INICIAL
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                Nº CUOTAS
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                IMPORTE CUOTA
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                CRONOGRAMA
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                ESTADO PRESTAMO
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                FORMATOS
              </th>
              <th className="border-r border-slate-200 p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100">
                SUSTENTO
              </th>
              <th className="p-2 font-semibold uppercase text-[10px] tracking-wider text-slate-100 rounded-tr-xl">
                ACCIONES
              </th>
            </tr>
          </thead>
          <tbody className="align-middle">
            {!prestamos || prestamos.length === 0 ? (
              <tr>
                <td
                  colSpan={13}
                  className="text-center h-[60px] p-4 text-slate-500 bg-slate-50/50 font-medium"
                >
                  No hay préstamos registrados.
                </td>
              </tr>
            ) : (
              prestamos.map((prestamo) => {
                const totalDesembolso =
                  prestamo.cronograma
                    ?.reduce(
                      (acc, cuota) => acc + Number(cuota.importe_cuota),
                      0,
                    )
                    .toFixed(2) || "0.00";
                const numCuotas = prestamo.cronograma?.length || 0;
                const cuotaInicialObj = prestamo.cronograma?.find(
                  (c) => c.numero_cuota === 1,
                );
                const fechaCuotaInicial = cuotaInicialObj
                  ? cuotaInicialObj.fecha_descuento
                  : "-";

                const estadoClases = getEstadoStyles(prestamo.estado_prestamo);

                return (
                  <tr
                    key={prestamo.id}
                    className="h-[58px] border-b border-slate-200 last:border-none hover:bg-slate-50 transition-colors"
                  >
                    <td className="border-r text-[10px] border-slate-200 p-2 font-semibold text-slate-800 uppercase">
                      {prestamo.tipo_prestamo}
                    </td>
                    <td className="border-r text-[10px] border-slate-200 p-2 font-semibold text-slate-800 uppercase whitespace-nowrap">
                      {prestamo.colaborador?.apellidos_colaborador}{" "}
                      {prestamo.colaborador?.nombre_colaborador}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 font-medium whitespace-nowrap">
                      S/ {totalDesembolso}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 whitespace-nowrap">
                      {formatDate(prestamo.fecha_solicitud)}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 whitespace-nowrap">
                      {formatDate(prestamo.fecha_desembolso)}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 whitespace-nowrap">
                      {formatDate(fechaCuotaInicial)}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 font-medium">
                      {numCuotas}
                    </td>

                    <td className="border-r text-[11px] border-slate-200 p-2 font-medium whitespace-nowrap">
                      S/ {Number(prestamo.importe_cuota).toFixed(2)}
                    </td>

                    <td className="border-r border-slate-200 p-2">
                      <Button
                        className="bg-green-500 hover:bg-green-600 text-slate-900 text-[10px] font-bold h-7"
                        size="sm"
                        onPress={() => handleVerCronograma(prestamo)}
                      >
                        VER
                      </Button>
                    </td>

                    <td className="border-r border-slate-200 p-2">
                      {prestamo.estado_prestamo === "PENDIENTE" &&
                      ["GERENTE", "CONTADOR"].includes(userRole) &&
                      prestamo.archivo_adjunto !== null ? (
                        <button
                          onClick={() => handleAutorizarPrestamo(prestamo)}
                          className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all hover:opacity-80 cursor-pointer ${estadoClases}`}
                        >
                          {prestamo.estado_prestamo}
                        </button>
                      ) : (
                        <span
                          className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${estadoClases}`}
                        >
                          {prestamo.estado_prestamo}
                        </span>
                      )}
                    </td>

                    <td className="border-r border-slate-200 p-2">
                      <div className="flex justify-center gap-2">
                        <Button
                          className="min-h-10 bg-slate-800 text-slate-100 text-[10px] font-bold"
                          size="sm"
                          onPress={() => handleDescargarFormato(prestamo)}
                        >
                          CONTRATO
                        </Button>
                        <Button
                          className="min-h-10 bg-purple-800 text-slate-100 text-[10px] font-bold"
                          size="sm"
                          onPress={() => handleSubirFormato(prestamo)}
                        >
                          ADJUNTO
                        </Button>
                      </div>
                    </td>

                    <td className="border-r border-slate-200 p-2">
                      <div className="flex justify-center gap-2">
                        <Button
                          className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-bold h-7"
                          size="sm"
                          onPress={() => handleDescargarPDF(prestamo)}
                        >
                          PDF
                        </Button>
                        <Button
                          className="bg-amber-400 hover:bg-amber-500 text-slate-900 text-[10px] font-bold h-7"
                          size="sm"
                          onPress={() => handleSubirSustento(prestamo)}
                        >
                          ADJUNTO
                        </Button>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex justify-center gap-1">
                        <Button
                          isIconOnly
                          className="bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 h-7 w-7 min-w-7"
                          size="sm"
                          onPress={() => handleEditarPrestamo(prestamo)}
                          aria-label="Editar"
                        >
                          <FiEdit size={14} />
                        </Button>

                        <Button
                          isIconOnly
                          className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 h-7 w-7 min-w-7"
                          size="sm"
                          onPress={() => handleEliminarPrestamo(prestamo)}
                          aria-label="Eliminar"
                        >
                          <FiTrash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* --- TABLA 2: VALIDACIÓN Y PAGO MASIVO --- */}
      <div className={`shrink-0 w-[180px] ${tableContainerClass}`}>
        <table className="w-full border-collapse relative">
          <thead className="sticky top-0 z-10 shadow-sm">
            <tr className="h-[46px]">
              <th className={`${thBlue} rounded-tl-xl`}>VALIDACIÓN</th>
              <th className={`${thBlueLast} rounded-tr-xl`}>
                ENVIAR A PAGO MASIVO
              </th>
            </tr>
          </thead>
          <tbody>
            {!prestamos || prestamos.length === 0 ? (
              <tr>
                <td
                  colSpan={2}
                  className="text-center h-[60px] p-4 text-slate-500 bg-slate-50/50 text-sm font-medium"
                >
                  -
                </td>
              </tr>
            ) : (
              prestamos.map((prestamo) => {
                const totalDesembolso =
                  prestamo.cronograma
                    ?.reduce(
                      (acc, cuota) => acc + Number(cuota.importe_cuota),
                      0,
                    )
                    .toFixed(2) || "0.00";

                return (
                  <TbodyValidacionPrestamo
                    key={`validacion-${prestamo.id}`}
                    prestamo={prestamo}
                    totalDesembolso={totalDesembolso}
                    setSelectDatosText={setSelectDatosText}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* --- MODALES --- */}
      {selectModal === "verCronograma" && (
        <ModalVerCronograma
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
        />
      )}

      {selectModal === "subirSustento" && (
        <ModalSubirSustento
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
          fetchPrestamos={fetchPrestamos}
        />
      )}

      {selectModal === "subirFormato" && (
        <ModalSubirFormato
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
          fetchPrestamos={fetchPrestamos}
        />
      )}

      {selectModal === "editarPrestamo" && (
        <ModalEditarPrestamo
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
          fetchPrestamos={fetchPrestamos}
        />
      )}

      {selectModal === "eliminarPrestamo" && (
        <ModalEliminarPrestamo
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
          fetchPrestamos={fetchPrestamos}
        />
      )}

      {selectModal === "autorizarPrestamo" && (
        <ModalAutorizarPrestamo
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          prestamo={selectPrestamo}
          fetchPrestamos={fetchPrestamos}
        />
      )}
    </div>
  );
};

export default TablaPrestamos;
