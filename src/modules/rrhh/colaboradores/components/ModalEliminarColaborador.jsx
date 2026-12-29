import React, { useEffect, useState } from "react";
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Textarea,
} from "@nextui-org/react";
import axios from "axios";
import { toast } from "sonner";

import config from "../../../../utils/getToken";
import Loading from "../../../../hooks/Loading";
import { botonColor } from "../../../../assets/classNames";

const ModalEliminarColaborador = ({
  isOpen,
  onOpenChange,
  handleFindColaboradores,
  selectColaborador,
}) => {
  const [motivo, setMotivo] = useState("");
  const [loading, setLoading] = useState(false);

  // Limpia el motivo al cerrar el modal o cambiar de colaborador
  useEffect(() => {
    if (!isOpen) {
      setMotivo("");
    }
  }, [isOpen, selectColaborador?.id]);

  const handleSolicitarEliminacion = () => {
    const motivoLimpio = motivo.trim();

    if (!motivoLimpio) {
      toast.error("Debe ingresar el motivo de la eliminación.");
      return;
    }

    if (!selectColaborador?.id) return;

    setLoading(true);
    const url = `${import.meta.env.VITE_URL_API}/rrhh/colaboradores/notificar-eliminacion/${selectColaborador.id}`;
    const toastId = toast.loading("Enviando solicitud de eliminación...");

    axios
      .post(url, { motivo: motivoLimpio }, config)
      .then((res) => {
        toast.success(
          res.data?.message ||
            "Solicitud enviada correctamente al gerente por correo.",
          { id: toastId, duration: 5000 },
        );
        setMotivo("");
        if (handleFindColaboradores) handleFindColaboradores();
        onOpenChange(false);
      })
      .catch((err) => {
        toast.error(
          err?.response?.data?.message ||
            "Hubo un error al enviar la solicitud de eliminación.",
          { id: toastId },
        );
      })
      .finally(() => setLoading(false));
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      backdrop="blur"
      size="xl"
      isDismissable={!loading}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 text-base font-bold text-slate-800">
              Solicitar eliminación de colaborador
            </ModalHeader>

            <ModalBody>
              {loading && <Loading />}

              <div className="w-full flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-slate-700">
                  <p>
                    Se enviará una solicitud por correo al gerente para
                    autorizar la eliminación de{" "}
                    <strong className="text-slate-900">
                      {selectColaborador?.apellidos_colaborador}{" "}
                      {selectColaborador?.nombre_colaborador}
                    </strong>{" "}
                    {selectColaborador?.dni_colaborador && (
                      <span>(DNI: {selectColaborador.dni_colaborador})</span>
                    )}
                    .
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    El colaborador no será eliminado hasta que el gerente
                    apruebe la solicitud.
                  </p>
                </div>

                <Textarea
                  label="Motivo de la eliminación"
                  labelPlacement="outside"
                  placeholder="Describa claramente por qué solicita eliminar a este colaborador..."
                  variant="bordered"
                  isRequired
                  minRows={3}
                  maxRows={6}
                  value={motivo}
                  onValueChange={setMotivo}
                  isDisabled={loading}
                />
              </div>
            </ModalBody>

            <ModalFooter className="flex items-center justify-end gap-3">
              <Button
                className={botonColor.cancelar}
                type="button"
                isDisabled={loading}
                onPress={() => {
                  setMotivo("");
                  onClose();
                }}
              >
                Cancelar
              </Button>
              <Button
                className={botonColor.crear}
                isLoading={loading}
                isDisabled={loading || !motivo.trim()}
                onPress={handleSolicitarEliminacion}
              >
                Enviar Solicitud
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default ModalEliminarColaborador;
