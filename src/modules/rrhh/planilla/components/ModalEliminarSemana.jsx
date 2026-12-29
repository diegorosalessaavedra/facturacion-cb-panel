import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import axios from "axios";
import React, { useState } from "react";
import { FiAlertTriangle } from "react-icons/fi";
import { toast } from "sonner";
import { API } from "../../../../utils/api";
import config from "../../../../utils/getToken";
import { handleAxiosError } from "../../../../utils/handleAxiosError";
import { botonColor } from "../../../../assets/classNames";

const ModalEliminarSemana = ({
  isOpen,
  onOpenChange,
  selectSemana,
  fetchSemanas,
  mesName,
  yearName,
}) => {
  const [loadingDelete, setLoadingDelete] = useState(false);

  const handleEliminarSemana = () => {
    if (!selectSemana?.id) return;

    setLoadingDelete(true);
    const toastId = toast.loading("Eliminando semana...");
    const url = `${API}/semanas-planilla/data/${selectSemana.id}`;

    axios
      .delete(url, config)
      .then(() => {
        toast.success("Semana eliminada correctamente", { id: toastId });
        if (fetchSemanas) fetchSemanas();
        onOpenChange(false);
      })
      .catch((err) => {
        toast.error("Error al eliminar la semana", { id: toastId });
        handleAxiosError(err);
      })
      .finally(() => {
        setLoadingDelete(false);
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      isDismissable={!loadingDelete}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex items-center gap-2 text-red-600 font-bold text-base">
              <FiAlertTriangle size={20} />
              <span>ADVERTENCIA</span>
            </ModalHeader>
            <ModalBody>
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                <p className="font-bold mb-1">
                  Advertencia: ¿Está seguro que quiere eliminar la semana?
                </p>
                <p className="text-xs text-red-700">
                  Se eliminará permanentemente{" "}
                  <span className="font-bold uppercase">
                    {mesName} {yearName} ({selectSemana?.tipo_semana})
                  </span>{" "}
                  y todos los registros asociados. Esta acción no se puede
                  deshacer.
                </p>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button
                className={botonColor.cancelar}
                onPress={onClose}
                isDisabled={loadingDelete}
              >
                Cancelar
              </Button>
              <Button
                className={botonColor.eliminar}
                onPress={handleEliminarSemana}
                isLoading={loadingDelete}
              >
                Sí, eliminar semana
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalEliminarSemana;
