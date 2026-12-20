import React, { useState } from "react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalFooter,
} from "@nextui-org/react";
import { toast } from "sonner";
import axios from "axios";

import { handleAxiosError } from "../../../../utils/handleAxiosError";
import { API } from "../../../../utils/api";
import config from "../../../../utils/getToken";

const obtenerTextosPago = (semana, mesName, yearName) => {
  const tipo = semana?.tipo_semana?.toUpperCase() || "NORMAL";
  const mes = (mesName || semana?.mes_planilla?.mes || "").trim().toUpperCase();
  const year = yearName || semana?.year_planilla?.year || "";
  const etiquetaMesAnio = [mes, year].filter(Boolean).join(" - ");

  switch (tipo) {
    case "GRATIFICACIONES": {
      const motivo =
        mes === "DICIEMBRE"
          ? "NAVIDAD"
          : mes === "JULIO"
            ? "FIESTAS PATRIAS"
            : mes;
      const detalle = [motivo, year].filter(Boolean).join(" - ");

      return {
        titulo: "Confirmar Pago de Gratificación",
        articulo: "de la",
        etiqueta: detalle ? `Gratificación (${detalle})` : "Gratificación",
        // descripcion:
        //   "Esta acción actualizará el estado de la planilla de gratificaciones en el sistema y no requiere adjuntar archivos en este paso.",
      };
    }

    case "CTS":
      return {
        titulo: "Confirmar Pago de CTS",
        articulo: "de la",
        etiqueta: etiquetaMesAnio ? `CTS (${etiquetaMesAnio})` : "CTS",
        // descripcion:
        //   "Esta acción actualizará el estado de la planilla de CTS en el sistema y no requiere adjuntar archivos en este paso.",
      };

    case "OTROS":
      return {
        titulo: "Confirmar Pago de Otros",
        articulo: "del periodo",
        etiqueta: etiquetaMesAnio ? `Otros (${etiquetaMesAnio})` : "Otros",
        // descripcion:
        //   "Esta acción actualizará el estado de este periodo de otros pagos en el sistema y no requiere adjuntar archivos en este paso.",
      };

    case "NORMAL":
    default:
      return {
        titulo: "Confirmar Pago",
        articulo: "de la",
        etiqueta: `Semana ${semana?.numero_semana ?? ""}`.trim(),
        // descripcion:
        //   "Esta acción actualizará el estado de la planilla en el sistema y no requiere adjuntar archivos en este paso.",
      };
  }
};

const ModalPagadoSemana = ({
  selectSemana,
  isOpen,
  onOpenChange,
  fetchSemanas,
  mesName,
  yearName,
}) => {
  const [loading, setLoading] = useState(false);

  const textos = obtenerTextosPago(selectSemana, mesName, yearName);

  const handleConfirmar = () => {
    if (!selectSemana?.id) return;

    setLoading(true);

    const url = `${API}/semanas-planilla/pagado/${selectSemana.id}`;
    const toastId = toast.loading("Actualizando estado...");

    axios
      .patch(url, {}, config)
      .then(() => {
        toast.success(
          `Estado ${textos.articulo} ${textos.etiqueta} cambiado a PAGADO exitosamente`,
          { id: toastId },
        );
        if (fetchSemanas) fetchSemanas();
        onOpenChange(false);
      })
      .catch((err) => {
        toast.error("Error al actualizar el estado", { id: toastId });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="md"
      classNames={{
        base: "rounded-[24px] bg-slate-50",
        header: "p-6 pb-2 text-slate-900 font-bold",
        body: "p-6 pt-2",
        footer: "p-6 pt-2",
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>{textos.titulo}</ModalHeader>
            <ModalBody>
              <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-sm text-center">
                <p className="text-sm text-slate-700 font-medium mb-3">
                  ¿Estás seguro que deseas cambiar el estado {textos.articulo}{" "}
                  <span className="font-bold text-slate-900">
                    {textos.etiqueta}
                  </span>{" "}
                  a <span className="font-bold text-emerald-600">PAGADO</span>?
                </p>
                <p className="text-xs text-slate-500">{textos.descripcion}</p>
              </div>
            </ModalBody>
            <ModalFooter className="flex justify-between gap-3 mt-2">
              <Button
                variant="flat"
                onPress={onClose}
                isDisabled={loading}
                className="w-full text-slate-700 bg-slate-200 hover:bg-slate-300 font-bold"
              >
                Cancelar
              </Button>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                onPress={handleConfirmar}
                isLoading={loading}
              >
                Sí, Confirmar Pago
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalPagadoSemana;
