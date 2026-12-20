import { Button, useDisclosure } from "@nextui-org/react";
import axios from "axios";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { API } from "../../../../utils/api";
import config from "../../../../utils/getToken";
import { handleAxiosError } from "../../../../utils/handleAxiosError";
import { generarPDFResumenPlanilla } from "../../../../utils/plantillasPdf/resumenSemanaPdf";
import { generarPDFResumenGratificaciones } from "../../../../utils/plantillasPdf/resumenGratificacionesPdf";
import ModalCpSemana from "./ModalCpSemana";
import ModalEliminarSemana from "./ModalEliminarSemana";
import ModalPagadoSemana from "./ModalPagadoSemana";

const TablaPlantilla = ({
  selectYear,
  yearPlanillas,
  selectMes,
  mesesPlanillas,
  semanasPlanilla,
  fetchSemanas,
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectModal, setSelectModal] = useState(null);
  const [selectSemana, setSelectSemana] = useState(null);

  const [loadingId, setLoadingId] = useState(null);
  const [loadingPdfId, setLoadingPdfId] = useState(null);

  const yearName = yearPlanillas?.find(
    (y) => y.id === Number(selectYear),
  )?.year;
  const mesName = mesesPlanillas?.find((y) => y.id === Number(selectMes))?.mes;

  // Modificado: Ahora notifica al gerente en lugar de reaperturar directamente
  const handleNotificarReapertura = (idSemana) => {
    if (!idSemana) return;

    setLoadingId(idSemana);
    const toastId = toast.loading(
      "Enviando solicitud de reapertura al Gerente...",
    );

    const url = `${API}/semanas-planilla/notificar/${idSemana}`;

    axios
      .patch(url, {}, config)
      .then(() => {
        toast.success(
          "Solicitud enviada correctamente. El Gerente debe aprobarla.",
          { id: toastId, duration: 5000 },
        );
        if (fetchSemanas) fetchSemanas();
      })
      .catch((err) => {
        toast.error("Error al enviar la solicitud", { id: toastId });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoadingId(null);
      });
  };

  // Descarga de PDF para semana de GRATIFICACIONES
  const descargarPdfGratificaciones = (idSemana, semana) => {
    setLoadingPdfId(idSemana);
    const toastId = toast.loading("Generando PDF de gratificaciones...");
    const url = `${API}/gratificaciones-colaborador/resumen/${idSemana}`;

    axios
      .get(url, config)
      .then((res) => {
        const colaboradores = res.data?.colaboradores || [];

        if (colaboradores.length === 0) {
          toast.warning(
            "No hay colaboradores con beneficio de gratificaciones para exportar.",
            { id: toastId },
          );
          return;
        }

        const dataSemanaParaPDF = {
          mes_planilla: { mes: mesName || res.data?.mes?.mes },
          year_planilla: { year: yearName },
          tipo_semana: semana.tipo_semana,
          estado_planilla: semana.estado_planilla,
        };

        generarPDFResumenGratificaciones(colaboradores, dataSemanaParaPDF);
        toast.success("PDF de gratificaciones generado exitosamente", {
          id: toastId,
        });
      })
      .catch((err) => {
        toast.error("Error al obtener datos de gratificaciones para el PDF", {
          id: toastId,
        });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoadingPdfId(null);
      });
  };

  // Descarga de PDF para semana NORMAL (u otros tipos que usen resumen semanal)
  const descargarPdfPlanillaNormal = (idSemana, semana) => {
    setLoadingPdfId(idSemana);
    const toastId = toast.loading("Generando PDF...");
    const url = `${API}/semanas-planilla/resumen/${idSemana}`;

    axios
      .get(url, config)
      .then((res) => {
        const colaboradores = res.data?.colaboradores || [];

        if (colaboradores.length === 0) {
          toast.warning("No hay colaboradores para exportar en esta semana.", {
            id: toastId,
          });
          return;
        }

        const semanasNormales = semanasPlanilla.filter(
          (s) => !s.tipo_semana || s.tipo_semana === "NORMAL",
        ).length;

        const dataSemanaParaPDF = {
          numero_semana: semana.numero_semana,
          mes_planilla: { mes: mesName },
          year_planilla: { year: yearName },
          totalSemanas: res.data.totalSemanas || semanasNormales || 4,
        };

        generarPDFResumenPlanilla(colaboradores, dataSemanaParaPDF);
        toast.success("PDF generado exitosamente", { id: toastId });
      })
      .catch((err) => {
        toast.error("Error al obtener datos para el PDF", { id: toastId });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoadingPdfId(null);
      });
  };

  // Router según tipo de semana
  const handlePdfButton = (idSemana, semana) => {
    const tipoSemana = semana?.tipo_semana?.toUpperCase() || "NORMAL";

    switch (tipoSemana) {
      case "GRATIFICACIONES":
        descargarPdfGratificaciones(idSemana, semana);
        break;
      case "NORMAL":
      default:
        descargarPdfPlanillaNormal(idSemana, semana);
        break;
    }
  };

  const handleOpenModalCp = (semana) => {
    setSelectModal("CP");
    setSelectSemana(semana);
    onOpen();
  };

  const handleOpenModalPagado = (semana) => {
    setSelectModal("PAGADO");
    setSelectSemana(semana);
    onOpen();
  };

  const handleOpenModalEliminar = (semana) => {
    setSelectModal("ELIMINAR");
    setSelectSemana(semana);
    onOpen();
  };

  // Helper para los estilos según el estado de planilla
  const getEstadoStyles = (estado) => {
    switch (estado) {
      case "EN PROCESO":
        return "text-red-600 bg-red-100";
      case "PROXIMO A PAGO":
        return "text-amber-600 bg-amber-100";
      case "PAGADO":
      case "FINALIZADO":
        return "text-emerald-600 bg-emerald-100";
      default:
        return "text-slate-600 bg-slate-100";
    }
  };

  // Helper para los colores según el tipo de semana extra
  const getTipoSemanaStyles = (tipo) => {
    switch (tipo) {
      case "CTS":
        return "bg-purple-600 text-white";
      case "GRATIFICACIONES":
        return "bg-amber-500 text-slate-900";
      case "OTROS":
        return "bg-sky-600 text-white";
      default:
        return "";
    }
  };

  return (
    <div className="flex-1 overflow-auto border border-slate-200 rounded-xl bg-white shadow-sm mt-4">
      <table className="w-full border-collapse text-center">
        <thead className="sticky top-0 bg-slate-900 border-b border-slate-200 z-10 shadow-sm">
          <tr>
            <th className="max-w-50 border-r border-slate-200 p-3 font-semibold uppercase text-[11px] tracking-wider text-slate-100">
              PERIODO DE PLANILLA
            </th>
            <th className="border-r border-slate-200 p-3 font-semibold uppercase text-[11px] tracking-wider text-slate-100">
              ESTADO ACTUAL
            </th>
            <th className="border-r border-slate-200 p-3 font-semibold uppercase text-[11px] tracking-wider text-slate-100">
              ACCIONES DISPONIBLES
            </th>
          </tr>
        </thead>
        <tbody className="align-middle">
          {!semanasPlanilla || semanasPlanilla.length === 0 ? (
            <tr>
              <td
                colSpan={3}
                className="text-center p-8 text-slate-500 bg-slate-50/50 font-medium"
              >
                No hay semanas registradas.
              </td>
            </tr>
          ) : (
            semanasPlanilla.map((semana) => {
              const estadoClases = getEstadoStyles(semana.estado_planilla);
              const esSemanaExtra = [
                "GRATIFICACIONES",
                "CTS",
                "OTROS",
              ].includes(semana.tipo_semana?.toUpperCase());

              return (
                <tr
                  key={semana.id}
                  className="border-b-1 hover:bg-slate-50 transition-colors"
                >
                  <td className="border-r text-[11px] border-slate-200 p-2 font-semibold text-slate-800 uppercase">
                    <div className="flex items-center justify-center gap-2">
                      <span>
                        {mesName} {yearName}
                        {!esSemanaExtra && ` (SEMANA ${semana.numero_semana})`}
                      </span>

                      {semana.tipo_semana &&
                        semana.tipo_semana !== "NORMAL" && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${getTipoSemanaStyles(
                              semana.tipo_semana,
                            )}`}
                          >
                            {semana.tipo_semana}
                          </span>
                        )}
                    </div>
                  </td>

                  {/* Celda de Estado con colores dinámicos */}
                  <td
                    className={`border-r text-[11px] border-slate-200 p-2 font-bold uppercase tracking-wider ${estadoClases}`}
                  >
                    {semana.estado_planilla}
                  </td>

                  <td className="border-r text-[11px] border-slate-200 p-2">
                    <div className="w-full flex items-center justify-center gap-2">
                      <Link
                        to={`${
                          semana.tipo_semana === "GRATIFICACIONES"
                            ? `/rrhh/resumen-gratificaciones/${semana.id}`
                            : `/rrhh/resumen-planilla/${semana.id}`
                        }`}
                      >
                        <Button
                          className="bg-slate-900 text-slate-50 text-[10px] font-bold"
                          size="sm"
                        >
                          ENTRAR
                        </Button>
                      </Link>

                      <Button
                        className="bg-red-500 text-slate-900 text-[10px] font-bold"
                        size="sm"
                        isLoading={loadingPdfId === semana.id}
                        onPress={() => handlePdfButton(semana.id, semana)}
                      >
                        PDF
                      </Button>

                      <Button
                        className="bg-sky-500 text-slate-900 text-[10px] font-bold"
                        size="sm"
                        onPress={() => handleOpenModalCp(semana)}
                      >
                        ADJUNTAR CP
                      </Button>

                      {semana.estado_planilla !== "EN PROCESO" && (
                        <Button
                          color="danger"
                          variant="flat"
                          className="text-[10px] font-bold border border-danger-200"
                          size="sm"
                          onPress={() => handleNotificarReapertura(semana.id)}
                          isLoading={loadingId === semana.id}
                        >
                          SOLICITAR REAPERTURA
                        </Button>
                      )}

                      {semana.estado_planilla !== "EN PROCESO" &&
                        semana.estado_planilla !== "PAGADO" && (
                          <Button
                            className="bg-emerald-600 text-slate-100 text-[10px] font-bold"
                            size="sm"
                            onPress={() => handleOpenModalPagado(semana)}
                          >
                            FINALIZAR
                          </Button>
                        )}

                      {esSemanaExtra && (
                        <Button
                          color="danger"
                          className="text-[10px] font-bold"
                          size="sm"
                          onPress={() => handleOpenModalEliminar(semana)}
                        >
                          ELIMINAR
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {selectModal === "CP" && (
        <ModalCpSemana
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectSemana={selectSemana}
          fetchSemanas={fetchSemanas}
          mesName={mesName}
          yearName={yearName}
        />
      )}
      {selectModal === "PAGADO" && (
        <ModalPagadoSemana
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectSemana={selectSemana}
          fetchSemanas={fetchSemanas}
          mesName={mesName}
          yearName={yearName}
        />
      )}

      {selectModal === "ELIMINAR" && (
        <ModalEliminarSemana
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          selectSemana={selectSemana}
          fetchSemanas={fetchSemanas}
          mesName={mesName}
          yearName={yearName}
        />
      )}
    </div>
  );
};

export default TablaPlantilla;
